/* Pure calculation helpers (no DOM). Used by app.js in the browser and by tests/calc.test.js in Node. */
(function (root) {
    'use strict';

    const PKA1 = 6.35;                 // first dissociation of carbonic acid
    const KOH_EQ_WEIGHT = 56.106;      // g/eq
    const KHCO3_EQ_WEIGHT = 100.115;   // g/eq
    const K_MG_PER_EQ = 39098;         // mg of potassium per equivalent of K-base

    // Parse user-entered non-negative numbers without allowing NaN or Infinity into calculations.
    function nonNegativeFinite(value) {
        if (typeof value === 'string') {
            const normalized = value.trim().replace(',', '.');
            if (!normalized || !/^[+]?([0-9]+(?:[.][0-9]*)?|[.][0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(normalized)) return 0;
            value = Number(normalized);
        }
        return Number.isFinite(value) && value >= 0 ? value : 0;
    }

    // Everything inside the app is stored in mS/cm; other units are display-only.
    const EC_UNITS = {
        ms:     { f: 1,    dec: 2, step: 0.01, label: 'mS/cm' },
        us:     { f: 1000, dec: 0, step: 10,   label: 'µS/cm' },
        ppm500: { f: 500,  dec: 0, step: 10,   label: 'ppm (×500)' },
        ppm700: { f: 700,  dec: 0, step: 10,   label: 'ppm (×700)' }
    };
    const ecUnit = u => EC_UNITS[u] || EC_UNITS.ms;
    const ecToUnit = (ms, u) => ms * ecUnit(u).f;
    const ecFromUnit = (v, u) => v / ecUnit(u).f;

    // Protons released by the fertilizer phosphate at a given pH (eq/L); pK2 of phosphoric acid = 7.2.
    function phosLoadEq(pMmol, ph) {
        return pMmol / 1000 / (1 + Math.pow(10, 7.2 - ph));
    }

    // Signed equivalents per litre needed to move curPh -> targetPh: > 0 means acid, < 0 means base.
    // Returns null when the carbonate model cannot run (no alkalinity).
    function signedEq(o) {
        if (!(o.alkEq > 0)) return null;
        const co2 = o.alkEq / Math.pow(10, o.curPh - PKA1);
        const r = Math.pow(10, o.targetPh - PKA1);
        const phosphateDelta = phosLoadEq(o.pMmol || 0, o.targetPh) - phosLoadEq(o.pMmol || 0, o.curPh);
        return (o.alkEq - r * co2) / (1 + r) - phosphateDelta;
    }

    // Acid dose in ml for the whole tank (0 when no acid is needed), or null if it cannot be computed.
    function acidNeededMl(o) {
        if (!(o.eqMl > 0 && o.alkEq > 0 && o.volume > 0)) return null;
        const x = signedEq(o);
        return x > 0 ? x * o.volume / o.eqMl : 0;
    }

    // Base dose for the whole tank. o.eqPerUnit = equivalents per ml (KOH solution) or per g (KHCO3).
    // Returns null when it cannot be computed, { unreachable:true } when the target is beyond the carbonate model.
    function baseNeeded(o) {
        if (!(o.eqPerUnit > 0 && o.alkEq > 0 && o.volume > 0)) return null;
        const co2 = o.alkEq / Math.pow(10, o.curPh - PKA1);
        const x = -signedEq(o);
        if (!(x > 0)) return { amount: 0, kMgL: 0, unreachable: false };
        // The bicarbonate model is only valid up to about pH 8.3 (beyond it carbonate forms).
        if (o.targetPh > 8.3 || x >= co2) return { amount: null, kMgL: 0, unreachable: true };
        return { amount: x * o.volume / o.eqPerUnit, kMgL: x * K_MG_PER_EQ, unreachable: false };
    }

    // pH after adding `dose` ml of acid (eqMl eq/ml) to the tank; bisection on the proton balance.
    function phAfterDose(o) {
        if (!(o.dose > 0 && o.eqMl > 0 && o.alkEq > 0 && o.volume > 0)) return null;
        const xa = o.dose * o.eqMl / o.volume;
        const co2 = o.alkEq / Math.pow(10, o.curPh - PKA1);
        const initialPhosphateLoad = phosLoadEq(o.pMmol || 0, o.curPh);
        const G = ph => {
            // Only the change in phosphate dissociation consumes/releases protons;
            // the initial state is already part of the measured solution.
            const phosphateDelta = phosLoadEq(o.pMmol || 0, ph) - initialPhosphateLoad;
            const x = xa + phosphateDelta;
            return (o.alkEq - x) - Math.pow(10, ph - PKA1) * (co2 + x);
        };
        if (G(4.5) < 0) return { ph: 4.5, exhausted: true };
        let lo = 4.5, hi = Math.max(o.curPh, 4.5);
        if (G(hi) >= 0) return { ph: o.curPh, exhausted: false };
        for (let i = 0; i < 60; i++) {
            const mid = (lo + hi) / 2;
            if (G(mid) > 0) lo = mid; else hi = mid;
        }
        return { ph: (lo + hi) / 2, exhausted: false };
    }

    // Weighted least-squares fit of fertilizer rates (g/L) to a nutrient profile (mg/100 ml),
    // non-negative, by coordinate descent. `water` = nutrients already present in the water (mg/100 ml).
    // elements: [{key,label,w}], ferts: [{norm, <element>: %}]
    function fitRates(targets, ferts, elements, water) {
        water = water || {};
        const eff = {};
        elements.forEach(e => { eff[e.key] = (targets[e.key] || 0) - (water[e.key] || 0); });
        const overTarget = elements
            .filter(e => (targets[e.key] || 0) > 0 && (water[e.key] || 0) > (targets[e.key] || 0))
            .map(e => ({ key: e.key, target: targets[e.key], water: water[e.key], excess: water[e.key] - targets[e.key] }));
        const els = elements.filter(e => eff[e.key] > 0);
        const m = ferts.length;
        const x = ferts.map(f => f.norm || 0);
        if (!m || !els.length) return { rates: x, covered: [], elements: els, eff, overTarget };
        const A = els.map(e => ferts.map(f => e.w * (f[e.key] || 0) / eff[e.key]));
        const b = els.map(e => e.w);
        const G = Array.from({ length: m }, (_, j) => Array.from({ length: m }, (_, k) => A.reduce((acc, r) => acc + r[j] * r[k], 0)));
        const h = Array.from({ length: m }, (_, j) => A.reduce((acc, r, i) => acc + r[j] * b[i], 0));
        const covered = [];
        for (let j = 0; j < m; j++) { covered.push(G[j][j] > 0); if (G[j][j] > 0) x[j] = 0; }
        for (let it = 0; it < 5000; it++) {
            let maxd = 0;
            for (let j = 0; j < m; j++) {
                if (!(G[j][j] > 0)) continue;
                let g = h[j];
                for (let k = 0; k < m; k++) if (k !== j) g -= G[j][k] * x[k];
                const nx = Math.max(0, g / G[j][j]);
                maxd = Math.max(maxd, Math.abs(nx - x[j]));
                x[j] = nx;
            }
            if (maxd < 1e-10) break;
        }
        return { rates: x, covered, elements: els, eff, overTarget };
    }

    // Splits a recipe into stock tanks A and B.
    // items: [{name, norm (g/L), tank:'A'|'B', ca, p, s}], factor: concentration, stockVol (L of each stock), tankVol (L).
    function stockPlan(o) {
        const out = { A: [], B: [], gPerL: { A: 0, B: 0 }, warnings: [] };
        const factor = o.factor > 0 ? o.factor : 100;
        o.items.forEach(it => {
            const tank = it.tank === 'A' ? 'A' : 'B';
            const gStock = (it.norm || 0) * factor * (o.stockVol || 0);
            const gPerLStock = (it.norm || 0) * factor;
            out[tank].push({ name: it.name, grams: gStock, gPerL: gPerLStock });
            out.gPerL[tank] += gPerLStock;
        });
        ['A', 'B'].forEach(t => {
            const list = o.items.filter(i => (i.tank === 'A' ? 'A' : 'B') === t && (i.norm || 0) > 0);
            const hasCa = list.some(i => i.ca > 0);
            const hasPS = list.some(i => i.p > 0 || i.s > 0);
            if (hasCa && hasPS) out.warnings.push({ tank: t, code: 'conflict' });
            if (out.gPerL[t] > 300) out.warnings.push({ tank: t, code: 'conc' });
        });
        out.mlPerL = 1000 / factor;
        out.mlPerTank = (o.tankVol || 0) * 1000 / factor;
        return out;
    }

    const defaultTank = f => ((f.ca || 0) > 0 ? 'A' : 'B');

    const api = { PKA1, EC_UNITS, nonNegativeFinite, ecUnit, ecToUnit, ecFromUnit, phosLoadEq, signedEq, acidNeededMl, baseNeeded, phAfterDose, fitRates, stockPlan, defaultTank, KOH_EQ_WEIGHT, KHCO3_EQ_WEIGHT, K_MG_PER_EQ };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.Calc = api;
})(typeof window !== 'undefined' ? window : this);
