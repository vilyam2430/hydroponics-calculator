#!/usr/bin/env python3
"""Builds the hydroponics calculator.

  python3 tools/build.py                       # dist/ (6 language pages, PWA) + dist-single/index.html
  python3 tools/build.py --site https://my.site/hydro --gsc ABC123

--site  adds canonical, hreflang, og:url, sitemap.xml and the Sitemap line in robots.txt.
        Without it those tags are omitted (a canonical pointing at a wrong domain would hurt SEO).
--gsc   Google Search Console verification code (content of the google-site-verification meta tag).
"""
import argparse, datetime, hashlib, json, os, re, shutil, subprocess, sys
from bs4 import BeautifulSoup, Comment

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
LANGS = ['uk', 'ru', 'en', 'fr', 'de', 'es']
NAMES = {'uk': 'Українська', 'ru': 'Русский', 'en': 'English', 'fr': 'Français', 'de': 'Deutsch', 'es': 'Español'}
OG = {'uk': 'uk_UA', 'ru': 'ru_RU', 'en': 'en_US', 'fr': 'fr_FR', 'de': 'de_DE', 'es': 'es_ES'}
ASSETS = ['style.css', 'i18n.js', 'i18n.extra.js', 'calc.js', 'app.js']


def read(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return f.read()


def typescript_candidates():
    """Find TypeScript, including packages installed globally by npm in CI."""
    candidates = [
        os.environ.get('TS_PATH', ''),
        os.path.join(ROOT, 'node_modules', 'typescript'),
        'typescript',
        os.path.join(os.environ.get('APPDATA', ''), 'npm', 'node_modules', 'typescript'),
        '/home/claude/.npm-global/lib/node_modules/typescript',
    ]
    for entry in os.environ.get('NODE_PATH', '').split(os.pathsep):
        if entry:
            candidates.append(os.path.join(entry, 'typescript'))
    tsc = shutil.which('tsc')
    if tsc:
        candidates.append(os.path.dirname(os.path.dirname(os.path.realpath(tsc))))
    npm = shutil.which('npm')
    if npm:
        try:
            root = subprocess.run([npm, 'root', '-g'], capture_output=True, text=True, timeout=10)
            if root.returncode == 0 and root.stdout.strip():
                candidates.append(os.path.join(root.stdout.strip(), 'typescript'))
        except (OSError, subprocess.SubprocessError):
            pass
    expanded = []
    for candidate in candidates:
        if candidate:
            expanded.append(candidate)
            expanded.append(os.path.join(candidate, 'lib', 'typescript.js'))
    return list(dict.fromkeys(expanded))


TS_CANDIDATES = typescript_candidates()


def transpile(code):
    """Downlevel modern syntax (?? , ?. ...) to ES2017 so older iPhones can run the scripts.
    Requires TypeScript so production output is never silently shipped without downleveling."""
    runner = ("let ts=null;for(const c of JSON.parse(process.env.TS_CANDIDATES_JSON || '[]')){if(!c)continue;try{const candidate=require(c);if(candidate && typeof candidate.transpileModule==='function'){ts=candidate;break}}catch(e){}}"
              "if(!ts){process.exit(3)}"
              "const src=require('fs').readFileSync(0,'utf8');"
              "process.stdout.write(ts.transpileModule(src,{compilerOptions:{target:'ES2017',module:'None',removeComments:false}}).outputText)")
    env = os.environ.copy()
    env['TS_CANDIDATES_JSON'] = json.dumps(TS_CANDIDATES)
    r = subprocess.run(['node', '-e', runner], input=code, capture_output=True, text=True, encoding='utf-8', env=env)
    if r.returncode == 3:
        sys.exit('ERROR: TypeScript not found. Install it with npm install --global typescript, or set TS_PATH. Checked: ' + repr(TS_CANDIDATES))
    if r.returncode != 0:
        sys.exit('transpile failed (exit %s):\n%s' % (r.returncode, r.stderr[-3000:]))
    return r.stdout


def read_js(name):
    return transpile(read(name))


def load_i18n():
    """Evaluate i18n.js + i18n.extra.js in node and dump the dictionaries as JSON."""
    runner = ("const vm=require('vm'),fs=require('fs');const ctx={window:{addEventListener(){},localStorage:{setItem(){},removeItem(){}}}};vm.createContext(ctx);"
              "const src=process.argv.slice(1).map(f=>fs.readFileSync(f,'utf8')).join('\\n');"
              "vm.runInContext(src+';this.__i=i18n',ctx);process.stdout.write(JSON.stringify(ctx.__i));")
    files = [os.path.join(SRC, 'i18n.js'), os.path.join(SRC, 'i18n.extra.js')]
    out = subprocess.run(['node', '-e', runner] + files, capture_output=True, text=True, encoding='utf-8', check=True).stdout
    return json.loads(out)


def page_url(site, lang):
    base = site.rstrip('/') + '/'
    return base if lang == 'uk' else base + lang + '/'


def build_page(src_html, lang, d, args, rel_root):
    soup = BeautifulSoup(src_html, 'html.parser')
    html = soup.find('html')
    html['lang'] = lang

    # -- static translation of everything marked for i18n (crawlers and no-JS readers see it)
    for el in soup.select('[data-i18n]'):
        key = el['data-i18n']
        if key in d:
            el.clear()
            el.append(BeautifulSoup(d[key], 'html.parser'))
    for attr, target in (('data-i18n-title', 'title'), ('data-i18n-placeholder', 'placeholder'), ('data-i18n-aria', 'aria-label')):
        for el in soup.select('[%s]' % attr):
            key = el[attr]
            if key in d:
                el[target] = d[key]

    # -- <head> metadata
    soup.title.string = d['pageTitle']
    def setc(sel, value):
        el = soup.select_one(sel)
        if el is not None:
            el['content'] = value
    setc('#metaDesc', d['metaDesc'])
    setc('#ogDesc', d['metaDesc'])
    setc('meta[property="og:site_name"]', 'Hydroponics Calculator')
    setc('#twDesc', d['metaShort'])
    setc('#ogTitle', d['mainTitle'] + ' (EC & pH)')
    setc('#twTitle', d['mainTitle'] + ' (EC & pH)')
    setc('meta[property="og:locale"]', OG[lang])
    setc('meta[name="content-language"]', lang)
    # Open Graph locale alternatives must cover every other available language.
    for tag in soup.select('meta[property="og:locale:alternate"]'):
        tag.decompose()
    og_locale = soup.select_one('meta[property="og:locale"]')
    if og_locale is not None and args.site:
        for code in LANGS:
            if code != lang:
                tag = soup.new_tag('meta', attrs={'property': 'og:locale:alternate', 'content': OG[code]})
                og_locale.insert_after(tag)
                og_locale = tag
    for c in soup.find_all(string=lambda s: isinstance(s, Comment) and 'YOUR-DOMAIN' in s):
        c.extract()
    # -- share card (needs an absolute URL, so only with --site)
    if args.site and os.path.exists(os.path.join(SRC, 'preview.png')):
        img_url = args.site.rstrip('/') + '/preview.png'
        alt = d['mainTitle'] + ' (EC & pH)'
        anchor = soup.select_one('meta[name="twitter:card"]')
        if anchor is not None:
            anchor['content'] = 'summary_large_image'
            for attrs in ({'property': 'og:image', 'content': img_url},
                          {'property': 'og:image:width', 'content': '1200'},
                          {'property': 'og:image:height', 'content': '630'},
                          {'property': 'og:image:alt', 'content': alt},
                          {'name': 'twitter:image', 'content': img_url},
                          {'name': 'twitter:image:alt', 'content': alt}):
                tag = soup.new_tag('meta', attrs=attrs)
                anchor.insert_after(tag)
                anchor = tag
    gsc_tag = soup.select_one('meta[name="google-site-verification"]')
    if args.gsc:
        if gsc_tag is None:
            gsc_tag = soup.new_tag('meta', attrs={'name': 'google-site-verification', 'content': args.gsc})
            soup.head.append(gsc_tag)
        else:
            gsc_tag['content'] = args.gsc
    elif gsc_tag is not None:
        # Never publish a template token as if it were a real Search Console proof.
        gsc_tag.decompose()
    vp = soup.select_one('meta[name="viewport"]')
    if vp is not None:
        vp.insert_after(soup.new_tag('meta', attrs={'name': 'app-version', 'content': APP['version']}))
        vp.insert_after(soup.new_tag('meta', attrs={'name': 'app-build', 'content': APP['build']}))

    # -- JSON-LD: WebApplication + FAQPage in the page language
    for tag in soup.select('script[type="application/ld+json"]'):
        tag.decompose()
    app = {
        '@context': 'https://schema.org', '@type': 'WebApplication', 'name': d['mainTitle'], 'description': d['metaDesc'],
        'applicationCategory': 'UtilitiesApplication', 'operatingSystem': 'Any (web browser)', 'browserRequirements': 'Requires JavaScript',
        'inLanguage': lang, 'offers': {'@type': 'Offer', 'price': '0'},
        'softwareVersion': APP['version'],
    }
    if args.site:
        app['url'] = page_url(args.site, lang)
    faq = {
        '@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lang,
        'mainEntity': [{'@type': 'Question', 'name': d['faqQ%d' % i],
                        'acceptedAnswer': {'@type': 'Answer', 'text': d['faqA%d' % i]}} for i in range(1, 7)],
    }
    for obj in (app, faq):
        tag = soup.new_tag('script', type='application/ld+json')
        tag.string = json.dumps(obj, ensure_ascii=False)
        soup.head.append(tag)

    # -- language-dependent text that JS would otherwise fill in
    cur = soup.select_one('#currentLangName')
    if cur:
        cur.string = NAMES[lang]

    out = str(soup)

    # -- placeholders
    hreflang = ''
    if args.site:
        links = ['<link rel="canonical" href="%s">' % page_url(args.site, lang),
                 '<meta property="og:url" content="%s">' % page_url(args.site, lang)]
        links += ['<link rel="alternate" hreflang="%s" href="%s">' % (l, page_url(args.site, l)) for l in LANGS]
        links.append('<link rel="alternate" hreflang="x-default" href="%s">' % page_url(args.site, 'en'))
        hreflang = '\n    '.join(links)
    boot = '<script>window.__LANG__=%s;window.__ROOT__=%s;</script>' % (json.dumps(lang), json.dumps(rel_root))
    nav = ' '.join('<a href="%s%s" hreflang="%s"%s>%s</a>' % (
        rel_root, '' if l == 'uk' else l + '/', l, ' aria-current="page"' if l == lang else '', NAMES[l]) for l in LANGS)
    out = (out.replace('{{ROOT}}', rel_root).replace('{{HREFLANG}}', hreflang)
              .replace('{{LANG_BOOT}}', boot).replace('{{LANG_LINKS}}', nav)
              .replace('{{APP_BUILD}}', APP['build'])
              .replace('{{APP_VERSION}}', ('%s · %s' % (APP['version'], APP['date'])) if APP['date'] else APP['version']))
    return out


def write(path, text, binary=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb' if binary else 'w', **({} if binary else {'encoding': 'utf-8'})) as f:
        f.write(text)


def make_icons(out_dir):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
           '<stop offset="0" stop-color="#1f8a58"/><stop offset="1" stop-color="#0a2017"/></linearGradient></defs>'
           '%s<path d="M32 9c8 9.5 13 15.6 13 23a13 13 0 0 1-26 0c0-7.4 5-13.5 13-23z" fill="#fff" transform="%s"/>'
           '<path d="M32 47V30m0 7 6-6m-6 2-5-5" fill="none" stroke="#1f8a58" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="%s"/></svg>')
    rounded = svg % ('<rect width="64" height="64" rx="14" fill="url(#g)"/>', '', '')
    maskable = svg % ('<rect width="64" height="64" fill="url(#g)"/>', 'translate(6.4 6.4) scale(.8)', 'translate(6.4 6.4) scale(.8)')
    from playwright.sync_api import sync_playwright
    jobs = [('icon-192.png', 192, rounded), ('icon-512.png', 512, rounded), ('icon-maskable-512.png', 512, maskable), ('apple-touch-icon.png', 180, maskable)]
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, size, markup in jobs:
            pg = b.new_page(viewport={'width': size, 'height': size})
            pg.set_content('<body style="margin:0;background:transparent">%s</body>' % markup.replace('<svg ', '<svg width="%d" height="%d" style="display:block" ' % (size, size), 1))
            pg.screenshot(path=os.path.join(out_dir, name), omit_background=True)
            pg.close()
        b.close()



# ---------------------------------------------------------------- app version (src/VERSION + src/CHANGELOG.md)
VERSION_FILE = os.path.join(SRC, 'VERSION')
CHANGELOG_FILE = os.path.join(SRC, 'CHANGELOG.md')
APP = {'version': '0.0.0', 'date': '', 'build': ''}

# Service worker: the app always opens with the version the user has APPROVED (shown in the update notice),
# so a page refresh, closing and reopening the app, or a background update never switches versions by itself.
SW_TEMPLATE = r"""/* Generated by tools/build.py - app version __VERSION__ */
const VERSION = '__VERSION__';
const BUILD = '__BUILD__';
const CACHE = '__CACHE__';
const META = 'hydro-meta';
const ASSETS = __ASSETS__.map(p => new URL(p, self.location).href);

async function getApproved() {
  try {
    const r = await (await caches.open(META)).match('approved');
    return r ? await r.text() : null;
  } catch (e) {
    return null;
  }
}

async function setApproved(name) {
  await (await caches.open(META)).put('approved', new Response(name));
}

async function setPending(name) {
  await (await caches.open(META)).put('pending', new Response(name));
}

async function getPending() {
  try {
    const r = await (await caches.open(META)).match('pending');
    return r ? await r.text() : null;
  } catch (e) {
    return null;
  }
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })));
  const approved = await getApproved();
  if (!approved || !(await caches.has(approved))) {
    await setApproved(CACHE);
  }
  // Activate the new worker immediately, but keep the previously
  // approved cache until the user explicitly approves this version.
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Switch the approved cache only when this worker was explicitly approved.
  const pending = await getPending();
  if (pending === CACHE) {
    await setApproved(CACHE);
    await (await caches.open(META)).delete('pending');
  }

  const approved = await getApproved();
  const keep = new Set([CACHE, META, approved]);
  for (const k of await caches.keys()) {
    if (k.startsWith('hydro-') && !keep.has(k)) {
      await caches.delete(k);
    }
  }

  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const requestPath = new URL(r.url).pathname;
  if (requestPath.endsWith('/version.json')) return;
  // Prefer the current deployment while online, but fall back to the approved
  // offline cache when navigation or a core asset cannot reach the network.
  if (r.mode === 'navigate' || requestPath.endsWith('/style.css') || requestPath.endsWith('/app.js')) {
    e.respondWith((async () => {
      try {
        return await fetch(new Request(r, { cache: 'no-store' }));
      } catch (error) {
        const approved = await getApproved();
        if (approved && await caches.has(approved)) {
          const cache = await caches.open(approved);
          const hit = await cache.match(r, { ignoreSearch: true });
          if (hit) return hit;
          if (r.mode === 'navigate') {
            const rootIndex = await cache.match(new URL('./index.html', self.location).href);
            if (rootIndex) return rootIndex;
            const rootPage = await cache.match(new URL('./', self.location).href);
            if (rootPage) return rootPage;
          }
        }
        throw error;
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const approved = await getApproved();
    if (approved && await caches.has(approved)) {
      const cache = await caches.open(approved);
      // Respect query-string cache-busters (for example style.css?v=...).
      // Ignoring the search string can return a stale stylesheet after a normal refresh.
      const hit = await cache.match(r);
      if (hit) return hit;
    }
    return fetch(r);
  })());
});

self.addEventListener('message', e => {
  const d = e.data || {};
  const port = e.ports && e.ports[0];

  if (d.type === 'GET_VERSION') {
    e.waitUntil((async () => {
      const approved = await getApproved();
      if (port) {
        port.postMessage({
          ok: true,
          version: VERSION,
          build: BUILD,
          approved: approved === CACHE
        });
      }
    })());
    return;
  }

  if (d.type !== 'APPROVE_LATEST') return;

  e.waitUntil((async () => {
    try {
      // This message is the user's explicit approval of this worker.
      await setApproved(CACHE);
      await (await caches.open(META)).delete('pending');

      const keep = new Set([CACHE, META]);
      for (const k of await caches.keys()) {
        if (k.startsWith('hydro-') && !keep.has(k)) {
          await caches.delete(k);
        }
      }

      await self.skipWaiting();

      if (port) {
        port.postMessage({
          ok: true, version: VERSION, build: BUILD, cache: CACHE, approved: true
        });
      }
    } catch (error) {
      if (port) {
        port.postMessage({ ok: false, version: VERSION });
      }
    }
  })());
});
"""


def read_version():
    parts = open(VERSION_FILE, encoding='utf-8').read().split()
    return parts[0], (parts[1] if len(parts) > 1 else '')

def bump_version(kind, notes):
    """patch: 1.2.3 -> 1.2.4, minor: -> 1.3.0, major: -> 2.0.0. Writes src/VERSION and prepends src/CHANGELOG.md."""
    ver, _ = read_version()
    major, minor, patch = (int(x) for x in ver.split('.'))
    if kind == 'major': major, minor, patch = major + 1, 0, 0
    elif kind == 'minor': minor, patch = minor + 1, 0
    else: patch += 1
    new = '%d.%d.%d' % (major, minor, patch)
    today = datetime.date.today().isoformat()
    open(VERSION_FILE, 'w', encoding='utf-8').write('%s %s\n' % (new, today))
    text = open(CHANGELOG_FILE, encoding='utf-8').read()
    entry = '## %s - %s\n%s\n\n' % (new, today, '\n'.join('- ' + n for n in (notes or ['Обновление.'])))
    i = text.index('\n## ')
    open(CHANGELOG_FILE, 'w', encoding='utf-8').write(text[:i + 1] + entry + text[i + 1:])
    return new, today

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default='')
    ap.add_argument('--gsc', default='')
    ap.add_argument('--out', default=os.path.join(ROOT, 'dist'))
    ap.add_argument('--single', default=os.path.join(ROOT, 'dist-single'))
    ap.add_argument('--no-icons', action='store_true')
    ap.add_argument('--bump', choices=['patch', 'minor', 'major'], help='raise the app version and add a CHANGELOG entry')
    ap.add_argument('--note', action='append', help='what changed (repeat for several lines); used with --bump')
    args = ap.parse_args()
    if args.note and not args.bump:
        sys.exit('--note needs --bump')
    if args.bump:
        v, dt = bump_version(args.bump, args.note)
    else:
        v, dt = read_version()
    APP['version'], APP['date'] = v, dt
    if args.site and not re.match(r'^https?://', args.site):
        sys.exit('--site must start with http:// or https://')

    i18n = load_i18n()
    src_html = read('index.src.html')
    ver = hashlib.sha1((''.join(read(a) for a in ASSETS + ['index.src.html']) + read('VERSION') + SW_TEMPLATE).encode()).hexdigest()[:10]
    APP['build'] = ver

    shutil.rmtree(args.out, ignore_errors=True)
    os.makedirs(args.out, exist_ok=True)
    for a in ASSETS:
        if a.endswith('.js'):
            write(os.path.join(args.out, a), read_js(a))
        else:
            shutil.copy(os.path.join(SRC, a), os.path.join(args.out, a))
    if os.path.exists(os.path.join(SRC, 'preview.png')):
        shutil.copy(os.path.join(SRC, 'preview.png'), os.path.join(args.out, 'preview.png'))
    if os.path.exists(os.path.join(SRC, 'BingSiteAuth.xml')):
        shutil.copy(os.path.join(SRC, 'BingSiteAuth.xml'), os.path.join(args.out, 'BingSiteAuth.xml'))
    for lang in LANGS:
        rel = './' if lang == 'uk' else '../'
        write(os.path.join(args.out, '' if lang == 'uk' else lang, 'index.html'), build_page(src_html, lang, i18n[lang], args, rel))

    # PWA
    icons_dir = os.path.join(args.out, 'icons')
    os.makedirs(icons_dir, exist_ok=True)
    if not args.no_icons:
        make_icons(icons_dir)
    manifest = {
        'name': i18n['uk']['mainTitle'] + ' (EC & pH)', 'short_name': 'Hydro EC/pH', 'description': i18n['uk']['metaDesc'],
        'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#0a2017', 'theme_color': '#0a2017', 'lang': 'uk',
        'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
                  {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                  {'src': 'icons/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
    }
    write(os.path.join(args.out, 'manifest.webmanifest'), json.dumps(manifest, ensure_ascii=False, indent=2))
    precache = ['./', './index.html'] + ['%s/' % l for l in LANGS if l != 'uk'] + ASSETS + ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png']
    sw = SW_TEMPLATE.replace('__VERSION__', APP['version']).replace('__BUILD__', ver) \
                    .replace('__CACHE__', 'hydro-v%s-%s' % (APP['version'], ver)) \
                    .replace('__ASSETS__', json.dumps(precache))
    write(os.path.join(args.out, 'sw.js'), sw)
    write(os.path.join(args.out, 'version.json'), json.dumps({'version': APP['version'], 'build': ver, 'date': APP['date']}))

    # robots + sitemap
    robots = 'User-agent: *\nAllow: /\n'
    if args.site:
        base = args.site.rstrip('/') + '/'
        robots += 'Sitemap: %ssitemap.xml\n' % base
        urls = []
        for l in LANGS:
            alts = ''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (x, page_url(args.site, x)) for x in LANGS)
            alts += '<xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % page_url(args.site, 'en')
            urls.append('  <url><loc>%s</loc>%s</url>' % (page_url(args.site, l), alts))
        write(os.path.join(args.out, 'sitemap.xml'),
              '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(urls) + '\n</urlset>\n')
    write(os.path.join(args.out, 'robots.txt'), robots)

    # single self-contained file (Ukrainian, everything inlined, works from file://)
    page = build_page(src_html, 'uk', i18n['uk'], argparse.Namespace(site='', gsc=args.gsc), '')
    page = page.replace('<script>window.__LANG__="uk";window.__ROOT__="./";</script>', '')
    page, n_css = re.subn(r'<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="(?:\{\{ROOT\}\})?style\.css(?:\?[^"]*)?")[^>]*>', lambda m: '<style>\n' + read('style.css') + '</style>', page)
    assert n_css == 1, 'style.css link not found for inlining'
    page = re.sub(r'<link\b(?=[^>]*\brel="(?:manifest|apple-touch-icon)")[^>]*>|<link\b(?=[^>]*\brel="icon")(?=[^>]*type="image/png")[^>]*>', '', page)
    scripts = ''.join(read_js(a) + '\n' for a in ['i18n.js', 'i18n.extra.js', 'calc.js', 'app.js'])
    page, n_js = re.subn(r'<script src="(?:\{\{ROOT\}\})?i18n\.js(?:\?[^"]*)?"></script>\s*<script src="(?:\{\{ROOT\}\})?i18n\.extra\.js(?:\?[^"]*)?"></script>\s*<script src="(?:\{\{ROOT\}\})?calc\.js(?:\?[^"]*)?"></script>\s*<script src="(?:\{\{ROOT\}\})?app\.js(?:\?[^"]*)?"></script>',
                         lambda m: '<script>\n' + scripts.replace('</script>', '<\\/script>') + '</script>', page)
    assert n_js == 1, 'script tags not found for inlining'
    # one file has no sub-pages, so the footer links switch the language in place
    switch = ' '.join('<a href="#" onclick="selectLang(\'%s\');return false" hreflang="%s">%s</a>' % (l, l, NAMES[l]) for l in LANGS)
    page, n_nav = re.subn(r'<nav\b[^>]*\blang-links\b[^>]*>.*?</nav>', lambda m: '<nav class="lang-links" aria-label="Languages">' + switch + '</nav>', page, flags=re.S)
    assert n_nav == 1, 'lang-links nav not found'
    page = re.sub(r'\s*<link\b(?=[^>]*\brel="alternate")[^>]*>|\s*<link\b(?=[^>]*\brel="canonical")[^>]*>', '', page)
    write(os.path.join(args.single, 'index.html'), page)
    print('built', args.out, 'and', args.single, '(app version %s, build %s)' % (APP['version'], ver))


if __name__ == '__main__':
    main()
