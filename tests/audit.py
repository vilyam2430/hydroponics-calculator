"""Deep audit: independent re-computation of the recipe / EC boost / water top-up, plus input fuzzing.
Run: python3 tests/audit.py   (serves dist/ on :8767)"""
import http.server, threading, functools, os, sys, random, re, json
from playwright.sync_api import sync_playwright

DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8767), functools.partial(Q, directory=DIST))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8767/'
random.seed(7)
problems = []
def bad(msg):
    problems.append(msg); print('PROBLEM', msg)

ELS = ['n', 'no3', 'nh4', 'p', 'k', 'ca', 'mg', 's', 'fe', 'mn', 'b', 'zn', 'cu', 'mo']
def num(s):
    m = re.search(r'-?\d+(?:[.,]\d+)?', s.replace(' ', ' '))
    return float(m.group(0).replace(',', '.')) if m else None

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1200, 'height': 900})
    ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page()
    errs = []
    def setp(v):
        pg.evaluate("(v) => { switchTab('recipe'); const e = document.getElementById('presetProfile'); e.value = v; applyPresetProfile(); }", v)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('dialog', lambda d: d.accept())
    pg.goto(BASE); pg.evaluate('localStorage.clear()'); pg.reload()
    pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")

    # ------------------------------------------------------------------ A. independent recipe / EC / water model
    cases = []
    for _ in range(150):
        nf = random.randint(1, 6)
        ferts = [dict(name=f'F{i}', norm=round(random.uniform(0, 2.5), 3), ecFactor=round(random.uniform(0.1, 1.4), 3),
                      **{e: round(random.choice([0, 0, random.uniform(0, 40)]) if e in ('n','no3','nh4','p','k','ca','mg','s') else random.choice([0, random.uniform(0, 3)]), 3) for e in ELS}) for i in range(nf)]
        cases.append(dict(ferts=ferts, vol=round(random.uniform(1, 500), 1), bg=round(random.uniform(0, 0.8), 2),
                          bvol=round(random.uniform(1, 300), 1), cur=round(random.uniform(0, 3), 2), tgt=round(random.uniform(0, 3.5), 2),
                          wcur=round(random.uniform(0, 400), 1), wtgt=round(random.uniform(0, 500), 1), wcec=round(random.uniform(0, 3), 2), wtec=round(random.uniform(0, 3.5), 2)))
    js = """(c) => {
        const set = (id, v) => { const e = document.getElementById(id); e.value = v; };
        document.getElementById('fertilizersBody').innerHTML = '';
        c.ferts.forEach(f => addFertilizerRow(f));
        set('tankVolume', c.vol); set('bgEc', c.bg); set('boostTankVol', c.bvol); set('curEc', c.cur); set('targetEc', c.tgt);
        set('waterCurVol', c.wcur); set('waterTargetVol', c.wtgt); set('waterCurEc', c.wcec); set('waterTargetEc', c.wtec);
        set('waterCa', 0); set('waterMg', 0);
        calculateAll();
        const out = { ec: document.getElementById('resTotalEc').textContent, gain: document.getElementById('resEcGain').textContent,
            main: [...document.querySelectorAll('#mainTankSaltsList .recipe-item-row .qty')].map(e => e.textContent),
            boost: [...document.querySelectorAll('#boostSaltsList li')].map(e => e.textContent),
            water: [...document.querySelectorAll('#waterSaltsList li')].map(e => e.textContent),
            comp: {} };
        ['N','No3','Nh4','P','K','Ca','Mg','S','Fe','Mn','B','Zn','Cu','Mo'].forEach(k => { out.comp[k] = document.getElementById('f' + k).textContent; });
        return out; }"""
    nbad = 0
    for ci, c in enumerate(cases):
        r = pg.evaluate(js, c)
        fs = c['ferts']
        gain = sum(f['norm'] * f['ecFactor'] for f in fs)
        exp_ec = round((c['bg'] + round(gain, 2)) * 100) / 100
        if abs(float(r['ec']) - exp_ec) > 0.0101: bad(f'case {ci}: total EC {r["ec"]} vs {exp_ec}'); nbad += 1
        for i, f in enumerate(fs):
            got = num(r['main'][i]); exp = f['norm'] * c['vol']
            if abs(got - exp) > 0.0051: bad(f'case {ci}: weight {i} {got} vs {exp:.3f}'); nbad += 1
        for e in ELS:
            exp = sum(f['norm'] * f[e] for f in fs)
            got = num(r['comp'][e.capitalize()] if e != 'no3' else r['comp']['No3'])
            dec = {'n':1,'no3':1,'nh4':1,'p':1,'k':1,'ca':1,'mg':1,'s':1,'fe':2,'mn':3,'b':3,'zn':3,'cu':3,'mo':4}[e]
            if got is not None and abs(got - exp) > 0.5 * 10 ** -dec + 1e-9: bad(f'case {ci}: composition {e} {got} vs {exp:.4f}'); nbad += 1
        # boost
        ecdiff = c['tgt'] - c['cur']
        if ecdiff > 0 and gain > 0:
            for i, f in enumerate(fs):
                exp = f['norm'] * c['bvol'] * ecdiff / gain
                got = num(r['boost'][i].split(':')[-1])
                if got is None or abs(got - exp) > 0.0051: bad(f'case {ci}: boost {i} {got} vs {exp:.3f}'); nbad += 1
        # water top-up
        wtv = max(c['wcur'], c['wtgt']); add = wtv - c['wcur']
        after = (c['wcur'] * c['wcec'] + (add if add > 0 else 0) * c['bg']) / wtv if wtv > 0 else c['wcec']
        need = c['wtec'] - after
        if need > 0 and gain > 0:
            adds = [x for x in r['water'] if re.search(r':\s*[\d.]+', x) and 'F' in x.split(':')[0]]
            for i, f in enumerate(fs):
                exp = f['norm'] * wtv * need / gain
                got = num(adds[i].split(':')[-1]) if i < len(adds) else None
                if got is None or abs(got - exp) > 0.0051: bad(f'case {ci}: water add {i} {got} vs {exp:.3f}'); nbad += 1
    print(f'A. recipe/EC/boost/water: {len(cases)} random cases, {nbad} mismatches')

    # ------------------------------------------------------------------ B. fuzz of every numeric input
    pg.goto(BASE); pg.evaluate('localStorage.clear()'); pg.reload()
    pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
    setp('lemon_sub')
    ids = pg.evaluate("[...document.querySelectorAll('input[type=number]')].filter(e => e.id).map(e => e.id)")
    JUNK = ['', '0', '-5', '1e9', '1e400', '0.0000001', '7,5', '99999999999', '14', '-0', '3.14159', '.5']
    BADTXT = re.compile(r'NaN|Infinity|undefined|\bnull\b|\[object|\{[a-zA-Z]+\}')
    tabs = ['recipe', 'ph', 'ec', 'ab', 'log']
    seen = set()
    for rnd in range(80):
        picks = random.sample(ids, k=min(len(ids), random.randint(3, 10)))
        vals = {i: random.choice(JUNK) for i in picks}
        pg.evaluate("""(vals) => { for (const [id, v] of Object.entries(vals)) { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } } }""", vals)
        for tab in tabs:
            pg.evaluate(f"switchTab('{tab}')")
            txt = pg.evaluate("document.body.innerText")
            for m in BADTXT.finditer(txt):
                ctxt = txt[max(0, m.start() - 50): m.end() + 30].replace('\n', ' ')
                key = (tab, m.group(0))
                if key not in seen:
                    seen.add(key); bad(f'fuzz r{rnd} tab {tab}: "{m.group(0)}" in ...{ctxt}... after {vals}')
    print(f'B. fuzz: 80 rounds x 5 tabs over {len(ids)} inputs')

    # ------------------------------------------------------------------ C. every preset x every language
    opts = pg.evaluate("[...document.querySelectorAll('#presetProfile option')].map(o => o.value)")
    for lang in ['uk', 'ru', 'en', 'fr', 'de', 'es']:
        pg.evaluate(f"changeLanguage('{lang}')")
        for o in opts:
            setp(o)
            pg.evaluate("document.getElementById('tankVolume').value = 20; autoFitNorms()")
            for tab in tabs:
                pg.evaluate(f"switchTab('{tab}')")
                txt = pg.evaluate("document.body.innerText")
                for m in BADTXT.finditer(txt):
                    key = (lang, o, tab, m.group(0))
                    if key not in seen:
                        seen.add(key); bad(f'[{lang}/{o}/{tab}] "{m.group(0)}" ...{txt[max(0, m.start()-40): m.end()+20]!r}')
    print(f'C. presets x languages: {len(opts)} presets x 6 languages x 5 tabs')

    # ------------------------------------------------------------------ D. specific behaviours
    pg.goto(BASE); pg.evaluate('localStorage.clear()'); pg.reload()
    pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
    # D1: comma decimal separator in every kind of field
    if abs(pg.evaluate("parseVal('10,5')") - 10.5) > 1e-9: bad('comma decimal not parsed in tankVolume')
    # D2: log chart/table follow the EC unit when the unit is changed on the log tab
    pg.evaluate("switchTab('log')")
    for i, ec in enumerate(['1.2', '1.4', '1.3']):
        pg.fill('#logWhen', f'2026-11-0{i+1}T09:00'); pg.fill('#logEc', ec); pg.click('button[onclick="addLogEntry()"]')
    before = pg.evaluate("document.querySelector('#logBody tr td:nth-child(2)').textContent")
    pg.select_option('#ecUnit', 'us')
    after = pg.evaluate("document.querySelector('#logBody tr td:nth-child(2)').textContent")
    if before == after: bad(f'log table still shows "{before}" after switching EC unit to µS/cm (should be 1000x)')
    head = pg.evaluate("document.querySelector('.ec-unit-head').textContent")
    if 'µS' not in head: bad(f'log table header not updated: {head!r}')
    pg.select_option('#ecUnit', 'ms')
    # D3: deleting a specific log row removes that very row
    rows = pg.evaluate("[...document.querySelectorAll('#logBody tr')].map(r => r.cells[1].textContent)")
    pg.click('#logBody tr:nth-child(2) .log-del')
    rows2 = pg.evaluate("[...document.querySelectorAll('#logBody tr')].map(r => r.cells[1].textContent)")
    if rows2 != [rows[0], rows[2]]: bad(f'delete removed the wrong row: {rows} -> {rows2}')
    # D4: dates entered out of order are shown sorted (newest first)
    pg.fill('#logWhen', '2026-01-01T09:00'); pg.fill('#logEc', '9.9'); pg.click('button[onclick="addLogEntry()"]')
    last = pg.evaluate("[...document.querySelectorAll('#logBody tr')].pop().cells[1].textContent")
    if abs(float(last) - 9.9) > 1e-6: bad(f'oldest entry should be last in the table, got {last}')
    # D5: pH fields accept only sensible output for extreme pH
    pg.evaluate("switchTab('ph')")
    pg.evaluate("document.getElementById('tankVolume').value = 20")
    for cur, tgt, alk in [(7, 7, 100), (14, 5.8, 100), (0, 6, 100), (7, 0, 100), (7, 6, 0), (6, 6.0001, 100)]:
        pg.fill('#curPh', str(cur)); pg.fill('#targetPh', str(tgt)); pg.fill('#acidAlk', str(alk))
        t = pg.evaluate("document.getElementById('phAdviceText').innerText + ' | ' + document.getElementById('phBigNum').textContent")
        if BADTXT.search(t): bad(f'pH advice for cur={cur} tgt={tgt} alk={alk}: {t}')
    # D6: header pH shows the target after a dose is calculated, current pH otherwise
    pg.fill('#curPh', '7.8'); pg.fill('#targetPh', '5.8'); pg.fill('#acidAlk', '100')
    hp = float(pg.inner_text('#headerTotalPh'))
    if abs(hp - 5.8) > 0.01: bad(f'header pH {hp} should equal target 5.8 when acid dose is computable')
    # D7: EC unit round trip does not drift
    pg.evaluate("switchTab('ec')"); pg.fill('#curEc', '1.234'); pg.select_option('#ecUnit', 'ppm700'); pg.select_option('#ecUnit', 'ms')
    v = float(pg.input_value('#curEc'))
    if abs(v - 1.234) > 0.0015: bad(f'EC 1.234 after ppm700 round trip: {v}')
    pg.select_option('#ecUnit', 'us'); pg.select_option('#ecUnit', 'ppm500'); pg.select_option('#ecUnit', 'ms')
    v2 = float(pg.input_value('#curEc'))
    if abs(v2 - 1.234) > 0.003: bad(f'EC 1.234 after us->ppm500->ms: {v2}')
    # D8: unit mode mg/L target round trip keeps targets
    pg.evaluate("switchTab('recipe')")
    setp('lemon_sub')
    t0 = pg.input_value('#targetCa'); pg.evaluate("setTargetUnitMode('mgl')"); t1 = pg.input_value('#targetCa'); pg.evaluate("setTargetUnitMode('percent')"); t2 = pg.input_value('#targetCa')
    if abs(float(t1) - 10 * float(t0)) > 1e-6 or abs(float(t2) - float(t0)) > 1e-6: bad(f'unit mode toggle: {t0} -> {t1} -> {t2}')
    # D9: autofit result in mg/L mode matches percent mode
    pg.evaluate("setTargetUnitMode('percent'); autoFitNorms()"); a = pg.evaluate("getFertilizersFromTable().map(f => f.norm)")
    pg.evaluate("setTargetUnitMode('mgl'); autoFitNorms()"); a2 = pg.evaluate("getFertilizersFromTable().map(f => f.norm)")
    pg.evaluate("setTargetUnitMode('percent')")
    if any(abs(x - y) > 0.0015 for x, y in zip(a, a2)): bad(f'autofit differs between unit modes: {a} vs {a2}')
    # D10: totals stay consistent after adding / deleting rows
    n0 = pg.evaluate("document.querySelectorAll('#fertilizersBody tr').length")
    pg.evaluate("addFertilizerRow()"); n1 = pg.evaluate("document.querySelectorAll('#fertilizersBody tr').length")
    if n1 != n0 + 1: bad('addFertilizerRow did not add exactly one row')
    # D11: reload restores everything
    pg.evaluate("document.getElementById('tankVolume').value = 33; calculateAll()")
    pg.reload()
    if pg.input_value('#tankVolume') != '33': bad('tank volume not restored after reload')
    if pg.evaluate("document.querySelectorAll('#fertilizersBody tr').length") != n1: bad('fertilizer rows not restored after reload')
    print('D. behaviour checks done')

    # Desktop header geometry is also asserted at laptop and wide-monitor widths.
    # ------------------------------------------------------------------ E. responsive layout across phones, tablets, laptops and wide monitors
    responsive_widths = [320, 360, 390, 430, 768, 1024, 1366, 1920]
    for width in responsive_widths:
        pg.set_viewport_size({'width': width, 'height': 900})
        for tab in tabs:
            pg.evaluate(f"switchTab('{tab}')")
            overflow = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            if overflow > 1:
                bad(f'responsive {width}px/{tab}: document horizontal overflow {overflow}px')
            if width >= 1280:
                layout = pg.evaluate("""() => {
                    const rect = s => {
                        const e = document.querySelector(s);
                        if (!e) return null;
                        const r = e.getBoundingClientRect();
                        return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};
                    };
                    return {social:rect('.header-social-links'), language:rect('#langDropdown'),
                        tools:rect('.hdr-tools'), readouts:rect('.readouts'), selector:rect('#ecUnit')};
                }""")
                if any(layout[k] is None for k in layout):
                    bad(f'desktop header {width}px/{tab}: missing control: {layout}')
                else:
                    if layout['social']['y'] >= layout['tools']['y'] or layout['language']['y'] >= layout['readouts']['y']:
                        bad(f'desktop header {width}px/{tab}: top row must sit above bottom row: {layout}')
                    if layout['tools']['right'] > layout['readouts']['x'] + 2:
                        bad(f'desktop header {width}px/{tab}: tools overlap readouts: {layout}')
                    if layout['selector']['width'] > 125:
                        bad(f'desktop header {width}px/{tab}: EC selector too wide: {layout}')
            header_overflow = pg.evaluate("""() => [...document.querySelectorAll('.app-header *')].map(e => {
                const r = e.getBoundingClientRect();
                return {tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',left:Math.round(r.left),right:Math.round(r.right)};
            }).filter(r => r.right > innerWidth + 1 || r.left < -1)""")
            if header_overflow:
                bad(f'responsive {width}px/{tab}: header elements outside viewport {header_overflow[:4]}')
    print(f'E. responsive layout: {len(responsive_widths)} viewport widths x {len(tabs)} tabs')

    if errs: bad('JS errors: ' + '; '.join(errs[:5]))
    b.close()
srv.shutdown()
print('\nPROBLEMS: %d' % len(problems) if problems else '\nAUDIT CLEAN')
sys.exit(1 if problems else 0)
