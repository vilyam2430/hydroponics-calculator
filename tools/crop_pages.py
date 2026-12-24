"""Static per-plant pages (ru, uk). Every number is read from the freshly built calculator, so pages never drift from it."""
import functools, html, http.server, json, os, threading
from playwright.sync_api import sync_playwright

LANGS = {'uk': '', 'ru': 'ru/'}
ELEMENTS = [('n', 'N'), ('p', 'P'), ('k', 'K'), ('ca', 'Ca'), ('mg', 'Mg'), ('s', 'S'), ('fe', 'Fe'),
            ('mn', 'Mn'), ('b', 'B'), ('zn', 'Zn'), ('cu', 'Cu'), ('mo', 'Mo')]

# slug: profiles, icon, name (uk, ru), "solution for ..." form (uk, ru), note (uk, ru)
CROPS = {
 'cucumber': (['cucumber_start', 'cucumber_fruit'], '🥒', ('Огірок', 'Огурец'), ('огірка', 'огурца'),
   ('Огірок швидко росте і п’є багато води, тому рівень і EC у баку варто перевіряти щодня. На плодоношенні зростає потреба в калії.',
    'Огурец быстро растёт и пьёт много воды, поэтому уровень и EC в баке стоит проверять ежедневно. На плодоношении растёт потребность в калии.')),
 'tomato': (['tomato_start', 'tomato_fruit'], '🍅', ('Томат', 'Томат'), ('томата', 'томата'),
   ('Вершинна гниль плодів часто пов’язана з нестачею кальцію в плоді, зокрема через нерівномірне водопостачання. Не допускайте пересихання коренів.',
    'Вершинная гниль плодов часто связана с нехваткой кальция в плоде, в том числе из-за неравномерного водоснабжения. Не допускайте пересыхания корней.')),
 'pepper': (['pepper_start', 'pepper_fruit'], '🫑', ('Перець', 'Перец'), ('перцю', 'перца'),
   ('Перець росте повільніше за огірок. Стежте, щоб EC не накопичувався в баку: за потреби доливайте воду.',
    'Перец растёт медленнее огурца. Следите, чтобы EC не накапливался в баке: при необходимости доливайте воду.')),
 'strawberry': (['strawberry_start', 'strawberry_fruit'], '🍓', ('Полуниця', 'Клубника'), ('полуниці', 'клубники'),
   ('Полуниця чутлива до засолення, тому не завищуйте концентрацію. Ріжок куща не повинен постійно стояти у воді.',
    'Клубника чувствительна к засолению, поэтому не завышайте концентрацию. Рожок куста не должен постоянно стоять в воде.')),
 'lettuce': (['salad'], '🥬', ('Салат', 'Салат'), ('салату', 'салата'),
   ('Салату вистачає слабшого розчину, ніж плодовим культурам. У теплі та при високому EC частіше з’являється крайовий опік листя.',
    'Салату хватает более слабого раствора, чем плодовым культурам. В тепле и при высоком EC чаще появляется краевой ожог листьев.')),
 'basil': (['herb_basil'], '🌿', ('Базилік', 'Базилик'), ('базиліку', 'базилика'),
   ('Базилік теплолюбний: не охолоджуйте корені та листя. Регулярне прищипування верхівок дає пишніший кущ.',
    'Базилик теплолюбив: не переохлаждайте корни и листья. Регулярная прищипка верхушек даёт более пышный куст.')),
 'arugula': (['herb_arugula'], '🌿', ('Рукола', 'Руккола'), ('руколи', 'рукколы'),
   ('Рукола росте швидко. У спеку вона раніше стрілкується, а листя стає гіркішим.',
    'Руккола растёт быстро. В жару она раньше стрелкуется, а листья становятся горче.')),
 'spinach': (['herb_spinach'], '🌿', ('Шпинат', 'Шпинат'), ('шпинату', 'шпината'),
   ('Шпинат любить прохолоду. За спеки й довгого світлового дня він швидко викидає квітконіс.',
    'Шпинат любит прохладу. В жару и при длинном световом дне он быстро выбрасывает цветонос.')),
 'parsley': (['herb_parsley'], '🌿', ('Петрушка', 'Петрушка'), ('петрушки', 'петрушки'),
   ('Насіння петрушки сходить повільно, іноді кілька тижнів. Під час зрізання залишайте молоді листки в центрі.',
    'Семена петрушки всходят медленно, иногда несколько недель. При срезке оставляйте молодые листья в центре.')),
 'dill': (['herb_dill'], '🌿', ('Кріп', 'Укроп'), ('кропу', 'укропа'),
   ('Кріп погано переносить пересаджування, тому сійте одразу в той субстрат, у якому він ростиме.',
    'Укроп плохо переносит пересадку, поэтому сейте сразу в тот субстрат, в котором он будет расти.')),
 'cilantro': (['herb_cilantro'], '🌿', ('Кінза', 'Кинза'), ('кінзи', 'кинзы'),
   ('Кінза швидко переходить до цвітіння в спеку. Для постійної зелені підсівайте її кожні кілька тижнів.',
    'Кинза быстро переходит к цветению в жару. Для постоянной зелени подсевайте её каждые несколько недель.')),
 'mint': (['herb_mint'], '🌿', ('М’ята', 'Мята'), ('м’яти', 'мяты'),
   ('М’ята має потужні кореневища: тримайте її в окремій місткості. Дані про оптимальний розчин у джерелах різняться.',
    'У мяты мощные корневища: держите её в отдельной ёмкости. Данные об оптимальном растворе в источниках расходятся.')),
 'lemon': (['lemon', 'lemon_sub'], '🍋', ('Лимон', 'Лимон'), ('лимона', 'лимона'),
   ('Лимон росте повільно, і реакція на зміни живлення помітна не одразу. Коренева шийка не має бути затоплена.',
    'Лимон растёт медленно, и реакция на изменения питания заметна не сразу. Корневая шейка не должна быть затоплена.')),
 'lime': (['lime_work'], '🍋', ('Лайм', 'Лайм'), ('лайма', 'лайма'),
   ('Лайм теплолюбніший за лимон. Забезпечте багато світла та доступ повітря до коренів.',
    'Лайм теплолюбивее лимона. Обеспечьте много света и доступ воздуха к корням.')),
 'watermelon': (['watermelon'], '🍉', ('Кавун і диня', 'Арбуз и дыня'), ('кавуна та дині', 'арбуза и дыни'),
   ('Баштанним потрібні тепло, багато світла та опора або сітка для важких плодів.',
    'Бахчевым нужны тепло, много света и опора или сетка для тяжёлых плодов.')),
 'banana': (['banana'], '🍌', ('Банан', 'Банан'), ('банана', 'банана'),
   ('Банан споживає багато води та калію і потребує великої місткості, тепла й місця.',
    'Банан потребляет много воды и калия и требует большой ёмкости, тепла и места.')),
}

