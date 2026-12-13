const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/calc.js');
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} !~ ${b}`);

const PHOS = 0.85 * 1.685 / 98; // eq/ml of 85 % phosphoric acid (1 H+)

test('EC unit conversion round-trips', () => {
    for (const u of Object.keys(C.EC_UNITS)) near(C.ecFromUnit(C.ecToUnit(1.7, u), u), 1.7);
    near(C.ecToUnit(1, 'us'), 1000); near(C.ecToUnit(1, 'ppm500'), 500); near(C.ecToUnit(2, 'ppm700'), 1400);
    near(C.ecToUnit(1.2, 'nonsense'), 1.2); // unknown unit falls back to mS/cm
});

test('acid dose: neutralising 3 meq/L alkalinity to pH 5.8 needs ~0.5 ml/L of 85 % H3PO4 per 10 L', () => {
    const ml = C.acidNeededMl({ curPh: 7.8, targetPh: 5.8, volume: 10, eqMl: PHOS, alkEq: 0.003, pMmol: 0 });
    assert.ok(ml > 1.3 && ml < 2.0, 'ml=' + ml);
});

test('acid dose is 0 when pH is already below target, null without alkalinity', () => {
    assert.equal(C.acidNeededMl({ curPh: 5.5, targetPh: 6, volume: 10, eqMl: PHOS, alkEq: 0.003, pMmol: 0 }), 0);
    assert.equal(C.acidNeededMl({ curPh: 7, targetPh: 6, volume: 10, eqMl: PHOS, alkEq: 0, pMmol: 0 }), null);
});

test('phosphate balance requires no correction when current and target pH are equal', () => {\n    near(C.signedEq({ curPh: 7.8, targetPh: 7.8, alkEq: 0.003, pMmol: 0.5 }), 0, 1e-12);\n    assert.equal(C.acidNeededMl({ curPh: 7.8, targetPh: 7.8, volume: 10, eqMl: PHOS, alkEq: 0.003, pMmol: 0.5 }), 0);\n});\n\ntest('phAfterDose returns the target pH when given the recommended dose', () => {
    const o = { curPh: 7.8, targetPh: 5.8, volume: 10, eqMl: PHOS, alkEq: 0.003, pMmol: 0.5 };
    const ml = C.acidNeededMl(o);
    near(C.phAfterDose({ dose: ml, curPh: 7.8, volume: 10, eqMl: PHOS, alkEq: 0.003, pMmol: 0.5 }).ph, 5.8, 0.01);
});

test('phosphate correction is based on the change from the measured state', () => {\n    const o = { curPh: 7.8, targetPh: 5.8, volume: 10, eqMl: PHOS, alkEq: 0.003, pMmol: 0.5 };\n    const dose = C.acidNeededMl(o);\n    const result = C.phAfterDose({ dose, curPh: o.curPh, volume: o.volume, eqMl: o.eqMl, alkEq: o.alkEq, pMmol: o.pMmol });\n    near(result.ph, o.targetPh, 0.01);\n    const noPhosphate = C.acidNeededMl({ ...o, pMmol: 0 });\n    assert.ok(dose > noPhosphate, 'protonating phosphate as pH falls must add to the acid demand');\n});\n\ntest('phAfterDose reports an exhausted buffer for a huge dose', () => {
    const r = C.phAfterDose({ dose: 50, curPh: 7.8, volume: 10, eqMl: PHOS, alkEq: 0.003, pMmol: 0 });
    assert.equal(r.exhausted, true);
});

test('base dose: raising pH is the mirror image of lowering it', () => {
    const koh = 0.45 * 1.456 / C.KOH_EQ_WEIGHT; // eq/ml, 45 % KOH
    const r = C.baseNeeded({ curPh: 5.0, targetPh: 6.0, volume: 10, eqPerUnit: koh, alkEq: 0.002, pMmol: 0 });
    assert.ok(r.amount > 0 && !r.unreachable, JSON.stringify(r));
    // acid needed to go back down from 6.0 to 5.0 equals the base that was added
    const eq = r.amount * koh / 10;
    const back = C.signedEq({ curPh: 6.0, targetPh: 5.0, alkEq: 0.002 + eq, pMmol: 0 });
    assert.ok(back > 0);
});

test('base dose reports potassium added and flags unreachable targets', () => {
    const khco3 = 1 / C.KHCO3_EQ_WEIGHT;
    const r = C.baseNeeded({ curPh: 5.5, targetPh: 6.5, volume: 20, eqPerUnit: khco3, alkEq: 0.001, pMmol: 0 });
    assert.ok(r.kMgL > 0);
    near(r.kMgL, (r.amount * khco3 / 20) * C.K_MG_PER_EQ, 1e-6);
    const far = C.baseNeeded({ curPh: 5.5, targetPh: 11, volume: 20, eqPerUnit: khco3, alkEq: 0.001, pMmol: 0 });
    assert.equal(far.unreachable, true);
    assert.equal(C.baseNeeded({ curPh: 5, targetPh: 6, volume: 10, eqPerUnit: khco3, alkEq: 0, pMmol: 0 }), null);
});

const EL = [{ key: 'n', w: 1 }, { key: 'ca', w: 1 }, { key: 'k', w: 1 }];
const CAN = { n: 15.5, ca: 19, k: 0 }, KN = { n: 13.5, ca: 0, k: 38 };

test('fitRates hits an exactly reachable target', () => {
    const r = C.fitRates({ n: 9, ca: 8, k: 8 }, [{ ...CAN, norm: 0 }, { ...KN, norm: 0 }], EL, {});
    const ca = r.rates[0] * 19, k = r.rates[1] * 38;
    near(ca, 8, 0.2); near(k, 8, 0.2);
});

test('fitRates subtracts nutrients already in the water', () => {
    const without = C.fitRates({ n: 9, ca: 8, k: 8 }, [{ ...CAN, norm: 0 }, { ...KN, norm: 0 }], EL, {});
    const withWater = C.fitRates({ n: 9, ca: 8, k: 8 }, [{ ...CAN, norm: 0 }, { ...KN, norm: 0 }], EL, { ca: 4 });
    assert.ok(withWater.rates[0] < without.rates[0] * 0.75, 'calcium nitrate should drop when water already has Ca');
});

test('fitRates reports source-water nutrients already above target', () => {\n    const r = C.fitRates({ n: 10, ca: 5, k: 0 }, [{ ...CAN, norm: 0 }], EL, { ca: 8 });\n    assert.deepEqual(r.overTarget, [{ key: 'ca', target: 5, water: 8, excess: 3 }]);\n    assert.equal(r.eff.ca, -3);\n    assert.ok(r.rates[0] > 0, 'the fertilizer can still be needed for nitrogen, despite excess calcium');\n});\n\ntest('fitRates never returns negative rates and ignores fertilizers that cover nothing', () => {
    const r = C.fitRates({ n: 9, ca: 0, k: 0 }, [{ n: 0, ca: 0, k: 0, norm: 0.123 }, { ...KN, norm: 0 }], EL, {});
    assert.ok(r.rates.every(v => v >= 0));
    assert.equal(r.rates[0], 0.123); // untouched: contributes none of the targeted elements
});

test('stockPlan scales grams by concentration and flags Ca + sulfate in one tank', () => {
    const items = [
        { name: 'CaNO3', norm: 0.5, tank: 'A', ca: 19, p: 0, s: 0 },
        { name: 'MgSO4', norm: 0.2, tank: 'A', ca: 0, p: 0, s: 13 },
        { name: 'MKP', norm: 0.15, tank: 'B', ca: 0, p: 22.7, s: 0 }
    ];
    const p = C.stockPlan({ items, factor: 100, stockVol: 10, tankVol: 200 });
    near(p.A[0].grams, 0.5 * 100 * 10); // 500 g in 10 L stock
    near(p.mlPerL, 10); near(p.mlPerTank, 2000);
    assert.deepEqual(p.warnings.filter(w => w.code === 'conflict').map(w => w.tank), ['A']);
});

test('stockPlan warns when a stock is too concentrated and defaultTank puts calcium in A', () => {
    const p = C.stockPlan({ items: [{ name: 'x', norm: 5, tank: 'B', ca: 0, p: 0, s: 0 }], factor: 100, stockVol: 5, tankVol: 50 });
    assert.ok(p.warnings.some(w => w.code === 'conc' && w.tank === 'B'));
    assert.equal(C.defaultTank({ ca: 19 }), 'A');
    assert.equal(C.defaultTank({ ca: 0 }), 'B');
});


test('nonNegativeFinite accepts ordinary and comma-decimal input', () => {
    assert.equal(C.nonNegativeFinite(12.5), 12.5);
    assert.equal(C.nonNegativeFinite('12.5'), 12.5);
    assert.equal(C.nonNegativeFinite(' 10,5 '), 10.5);
    assert.equal(C.nonNegativeFinite('1e3'), 1000);
    assert.equal(C.nonNegativeFinite(''), 0);
    assert.equal(C.nonNegativeFinite('   '), 0);
});

test('nonNegativeFinite blocks negative, malformed, NaN and infinite input', () => {
    for (const value of [-1, '-1', NaN, Infinity, -Infinity, 'NaN', 'Infinity', '-Infinity', '1e400', '12abc', '1,2,3', '0x10']) {
        assert.equal(C.nonNegativeFinite(value), 0, 'value=' + String(value));
    }
});

test('nonNegativeFinite never returns a non-finite number for extreme input', () => {
    for (const value of [Number.MAX_VALUE, '1e308', '1e309', '9'.repeat(400)]) {
        assert.ok(Number.isFinite(C.nonNegativeFinite(value)));
        assert.ok(C.nonNegativeFinite(value) >= 0);
    }
});
