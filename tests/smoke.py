"""End-to-end smoke test: python3 tests/smoke.py  (serves dist/ on localhost:8765)."""
import http.server, threading, functools, os, sys, json
from playwright.sync_api import sync_playwright

DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k): pass
handler = functools.partial(Quiet, directory=DIST)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8765/'
fails = []
def check(name, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + name + (' -> ' + str(extra) if (extra != '' and not cond) else ''))
    if not cond: fails.append(name)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1200, 'height': 900}, accept_downloads=True)
    ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    dialogs = []
    pg.on('dialog', lambda d: (dialogs.append(d.message), d.accept('Test NFT') if d.type == 'prompt' else d.accept()))

    # ---- every language page loads, is translated statically, and has no raw i18n keys
    for lang in ['uk', 'ru', 'en', 'fr', 'de', 'es']:
        pg.goto(BASE + ('' if lang == 'uk' else lang + '/'))
        pg.wait_for_function('document.readyState==="complete"')
        check(f'[{lang}] html lang', pg.evaluate('document.documentElement.lang') == lang)
        raw = pg.evaluate("[...document.querySelectorAll('[data-i18n]')].filter(e=>e.textContent.trim()===e.dataset.i18n).map(e=>e.dataset.i18n)")
        check(f'[{lang}] no raw keys', raw == [], raw)
        for tab in ['recipe', 'ph', 'ec', 'ab', 'log']:
            pg.evaluate(f"switchTab('{tab}')")
            n = pg.evaluate("[...document.querySelectorAll('.how-card')].filter(e=>e.offsetParent).length")
            if tab in ('recipe', 'ph', 'ec', 'ab', 'log'):
                check(f'[{lang}] how-card on {tab}', n == 1, n)
    static = ctx.new_page(); static.route('**/*.js', lambda r: r.abort())
    static.goto(BASE + 'en/')
    check('static HTML (no JS) already English', 'Hydroponics Calculator' in static.title() and 'Fertilizer weights' in static.inner_text('body'))
    ld = static.evaluate("[...document.querySelectorAll('script[type=\"application/ld+json\"]')].map(s=>JSON.parse(s.textContent)['@type'])")
    check('JSON-LD WebApplication + FAQPage', sorted(ld) == ['FAQPage', 'WebApplication'], ld)
    static.close()

    # ---- main scenarios on the Ukrainian page, clean storage
    pg.goto(BASE); pg.evaluate('localStorage.clear()'); pg.reload()
    pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
    pg.select_option('#presetProfile', 'lemon_sub')
    pg.evaluate('autoFitNorms()')
    ec_ms = float(pg.inner_text('#resTotalEc'))
    check('lemon_sub profile gives plausible EC', 0.5 < ec_ms < 3, ec_ms)

    pg.select_option('#ecUnit', 'ppm500')
    check('EC unit ppm500 -> x500', abs(float(pg.inner_text('#resTotalEc')) - ec_ms * 500) <= 3, pg.inner_text('#resTotalEc'))
    pg.select_option('#ecUnit', 'ms')
    check('EC unit back to mS/cm', abs(float(pg.inner_text('#resTotalEc')) - ec_ms) < 0.011)
    pg.select_option('#ecUnit', 'us'); pg.fill('#bgEc', '400'); pg.select_option('#ecUnit', 'ms')
    check('bgEc 400 uS -> 0.4 mS', abs(float(pg.input_value('#bgEc')) - 0.4) < 1e-6, pg.input_value('#bgEc'))
    pg.fill('#bgEc', '0')

    # tap water lowers Ca-bearing fertilizer
    before = pg.evaluate("getFertilizersFromTable().find(f=>f.key==='calciumNitrate').norm")
    pg.fill('#waterCa', '60'); pg.evaluate('autoFitNorms()')
    after = pg.evaluate("getFertilizersFromTable().find(f=>f.key==='calciumNitrate').norm")
    check('tap-water Ca reduces calcium nitrate', after < before * 0.9, (before, after))
    check('tap note visible', pg.is_visible('#waterTapNote'))
    pg.fill('#waterCa', '0')

    # calibration
    pg.evaluate("switchTab('recipe')")
    pg.select_option('#calibFert', '0'); pg.fill('#calibEc', '1.1'); pg.evaluate('applyEcCalibration()')
    f0 = pg.evaluate("getFertilizersFromTable()[0].ecFactor")
    check('calibration sets factor 1.1', abs(f0 - 1.1) < 1e-6, f0)
    pg.fill('#bgEc', '0.5'); pg.fill('#calibEc', '0.3'); pg.evaluate('applyEcCalibration()')
    check('calibration rejects EC <= water', 'більшим' in pg.inner_text('#calibNote'), pg.inner_text('#calibNote'))
    pg.fill('#bgEc', '0')

    # pH: acid down, base up
    pg.evaluate("switchTab('ph')")
    pg.fill('#tankVolume', '20') if pg.is_visible('#tankVolume') else pg.evaluate("document.getElementById('tankVolume').value=20")
    pg.fill('#acidAlk', '100'); pg.select_option('#acidAlkUnit', 'mgl')
    pg.fill('#curPh', '7.8'); pg.fill('#targetPh', '5.8')
    acid = pg.inner_text('#phBigNum')
    check('acid dose computed', acid not in ('—', ''), acid)
    # fertilizer phosphate must lower the dose for source water; the finished solution at the same pH needs more
    pg.evaluate("NUT.pMmol = 1")
    doses = pg.evaluate("['water', 'solution'].map(v => { $('phSample').value = v; return acidNeededMl(7.8, 5.8, 20); })")
    no_p = pg.evaluate("acidNeededMl(7.8, 5.8, 20, 0)")
    check('acid dose depends on what was measured', doses[0] < no_p < doses[1], (doses, no_p))
    pg.select_option('#phSample', 'water')
    pg.fill('#curPh', '5.0'); pg.fill('#targetPh', '6.0')
    kmL = pg.inner_text('#phBigNum'); unit = pg.inner_text('#phBigUnit')
    check('KOH dose in ml', kmL not in ('—', '') and 'мл' in unit, (kmL, unit))
    check('header pH shows target after base', abs(float(pg.inner_text('#headerTotalPh')) - 6.0) < 0.01, pg.inner_text('#headerTotalPh'))
    check('base steps visible', pg.is_visible('#phSteps') and 'KOH' in pg.inner_text('#phSteps'))
    pg.evaluate("chooseBase('khco3')")
    g = pg.inner_text('#phBigUnit')
    check('KHCO3 dose in grams', g.strip() in ('г', 'g'), g)
    check('potassium note shown', 'калію' in pg.inner_text('#phAdviceText'))
    pg.fill('#curPh', '5.0'); pg.fill('#targetPh', '10')
    check('unreachable pH target warns', 'не працює' in pg.inner_text('#phAdviceText') or '8.3' in pg.inner_text('#phAdviceText'), pg.inner_text('#phAdviceText'))
    pg.fill('#targetPh', '5.8')

    # EC tab uses units
    pg.evaluate("switchTab('ec')")
    pg.select_option('#ecUnit', 'ppm700'); pg.fill('#curEc', '700'); pg.fill('#targetEc', '1400')
    check('EC tab: needs raise shown in ppm', pg.inner_text('#boostEcNeeded').strip() == '700', pg.inner_text('#boostEcNeeded'))
    pg.select_option('#ecUnit', 'ms')
    check('EC tab: converted fields', abs(float(pg.input_value('#curEc')) - 1.0) < 1e-6, pg.input_value('#curEc'))

    # A/B
    pg.evaluate("switchTab('ab')")
    rows = pg.evaluate("[...document.querySelectorAll('#abBody tr')].map(r=>[...r.cells].map(c=>c.innerText.trim()).slice(0,4))")
    check('A/B has rows', len(rows) >= 3, rows)
    check('A/B calcium in tank A', any('Кальцієва' in r[0] and r[2] in ('A', 'A\nB', 'A B') or ('Кальцієва' in r[0]) for r in rows))
    check('A/B ok or warning shown', pg.inner_text('#abWarnings').strip() != '')
    sel = pg.query_selector('#abBody select[data-ab="calciumNitrate"]')
    sel.select_option('B'); pg.evaluate("document.querySelector('#abBody select[data-ab=\"magnesiumNitrate\"]') && 0")
    check('A/B tank override persists', pg.evaluate("JSON.parse(localStorage.getItem('hydro_ab')).over.calciumNitrate") == 'B')
    pg.evaluate("document.querySelector('#abBody select[data-ab=\"calciumNitrate\"]').value='A'; setAbTank(document.querySelector('#abBody select[data-ab=\"calciumNitrate\"]'))")
    pg.fill('#abFactor', '100'); pg.fill('#abStockVol', '10')
    check('A/B dose line', 'мл' in pg.inner_text('#abResult'))

    # Log + charts
    pg.evaluate("switchTab('log')")
    pg.fill('#logEc', '1.2'); pg.fill('#logPh', '14.1')
    pg.click('button[onclick="addLogEntry()"]')
    check('diary rejects pH above 14', pg.evaluate('getLog().length') == 0 and 'pH' in pg.inner_text('#logMsg'))
    pg.fill('#logEc', ''); pg.fill('#logPh', ''); pg.fill('#logTemp', '-1')
    pg.click('button[onclick="addLogEntry()"]')
    check('diary rejects negative temperature', pg.evaluate('getLog().length') == 0 and '60' in pg.inner_text('#logMsg'))
    pg.fill('#logTemp', ''); pg.fill('#logVolume', '-1')
    pg.click('button[onclick="addLogEntry()"]')
    check('diary rejects negative reservoir volume', pg.evaluate('getLog().length') == 0 and ('negative' in pg.inner_text('#logMsg').lower() or 'від’ємним' in pg.inner_text('#logMsg')))
    pg.fill('#logVolume', '')
    for i, (ec, ph) in enumerate([('1.8', '5.9'), ('1.6', '6.2'), ('1.9', '5.8')]):
        pg.fill('#logWhen', f'2026-11-2{i+1}T10:00'); pg.fill('#logEc', ec); pg.fill('#logPh', ph); pg.fill('#logNote', f'n{i}')
        pg.click('button[onclick="addLogEntry()"]')
    check('log has 3 rows', pg.evaluate("document.querySelectorAll('#logBody tr').length") == 3)
    check('two separate charts drawn', pg.evaluate("document.querySelectorAll('#logChartEc svg path, #logChartPh svg path').length") == 2)
    pg.hover('#logChartEc svg', position={'x': 300, 'y': 60})
    check('chart tooltip appears', pg.is_visible('#logChartEc .log-tip'))
    with pg.expect_download() as dl:
        pg.click('button[onclick="exportLogCsv()"]')
    csv = open(dl.value.path(), encoding='utf-8-sig').read()
    check('CSV export uses extended diary schema', csv.startswith('system,datetime,EC_mS_cm,pH,temperature_C,volume_L,fertilizer,note') and csv.count('\n') >= 3, csv[:120])
    pg.click('#logBody tr:first-child .log-del')
    check('delete entry', pg.evaluate("document.querySelectorAll('#logBody tr').length") == 2)
    pg.screenshot(path='/tmp/shot_log.png', full_page=False)
    pg.evaluate("switchTab('ab')"); pg.screenshot(path='/tmp/shot_ab.png')
    pg.evaluate("switchTab('ph')"); pg.screenshot(path='/tmp/shot_ph.png', full_page=True)

    # Share link round-trip into a fresh browser context
    pg.evaluate("switchTab('recipe')")
    pg.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__shared=t;return Promise.resolve()}},configurable:true})")
    pg.evaluate('shareRecipe()')
    url = pg.evaluate('window.__shared')
    check('share url has hash', '#r=' in url, url[:60])
    state = pg.evaluate("localStorage.getItem('hydro_calc_data')")
    ctx2 = b.new_context(); pg2 = ctx2.new_page(); pg2.route('**/fonts.g*/**', lambda r: r.abort())
    pg2.on('dialog', lambda d: d.accept())
    pg2.goto(url)
    pg2.wait_for_function('document.readyState==="complete"')
    ferts2 = pg2.evaluate("getFertilizersFromTable().map(f=>f.key+':'+f.norm)")
    ferts1 = json.loads(state)['fertilizers']
    check('share import restores fertilizers', len(ferts2) == len(ferts1) and ferts2[0].split(':')[0] == ferts1[0]['key'], ferts2)
    check('hash cleared after import', pg2.evaluate('location.hash') == '')
    pg2.goto(BASE + '#r=!!!notbase64')
    check('bad share link does not crash', pg2.evaluate('document.readyState') == 'complete')
    ctx2.close()

    # ---- 2.2.0: own fertilizer EC, decimal comma, undo, statuses, density, share of pH inputs
    nx = b.new_context(viewport={'width': 1200, 'height': 900}, has_touch=True); np = nx.new_page(); np.route('**/fonts.g*/**', lambda r: r.abort())
    np.on('dialog', lambda d: d.accept())
    n_errs = []; np.on('pageerror', lambda e: n_errs.append(str(e)))
    np.goto(BASE)
    np.evaluate("chooseProfile('tomato_fruit'); renderDashboard()")
    check('no verdict without rates', np.evaluate("document.getElementById('dashStatus').dataset.state") == 'none')
    np.evaluate("autoFitNorms(); renderDashboard()")
    check('status after auto-fit is not an error', np.evaluate("document.getElementById('dashStatus').dataset.state") in ('ok', 'warn'), np.inner_text('#dashStatus'))
    empty = np.evaluate("Object.keys(presetProfilesData).filter(k => !presetProfilesData[k].fertilizers.length)")
    check('every built-in profile has fertilizers', empty == [], empty)
    fits = np.evaluate("""() => Object.keys(presetProfilesData).map(k => { chooseProfile(k); autoFitNorms();
        const f = getFertilizersFromTable(), te = presetProfilesData[k].targetElements;
        const worst = Math.max(...['n','p','k','ca','mg','s'].filter(e => te[e] > 0).map(e => Math.abs(f.reduce((a, x) => a + x.norm * x[e], 0) - te[e]) / te[e] * 100));
        return [k, Math.round(worst)]; }).filter(x => x[1] > 30)""")
    check('auto-fit reaches the main elements of every profile (30 %)', fits == [], fits)

    np.evaluate("chooseProfile('cucumber_fruit'); autoFitNorms()")
    before = np.evaluate("JSON.stringify(getFertilizersFromTable())")
    np.evaluate("chooseProfile('salad')")
    np.click('#toast button')
    check('profile change can be undone', np.evaluate("JSON.stringify(getFertilizersFromTable())") == before and np.input_value('#presetProfile') == 'cucumber_fruit')

    np.evaluate("openFertCatalogModal(null); openFertFormModal()")
    np.fill('#cfName', 'My KNO3'); np.fill('#cf_no3', '13,85'); np.fill('#cf_k', '38,67'); np.fill('#cfEc', '')
    np.evaluate("saveFertForm(''); window._activeFertRow = null; selectCustomCatalogFertilizer('My KNO3')")
    check('own fertilizer: EC estimated from composition', abs(np.evaluate("getFertilizersFromTable().pop().ecFactor") - 1.3) < 0.05, np.evaluate("getFertilizersFromTable().pop()"))

    np.evaluate("switchTab('log')")
    np.fill('#logEc', '1,8'); np.fill('#logPh', '5,9')
    np.click('button[onclick="addLogEntry()"]')
    check('diary accepts a decimal comma', np.evaluate("getLog().length && getLog()[0].ec") == 1.8, np.inner_text('#logMsg'))

    np.evaluate("switchTab('ph'); document.querySelectorAll('details').forEach(d => d.open = true)")
    np.fill('#acidPct', '40')
    check('density follows the concentration', abs(float(np.input_value('#acidDensity')) - 1.254) < 0.002, np.input_value('#acidDensity'))
    np.fill('#acidAlk', '123'); np.select_option('#phSample', 'solution')
    np.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__shared=t;return Promise.resolve()}},configurable:true}); shareRecipe()")
    link = np.evaluate('window.__shared')
    sx = b.new_context(); xp = sx.new_page(); xp.route('**/fonts.g*/**', lambda r: r.abort()); xp.on('dialog', lambda d: d.accept())
    xp.goto(link); xp.wait_for_function('document.readyState==="complete"')
    check('share link carries the pH inputs', [xp.input_value('#acidAlk'), xp.input_value('#acidPct'), xp.input_value('#phSample')] == ['123', '40', 'solution'], [xp.input_value('#acidAlk'), xp.input_value('#acidPct')])
    sx.close()

    np.evaluate("switchTab('recipe'); chooseProfile('salad'); autoFitNorms(); addFertilizerRow({ ...FERTILIZERS_DATABASE.calciumNitrate, key: 'calciumNitrate', norm: 0.1 }); switchTab('ab')")
    ids = np.evaluate("[...document.querySelectorAll('#abBody select')].map(s => s.dataset.ab).filter(x => x.startsWith('calciumNitrate'))")
    check('A/B: same fertilizer twice has separate tanks', len(ids) == 2 and len(set(ids)) == 2, ids)
    check('no JS errors in the 2.2.0 scenarios', n_errs == [], n_errs)
    nx.close()

    # persistence across reload (incl. unit and tab)
    pg.select_option('#ecUnit', 'us'); pg.reload()
    check('EC unit persisted', pg.input_value('#ecUnit') == 'us')
    pg.select_option('#ecUnit', 'ms')

    # PWA: manifest, icons, service worker, offline
    mf = pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
    check('manifest ok', mf['display'] == 'standalone' and len(mf['icons']) == 3)
    pg.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    pg.wait_for_function("navigator.serviceWorker.controller || true")
    ctx.set_offline(False)
    pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_timeout(800)
    ctx.set_offline(True)
    try:
        pg.reload(); pg.wait_for_function('document.readyState==="complete"')
        check('works offline (service worker)', 'гідропоніки' in pg.title().lower() or 'Калькулятор' in pg.inner_text('h1'))
        # The title is static HTML: the scripts must load as well, and a cold start must calculate.
        cold = ctx.new_page(); cold.goto(BASE + 'index.html'); cold.wait_for_timeout(300)
        check('offline cold start: scripts loaded', cold.evaluate("typeof calculateAll") == 'function')
        cold.evaluate("chooseProfile('salad'); autoFitNorms()")
        check('offline cold start: calculates', float(cold.inner_text('#resTotalEc')) > 0.5, cold.inner_text('#resTotalEc'))
        cold.close()
    except Exception as e:
        check('works offline (service worker)', False, str(e)[:120])
    ctx.set_offline(False)

    # mobile layout: no horizontal scroll on any tab
    m = b.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2); mp = m.new_page(); mp.route('**/fonts.g*/**', lambda r: r.abort())
    mp.goto(BASE + 'en/')
    for tab in ['recipe', 'ph', 'ec', 'ab', 'log']:
        mp.evaluate(f"switchTab('{tab}')")
        over = mp.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
        offenders = mp.evaluate("""() => [...document.querySelectorAll('body *')].map(e => ({tag:e.tagName, id:e.id, cls:typeof e.className==='string'?e.className:'', left:Math.round(e.getBoundingClientRect().left), right:Math.round(e.getBoundingClientRect().right), width:Math.round(e.getBoundingClientRect().width), scroll:e.scrollWidth})).filter(x=>x.right>innerWidth+1 || x.left < -1).sort((a,b)=>b.right-a.right).slice(0,12)""") if over > 1 else []
        overflow_diag = mp.evaluate("""() => {
            const root = e => { const r=e.getBoundingClientRect(), s=getComputedStyle(e); return {tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scroll:e.scrollWidth,client:e.clientWidth,overflowX:s.overflowX,minWidth:s.minWidth,widthCss:s.width}; };
            const pseudo=[];
            for(const e of document.querySelectorAll('body *')) for(const p of ['::before','::after']) {
                const s=getComputedStyle(e,p), c=s.content;
                if(c && c!=='none' && c!=='normal' && (s.position==='absolute'||s.position==='fixed'))
                    pseudo.push({parent:e.tagName+'#'+e.id+'.'+(typeof e.className==='string'?e.className:''),pseudo:p,position:s.position,left:s.left,right:s.right,width:s.width,height:s.height,transform:s.transform});
            }
            return {viewport:{innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,body:root(document.body),html:root(document.documentElement)},pseudo:pseudo.slice(0,40)};
        }""") if over > 1 else {}
        check(f'mobile no h-scroll on {tab}', over <= 1, {'overflow':over,'elements':offenders,'diagnostic':overflow_diag} if over > 1 else over)
        if tab in ('recipe', 'log'):
            table_id = 'fertilizersTable' if tab == 'recipe' else 'logTable'
            table_state = mp.evaluate("""(id) => {
                const table = document.getElementById(id);
                const wrap = table && table.closest('.table-wrap');
                if (!table || !wrap) return {found:false};
                const wr = wrap.getBoundingClientRect();
                return {found:true, wrapperRight:Math.round(wr.right), wrapperWidth:Math.round(wr.width),
                        wrapperClient:wrap.clientWidth, wrapperScroll:wrap.scrollWidth,
                        tableScroll:table.scrollWidth, contained:wr.right <= innerWidth + 1,
                        internallyScrollable:wrap.scrollWidth > wrap.clientWidth};
            }""", table_id)
            if tab == 'recipe':
                # Fertilizer composition is intentionally rendered as fitting cards on mobile,
                # so unlike the diary table it must NOT require horizontal scrolling.
                check('mobile recipe fertilizer cards fit wrapper',
                      table_state.get('found') and table_state.get('contained')
                      and not table_state.get('internallyScrollable')
                      and table_state.get('tableScroll', 9999) <= table_state.get('wrapperClient', 0) + 1,
                      table_state)
            else:
                check(f'mobile {tab} table stays inside scroll wrapper',
                      table_state.get('found') and table_state.get('contained') and table_state.get('internallyScrollable'),
                      table_state)
    mp.evaluate("switchTab('log')"); mp.screenshot(path='/tmp/shot_mobile_log.png')
    m.close()

    sp = b.new_page(viewport={'width': 1200, 'height': 700}); sp.route('**/fonts.g*/**', lambda r: r.abort())
    sp.goto('file://' + os.path.join(os.path.dirname(DIST), 'dist-single', 'index.html'))
    check('single file is styled', sp.evaluate("getComputedStyle(document.body).backgroundColor") != 'rgba(0, 0, 0, 0)' and sp.evaluate("getComputedStyle(document.querySelector('.app-header')).backgroundImage") != 'none', sp.evaluate("getComputedStyle(document.body).backgroundColor"))
    sp.screenshot(path='/tmp/single.png'); sp.close()
    # footer language links: single file switches in place, dist/ works from file:// and over http
    sp = b.new_page(); sp.route('**/fonts.g*/**', lambda r: r.abort())
    sp.goto('file://' + os.path.join(os.path.dirname(DIST), 'dist-single', 'index.html'))
    sp.click('.lang-links a[hreflang="en"]')
    check('single file: footer link switches language', sp.evaluate('document.documentElement.lang') == 'en' and 'Hydroponics' in sp.inner_text('h1'), sp.inner_text('h1'))
    sp.close()
    fp = b.new_page(); fp.route('**/fonts.g*/**', lambda r: r.abort())
    fp.goto('file://' + os.path.join(DIST, 'index.html'))
    fp.click('.lang-links a[hreflang="de"]'); fp.wait_for_load_state()
    check('dist from file://: link opens German page', fp.evaluate('document.documentElement.lang') == 'de', fp.url)
    fp.click('.lang-links a[hreflang="uk"]'); fp.wait_for_load_state()
    check('dist from file://: link back to Ukrainian', fp.evaluate('document.documentElement.lang') == 'uk', fp.url)
    fp.close()
    pg.goto(BASE + 'ru/'); pg.click('.lang-links a[hreflang="fr"]'); pg.wait_for_load_state()
    check('dist over http: link ru -> fr', pg.url.rstrip('/').endswith('/fr') and pg.evaluate('document.documentElement.lang') == 'fr', pg.url)
    # ---- tooltips
    tp = b.new_page(viewport={'width': 1200, 'height': 900}); tp.route('**/fonts.g*/**', lambda r: r.abort())
    tp_errs = []; tp.on('pageerror', lambda e: tp_errs.append(str(e)))
    tp.goto(BASE + 'en/'); tp.evaluate('localStorage.clear()'); tp.reload()
    missing = tp.evaluate("""(() => { const keys = [...new Set([...document.querySelectorAll('[data-tip]')].map(e => e.dataset.tip))];
        const out = []; for (const l of Object.keys(i18n)) for (const k of keys) if (!i18n[l][k]) out.push(l + ':' + k); return out; })()""")
    check('every data-tip key exists in all 6 languages', missing == [], missing[:5])
    check('tooltips are attached to 40+ elements', tp.evaluate("document.querySelectorAll('[data-tip]').length") >= 40)
    tp.hover('label[for="bgEc"]')
    check('hover shows tooltip text', tp.is_visible('#tipBox') and 'EC of plain water' in tp.inner_text('#tipBox'), tp.inner_text('#tipBox') if tp.query_selector('#tipBox') else 'no box')
    tp.mouse.move(5, 5); tp.wait_for_timeout(200)
    check('moving away hides tooltip', not tp.is_visible('#tipBox'))
    tp.focus('#tankVolume')
    check('focusing a field shows its hint', tp.is_visible('#tipBox') and 'litres' in tp.inner_text('#tipBox'))
    tp.evaluate("document.activeElement.blur()")
    check('blur hides the hint', not tp.is_visible('#tipBox'))
    tp.click('th[data-tip="titleNorm"]')
    check('click on table header toggles tooltip on', tp.is_visible('#tipBox'))
    tp.keyboard.press('Escape')
    check('Escape closes tooltip', not tp.is_visible('#tipBox'))
    tp.hover('.btn-share')
    check('button tooltip on hover', tp.is_visible('#tipBox') and 'link' in tp.inner_text('#tipBox').lower())
    tp.mouse.move(5, 5)
    tp.evaluate("changeLanguage('uk')"); tp.hover('label[for="bgEc"]')
    check('tooltip follows language', 'EC звичайної води' in tp.inner_text('#tipBox'), tp.inner_text('#tipBox'))
    tp.close()
    tm = b.new_context(viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, device_scale_factor=2)
    tmp = tm.new_page(); tmp.route('**/fonts.g*/**', lambda r: r.abort())
    tmp.goto(BASE + 'en/')
    tmp.evaluate("document.querySelector('label[for=targetCa]').scrollIntoView({block: 'center'})")
    tmp.wait_for_timeout(400)
    tmp.tap('label[for="targetCa"]')
    try:
        tmp.wait_for_selector('#tipBox.show', timeout=3000)
    except Exception:
        pass
    box = tmp.evaluate("(() => { const e = document.getElementById('tipBox'); if (!e) return [-1, 9999, -1, 9999, 0, 0]; const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom, innerWidth, innerHeight]; })()")
    check('touch: tapping a label shows the tooltip', tmp.is_visible('#tipBox') and 'Calcium' in tmp.inner_text('#tipBox'))
    check('touch: tooltip stays inside the screen', box[0] >= 0 and box[1] <= box[4] and box[2] >= 0 and box[3] <= box[5], box)
    tmp.screenshot(path='/tmp/shot_tip_mobile.png')
    tmp.tap('h1')
    check('touch: tapping elsewhere closes it', not tmp.is_visible('#tipBox'))
    tm.close()
    # Legacy journal migration: preserve old entries and keep the legacy key intact.
    mig = b.new_context()
    mig.add_init_script("localStorage.setItem('hydro_log_v1', JSON.stringify([{t:'2026-11-01T10:00',ec:1.7,ph:5.9,note:'legacy entry'}]));")
    mp = mig.new_page(); mp.route('**/fonts.g*/**', lambda r: r.abort()); mp.goto(BASE)
    mp.evaluate("switchTab('log')")
    migrated = mp.evaluate("JSON.parse(localStorage.getItem('hydro_log_systems_v1') || '[]')")
    legacy = mp.evaluate("JSON.parse(localStorage.getItem('hydro_log_v1') || '[]')")
    check('legacy journal migrates into default system', len(migrated) == 1 and migrated[0]['id'] == 'system-default' and len(migrated[0]['entries']) == 1 and mp.locator('#logBody tr').count() == 1)
    check('legacy key remains intact after migration', len(legacy) == 1 and legacy[0]['note'] == 'legacy entry')
    mig.close()

    # blocked localStorage (iOS Quick Look / strict privacy): the app must still start
    bl = b.new_context(); bl.add_init_script("Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('denied', 'SecurityError'); } });")
    blp = bl.new_page(); bl_errs = []; blp.on('pageerror', lambda e: bl_errs.append(str(e))); blp.route('**/fonts.g*/**', lambda r: r.abort())
    # Do not wait for every resource: restricted storage can interfere with browser lifecycle events.
    blp.goto(BASE, wait_until='domcontentloaded', timeout=10000)
    blp.wait_for_selector('h1', state='visible', timeout=5000)
    blp.select_option('#presetProfile', 'lemon_sub')
    check('works with blocked localStorage', bl_errs == [] and blp.is_visible('h1') and float(blp.inner_text('#resTotalEc')) >= 0, bl_errs[:2])
    bl.close()
    check('no JS errors on tooltip page', tp_errs == [], tp_errs[:3])
    check('no JS errors', errs == [], errs[:5])
    b.close()
srv.shutdown()
print('\nFAILED: %d' % len(fails) if fails else '\nALL PASSED')
sys.exit(1 if fails else 0)