T = {
 'uk': {'title': 'Розчин для %s на гідропоніці: склад і дозування', 'desc': 'Скільки грамів добрив потрібно на 10 і 100 л розчину для %s: склад у мг/л, EC і pH. Безкоштовний калькулятор.',
        'h1': 'Розчин для %s на гідропоніці', 'fert': 'Добриво', 'g10': 'г на 10 л', 'g100': 'г на 100 л', 'el': 'Елемент', 'target': 'Ціль, мг/л', 'got': 'Вийде, мг/л',
        'ec': 'Розрахунковий EC', 'ph': 'pH', 'open': 'Порахувати на свій об’єм', 'off': 'Відхилення понад 25 %% від цілі: %s.', 'mix': 'Як замішувати',
        'steps': ['Налийте у бак приблизно 3/4 води.', 'Кожне добриво розчиніть окремо і вливайте по черзі, перемішуючи.', 'Не змішуйте концентрати кальцієвої селітри з сульфатами та фосфатами.', 'Долийте воду до потрібного об’єму, виміряйте EC і pH та за потреби скоригуйте pH.'],
        'warn': 'Розрахунок орієнтовний і зроблений для води без кальцію та магнію. Якщо ваша вода жорстка, вкажіть це в калькуляторі. Мікродози зважуйте на точних вагах (0,01 г) або робіть концентрат.',
        'all': 'Усі культури', 'calc': 'Калькулятор', 'idx': 'Розчини для гідропоніки за культурами', 'idxd': 'Склад і дозування поживного розчину для овочів, зелені, ягід і цитрусових.', 'other': 'Українська', 'link': 'Розчини за культурами'},
 'ru': {'title': 'Раствор для %s на гидропонике: состав и дозировка', 'desc': 'Сколько граммов удобрений нужно на 10 и 100 л раствора для %s: состав в мг/л, EC и pH. Бесплатный калькулятор.',
        'h1': 'Раствор для %s на гидропонике', 'fert': 'Удобрение', 'g10': 'г на 10 л', 'g100': 'г на 100 л', 'el': 'Элемент', 'target': 'Цель, мг/л', 'got': 'Получится, мг/л',
        'ec': 'Расчётный EC', 'ph': 'pH', 'open': 'Посчитать на свой объём', 'off': 'Отклонение больше 25 %% от цели: %s.', 'mix': 'Как замешивать',
        'steps': ['Налейте в бак примерно 3/4 воды.', 'Каждое удобрение растворите отдельно и вливайте по очереди, перемешивая.', 'Не смешивайте концентраты кальциевой селитры с сульфатами и фосфатами.', 'Долейте воду до нужного объёма, измерьте EC и pH и при необходимости скорректируйте pH.'],
        'warn': 'Расчёт ориентировочный и сделан для воды без кальция и магния. Если ваша вода жёсткая, укажите это в калькуляторе. Микродозы взвешивайте на точных весах (0,01 г) или делайте концентрат.',
        'all': 'Все культуры', 'calc': 'Калькулятор', 'idx': 'Растворы для гидропоники по культурам', 'idxd': 'Состав и дозировка питательного раствора для овощей, зелени, ягод и цитрусовых.', 'other': 'Русский', 'link': 'Растворы по культурам'},
}

CSS = ('<style>:root{color-scheme:light dark;--bg:#f4f7f5;--card:#fff;--tx:#14231b;--mut:#55665c;--line:#d9e4dd;--ac:#17734a}'
       '@media(prefers-color-scheme:dark){:root{--bg:#0c1611;--card:#13221a;--tx:#e6f0ea;--mut:#9fb3a7;--line:#26392f;--ac:#4cc48a}}'
       '*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.55 system-ui,sans-serif}'
       'main{max-width:760px;margin:auto;padding:16px}a{color:var(--ac)}nav{display:flex;gap:16px;flex-wrap:wrap}h1{font-size:1.6rem;line-height:1.25}'
       'section{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:0 14px 14px;margin:16px 0}'
       'table{width:100%;border-collapse:collapse;margin:8px 0;font-size:.95rem}td,th{border-bottom:1px solid var(--line);padding:6px 4px;text-align:right}'
       'td:first-child,th:first-child{text-align:left}.btn{display:inline-block;background:var(--ac);color:var(--bg);padding:11px 18px;border-radius:9px;text-decoration:none;font-weight:600}'
       '.mut{color:var(--mut);font-size:.9rem}.list{columns:2;padding-left:18px}.list li{margin:6px 0}</style>')


def collect(out):
    """Open the built calculator and apply every profile exactly as a visitor would (auto-fit, 10 L)."""
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=out))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    data = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for lang, prefix in LANGS.items():
            ctx = browser.new_context(service_workers='block')
            ctx.route('**/fonts.g*/**', lambda r: r.abort())
            page = ctx.new_page()
            page.goto('http://127.0.0.1:%d/%s' % (srv.server_port, prefix))
            page.wait_for_function('document.readyState === "complete"')
            for crop in CROPS.values():
                for key in crop[0]:
                    data[lang, key] = page.evaluate('''key => {
                        document.getElementById('tankVolume').value = 10;
                        const sel = document.getElementById('presetProfile');
                        sel.value = key; applyPresetProfile(); autoFitNorms(); calculateAll();
                        const p = presetProfilesData[key], o = [...sel.options].find(o => o.value === key);
                        return { label: o.textContent.trim(), target: p.targetElements, range: p.range || null,
                                 ec: document.getElementById('headerTotalEc').textContent.trim(),
                                 ph: document.getElementById('targetPh').value, ferts: getFertilizersFromTable() };
                    }''', key)
            ctx.close()
        browser.close()
    srv.shutdown()
    return data


def num(x):
    return ('%.3f' % x if x < 0.1 else '%.2f' % x if x < 10 else '%.1f' % x).replace('.', ',')


def profile_html(lang, key, d):
    t, esc = T[lang], html.escape
    label = d['label'].split(':', 1)[-1].strip() if ':' in d['label'] else d['label'].split(' ', 1)[-1]
    used = [f for f in d['ferts'] if f.get('norm', 0) > 0]
    assert used and float(d['ec'].replace(',', '.')) > 0, 'empty recipe for ' + key
    rows = ''.join('<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (esc(f['name']), num(f['norm'] * 10), num(f['norm'] * 100)) for f in used)
    table, off = '', []
    for k, name in ELEMENTS:
        target = d['target'].get(k, 0) * 10                      # mg/100 ml -> mg/L
        got = sum(f['norm'] * (f.get(k) or 0) for f in used) * 10  # g/L * % -> mg/L
        if target:
            table += '<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (name, num(target), num(got))
            if abs(got - target) / target > 0.25:
                off.append(name)
    ph = '%s–%s' % tuple(num(v).rstrip('0').rstrip(',') for v in d['range']['ph']) if d['range'] else d['ph'].replace('.', ',')
    return ('<section><h2>%s</h2><table><tr><th>%s</th><th>%s</th><th>%s</th></tr>%s</table>'
            '<p><b>%s:</b> %s mS/cm · <b>%s:</b> %s</p><table><tr><th>%s</th><th>%s</th><th>%s</th></tr>%s</table>%s'
            '<p><a class="btn" href="{calc}?crop=%s">%s</a></p></section>') % (
        esc(label), t['fert'], t['g10'], t['g100'], rows, t['ec'], esc(d['ec']), t['ph'], ph, t['el'], t['target'], t['got'], table,
        '<p class="mut">%s</p>' % (t['off'] % ', '.join(off)) if off else '', key, t['open'])


def shell(site, lang, path, title, desc, body, version):
    esc = lambda s: html.escape(s, quote=True)
    head = ''
    if site:
        url = lambda l: site.rstrip('/') + '/' + LANGS[l] + path
        head = '<link rel="canonical" href="%s">' % url(lang)
        head += ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (l, url(l)) for l in LANGS)
        head += ('<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">'
                 '<meta property="og:image" content="%s/preview.png">') % (esc(title), esc(desc), url(lang), site.rstrip('/'))
    return ('<!doctype html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><meta name="description" content="%s"><meta name="app-version" content="%s">%s%s</head><body><main>%s</main></body></html>\n') % (
        lang, esc(title), esc(desc), version, head, CSS, body)


def build(out, site, version, write):
    """Writes crops/ and ru/crops/; returns the page paths (without language prefix) for the sitemap."""
    data = collect(out)
    for i, (lang, prefix) in enumerate(LANGS.items()):
        t, other = T[lang], next(l for l in LANGS if l != lang)
        for slug, (profiles, icon, name, gen, note) in CROPS.items():
            up = '../../'                       # crops/<slug>/ -> language root
            nav = '<nav><a href="%s">%s</a><a href="../">%s</a><a href="%s%s%scrops/%s/">%s</a></nav>' % (
                up, t['calc'], t['all'], up, '../' if prefix else '', LANGS[other], slug, T[other]['other'])
            body = '%s<h1>%s %s</h1><p>%s</p>%s<section><h2>%s</h2><ol>%s</ol><p class="mut">%s</p></section>%s' % (
                nav, icon, t['h1'] % gen[i], note[i],
                ''.join(profile_html(lang, k, data[lang, k]) for k in profiles).replace('{calc}', up),
                t['mix'], ''.join('<li>%s</li>' % s for s in t['steps']), t['warn'], nav)
            write(os.path.join(out, prefix + 'crops', slug, 'index.html'),
                  shell(site, lang, 'crops/%s/' % slug, t['title'] % gen[i], t['desc'] % gen[i], body, version))
        items = ''.join('<li><a href="%s/">%s %s</a></li>' % (slug, c[1], c[2][i]) for slug, c in CROPS.items())
        nav = '<nav><a href="../">%s</a><a href="../%s%scrops/">%s</a></nav>' % (t['calc'], '../' if prefix else '', LANGS[other], T[other]['other'])
        write(os.path.join(out, prefix + 'crops', 'index.html'),
              shell(site, lang, 'crops/', t['idx'], t['idxd'], '%s<h1>%s</h1><p>%s</p><ul class="list">%s</ul>' % (nav, t['idx'], t['idxd'], items), version))
    return ['crops/'] + ['crops/%s/' % s for s in CROPS]
