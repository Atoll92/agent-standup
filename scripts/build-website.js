// Builds the website of Agent Standup into website/dist/ (ignored by git; the host runs this at each deployment, see vercel.json).
//   npm run website        then open website/dist/index.html, or serve the folder
// It is a site of its own, beside the landing page in docs/ (GitHub Pages), which this script never touches.
// Sources: website/src/home.html, shop.html, shop-grove.html and style.css, website/locales/ (the languages other than English and French), website/static/ (fonts, recorded media), the logo files of the app, and PRIVACY.md and TRADEMARKS.md for two plain pages.
// website/site.json: "url" is the address the site answers on (for the canonical link and the link preview); "waitlist" is the address of a form
// that takes an email, and the "For teams" section stays out of the page while it is empty.
// "stars": the GitHub star count shown when GitHub cannot be asked (a build outside the host, or GitHub not answering).
const fs = require('fs'), path = require('path');
const { LANGS, COPY, decode, load } = require('./site-locales.js');
const supporters = require('./supporters.js');
const root = path.join(__dirname, '..'), src = path.join(root, 'website'), dist = path.join(src, 'dist');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8'), write = (rel, s) => { fs.mkdirSync(path.dirname(path.join(dist, rel)), { recursive: true }); fs.writeFileSync(path.join(dist, rel), s); };
const copy = (from, rel) => { fs.mkdirSync(path.dirname(path.join(dist, rel)), { recursive: true }); fs.copyFileSync(path.join(root, from), path.join(dist, rel)); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const version = JSON.parse(read('package.json')).version, conf = JSON.parse(read('website/site.json'));
const site = String(conf.url || '').replace(/\/?$/, '/'), waitlist = /^https:\/\//.test(conf.waitlist || '') ? conf.waitlist : '';
// "halloweenVideo": the YouTube id of the Halloween pack's video. While it is empty, the hero and the shop show its picture as a link to the shop instead of a video
const hwVideo = /^[\w-]{6,20}$/.test(conf.halloweenVideo || '') ? conf.halloweenVideo : '';
const hwPin = (html) => (hwVideo ? html.replace(/<!--HWSHOP-->[\s\S]*?<!--\/HWSHOP-->\n?/g, '').replace(/<!--\/?HWVIDEO-->/g, '').replace(/__HALLOWEEN_YT__/g, hwVideo) : html.replace(/<!--HWVIDEO-->[\s\S]*?<!--\/HWVIDEO-->\n?/g, '').replace(/<!--\/?HWSHOP-->/g, ''));
if (!/^https:\/\/[^/]+\/$/.test(site)) throw new Error('website/site.json: "url" must be the https address of the site');
// When each page's source last changed, from git: the dateModified of a guide, its "Updated" line and the sitemap's lastmod. The host may build from a shallow clone,
// where every file would look changed in its last few commits: the history is then fetched without the files' contents, and if that fails no date is given at all.
const gitDates = (() => {
  const git = (...a) => require('child_process').execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 90e3 }).trim();
  const none = (why) => { console.log('no page dates: ' + String(why).split('\n').filter(Boolean).slice(0, 3).join(' / ')); return null; };
  try {
    if (git('rev-parse', '--is-shallow-repository') === 'true') { const url = git('remote').split('\n').includes('origin') ? 'origin' : 'https://github.com/Atoll92/agent-standup.git'; git('fetch', '--quiet', '--unshallow', '--filter=blob:none', url, 'HEAD'); }
    if (git('rev-parse', '--is-shallow-repository') !== 'false') return none('the clone is still shallow');
    const last = {}, first = {}; let d = '';
    for (const l of git('log', '--format=@%cs', '--name-only', '--', 'website', 'PRIVACY.md', 'TERMS.md', 'TRADEMARKS.md').split('\n')) { if (l[0] === '@') d = l.slice(1); else if (l) { if (!last[l]) last[l] = d; first[l] = d; } }
    return { last, first };
  } catch (e) { return none(e.stderr || e.message); }
})();
const changed = (...files) => (gitDates ? files.map((f) => gitDates.last[f]).filter(Boolean).sort().pop() || '' : ''), created = (f) => (gitDates && gitDates.first[f]) || '';
// Visits are counted by the host (Vercel Web Analytics, switched on in the project's settings; no cookie, see PRIVACY.md). This is the tag Vercel gives for a plain HTML site,
// which is all its npm package adds. Only on the site's own address, so not on a preview or a copy opened from a folder, and not for a browser that sends Do Not Track.
// The buttons and links people click, counted by name with Vercel custom events (Pro plan): which way of installing, which download, from which part of the page.
// It runs only where the visit itself is counted (this host, no Do Not Track), and sends the name of the button, the part of the page and a short detail, nothing else.
function trackClicks() {
  const what = (el) => {
    if (el.matches('button[data-copy]')) return ['Copy command', el.getAttribute('data-copy').split(' ').slice(0, 2).join(' ')];
    const u = new URL(el.getAttribute('href') || '', location.href);
    if (u.origin === location.origin) {
      if (u.pathname === location.pathname && u.hash) return ['Jump', u.hash];
      const p = u.pathname.replace(/^\/[a-z]{2}(-[a-z]{2,4})?\//i, '/');
      return /^\/shop\//.test(p) ? ['Shop', u.searchParams.get('ref') || ''] : /^\/(claude-code-subagents|codex-sessions|mistral-vibe-sessions|antigravity-cli-sessions|cursor-agent-sessions|claude-code-session-files|claude-code-notifications|codex-notifications|claude-code-multiple-sessions|claude-code-monitoring-tools|claude-duet-claude-code)\//.test(p) ? ['Guide', p.split('/')[1]] : null;
    }
    if (/marketplace\.visualstudio\.com$/.test(u.hostname)) return ['Install VS Code', ''];
    if (/open-vsx\.org$/.test(u.hostname)) return ['Install Open VSX', ''];
    if (/github\.com$/.test(u.hostname)) {
      const f = /\/releases\/(?:latest\/)?download\/(?:[^/]+\/)?([^/]+)$/.exec(u.pathname);
      if (f) return ['Download', /mac-apple/.test(f[1]) ? 'Mac Apple silicon' : /mac-intel/.test(f[1]) ? 'Mac Intel' : /windows/.test(f[1]) ? 'Windows' : /linux/.test(f[1]) ? 'Linux' : /\.vsix$/.test(f[1]) ? 'vsix' : f[1].slice(0, 40)];
      return ['GitHub', /\/releases/.test(u.pathname) ? 'releases' : /\/issues/.test(u.pathname) ? 'issues' : /CHANGELOG/.test(u.pathname) ? 'changelog' : 'repo'];
    }
    if (/buymeacoffee\.com$/.test(u.hostname)) return ['Coffee', ''];
    if (/(youtube\.com|youtu\.be)$/.test(u.hostname)) return ['YouTube', u.pathname.startsWith('/watch') ? 'video' : 'channel'];
    if (/instagram\.com$/.test(u.hostname)) return ['Artist', ''];
    return null;
  };
  document.addEventListener('click', (e) => {
    try {
      const el = e.target.closest && e.target.closest('a[href], button[data-copy]'), w = el && what(el); if (!w) return;
      const where = el.closest('.watched') ? 'after video' : el.closest('.hero') ? 'hero' : el.closest('header') ? 'nav' : el.closest('footer') ? 'footer' : (el.closest('section[id]') || {}).id || 'page', data = { where };
      if (w[1]) data.what = w[1]; window.va('event', { name: w[0], data });
    } catch (err) {}
  }, true);
}
const analytics = `<script>if (location.hostname === ${JSON.stringify(new URL(site).hostname)} && navigator.doNotTrack !== '1') { window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); }; const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s); (${trackClicks.toString()})(); }</script>`;

// on the host, the people who bought a coffee are fetched again first (scripts/supporters.js), so a deployment shows the latest ones; here, the ones committed in website/supporters/
if (process.env.VERCEL) require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'supporters.js')], { stdio: 'inherit' });
const backers = supporters.read(), people = backers.length, coffees = backers.reduce((n, p) => n + p.coffees, 0);
// the GitHub stars shown in the "They talk about it" section: asked of GitHub at build time on the host (never by the visitor's browser), else "stars" in website/site.json
let stars = Number(conf.stars) || 0;
if (process.env.VERCEL) try { const n = Number(require('child_process').execFileSync(process.execPath, ['-e', "fetch('https://api.github.com/repos/Atoll92/agent-standup', { headers: { 'user-agent': 'agent-standup-site' }, signal: AbortSignal.timeout(8000) }).then((r) => r.json()).then((j) => process.stdout.write(String(j.stargazers_count || 0))).catch(() => {})"], { timeout: 15000 }).toString()); if (n > stars) stars = n; } catch {}

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(src, 'static'), dist, { recursive: true });
if (fs.existsSync(path.join(src, 'supporters'))) fs.cpSync(path.join(src, 'supporters'), path.join(dist, 'supporters'), { recursive: true, filter: (f) => !f.endsWith('.json') });
copy('website/src/style.css', 'style.css');
copy('media/icon.png', 'brand/icon.png'); copy('public/favicon.svg', 'brand/favicon.svg'); copy('brand/team-strip.svg', 'brand/team-strip.svg'); copy('docs/media/social.jpg', 'brand/social.jpg');

let home = hwPin(read('website/src/home.html'));
home = waitlist ? home.replace(/<!--\/?WAITLIST-->\n?/g, '').replace(/__WAITLIST__/g, () => esc(waitlist)) : home.replace(/<!--WAITLIST-->[\s\S]*?<!--\/WAITLIST-->\n?/, '');
home = supporters.fill(home, backers).replace(/__VERSION__/g, version).replace(/__SITE__/g, site).replace('<!--ANALYTICS-->', () => analytics);
// ---- one page per language, written here and not by the browser, so that each has its own address for search engines: / and /shop/ in English, /fr/ and /fr/shop/, /de/…
// English and French come from the page (data-en / data-fr), the others from website/locales/<code>.json (see scripts/site-locales.js); a missing text stays in English.
const locales = load('website');
const pick = "(ls) => { for (const l of ls) { const s = String(l).toLowerCase(), b = s.split('-')[0]; if (b === 'zh') return /hant|tw|hk|mo/.test(s) ? 'zh-TW' : 'zh-CN'; if (b === 'pt') return 'pt-BR'; if (['en', 'fr', 'es', 'de', 'da', 'ja', 'ko', 'pl', 'vi'].includes(b)) return b; } return 'en'; }";
// The price in the visitor's own money, beside the 2 € of a shop page (<!--LOCALPRICE-->). Stripe charges euros and the card's bank converts, so it is only "about".
// Rounded from the rates of 30 November 2026 (open.er-api.com), updated by hand. French and German readers pay in euros: nothing shown.
const LOCAL_PRICE = { en: '≈ US$2.20', es: '≈ US$2.20', 'zh-TW': '≈ NT$72', 'zh-CN': '≈ ¥15', da: '≈ 15 kr.', 'pt-BR': '≈ R$ 12', ja: '≈ 350円', ko: '≈ 2,900원', pl: '≈ 9 zł', vi: '≈ 56.000 ₫' };
// <!--LD--> in a page: what search engines and AI assistants read about it, in the page's own language. The app (SoftwareApplication) with the page's description,
// and its questions (FAQPage), taken from the cards of the "questions" section as the page shows them, so a question added there is in it too.
// Who makes the app and the site, and the app itself, named once with an @id so every page's data points at the same two things.
const ORG = { '@type': 'Organization', '@id': site + '#publisher', name: 'Double Geste', url: site, logo: site + 'brand/icon.png' }, APP_ID = site + '#app';
const ld = (graph) => '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') + '</script>';
function structured(html, lang) {
  const text = (s) => decode(s.replace(/<a\b[\s\S]*?<\/a>/g, '').replace(/<[^>]+>/g, ' ')).replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const about = decode((/<meta name="description" content="([^"]*)"/.exec(html) || [])[1] || ''), part = (/<section id="questions">([\s\S]*?)<\/section>/.exec(html) || [])[1] || '';
  const faq = [...part.matchAll(/<div class="card"><h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/div>/g)].map((m) => ({ '@type': 'Question', name: text(m[1]), acceptedAnswer: { '@type': 'Answer', text: text(m[2]) } }));
  const app = { '@type': 'SoftwareApplication', '@id': APP_ID, name: 'Agent Standup', description: about, author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] }, url: site, image: site + 'brand/icon.png', applicationCategory: 'DeveloperApplication', operatingSystem: 'macOS, Windows, Linux', softwareVersion: version, license: 'https://opensource.org/licenses/MIT', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, downloadUrl: 'https://marketplace.visualstudio.com/items?itemName=DoubleGeste.agent-standup', sameAs: ['https://github.com/Atoll92/agent-standup', 'https://marketplace.visualstudio.com/items?itemName=DoubleGeste.agent-standup', 'https://open-vsx.org/extension/DoubleGeste/agent-standup', 'https://www.npmjs.com/package/@double_geste/agent-standup'] };
  const website = { '@type': 'WebSite', '@id': site + '#website', name: 'Agent Standup', url: site, inLanguage: lang, publisher: { '@id': ORG['@id'] } };
  return ld([ORG, website, app].concat(faq.length ? [{ '@type': 'FAQPage', inLanguage: lang, mainEntity: faq }] : []));
}
// A shop page: the pack it sells (Product), at its price. "From 2 €, pay more if you like": the offer is the 2 €.
function product(html, lang, url) {
  const g = (r) => decode((r.exec(html) || [])[1] || '');
  return ld([ORG, { '@type': 'Product', '@id': url + '#product', name: g(/<meta property="og:title" content="([^"]*)"/).replace(/\s*·\s*Agent Standup$/, ''), description: g(/<meta name="description" content="([^"]*)"/), image: g(/<meta property="og:image" content="([^"]*)"/), brand: { '@type': 'Brand', name: 'Agent Standup' }, url,
    offers: { '@type': 'Offer', price: '2.00', priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url, seller: { '@id': ORG['@id'] } } }]);
}
const lastmod = {};   // sitemap path → the date its sources last changed
// slug: '' for the home page, whose links are relative, or 'shop/' for the shop, whose links all start with /
function languages(source, slug, file) {   // file: the template, for the sitemap's date (with the language's own texts)
for (const [code, name, label, htmlLang, dir] of LANGS) {
  const cat = locales[code] || {}, up = dir ? '../' : '', at = (d) => (slug ? '/' + d + slug : (up + d) || './'), t = (en, fr) => (code === 'en' ? en : code === 'fr' && fr != null ? fr : cat[en] || en);
  const menu = `<details class="langs"><summary aria-label="${esc(t('Language', 'Langue'))}">${label}</summary><div>${LANGS.map(([c, n, , hl, d]) => `<a href="${at(d)}" hreflang="${c}" lang="${hl}" data-lang="${c}"${c === code ? ' aria-current="true"' : ''}>${n}</a>`).join('')}</div></details>`;
  const alternates = LANGS.map(([c, , , , d]) => `<link rel="alternate" hreflang="${c}" href="${site}${d}${slug}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${site}${slug}">`;
  // on the English pages only: a visitor who chose another language before, or whose browser asks for one the site has, goes to that page
  const redirect = code !== 'en' ? '' : `<script>try { const to = ${JSON.stringify(Object.fromEntries(LANGS.slice(1).map((l) => [l[0], slug ? '/' + l[4] + slug : l[4]])))}, want = localStorage.getItem('as.site.lang') || (${pick})(navigator.languages || [navigator.language || '']); if (to[want]) location.replace(to[want] + location.search + location.hash); } catch {}</script>`;
  const html = source
    .replace(/<([a-z0-9]+)((?:\s[^<>]*?)?)\sdata-en="([^"]*)"\sdata-fr="([^"]*)"([^<>]*)>[\s\S]*?<\/\1>/g, (m, tag, a, en, fr, b) => `<${tag}${a}${b}>${t(decode(en), decode(fr))}</${tag}>`)
    .replace(/\ssrc="[^"]*"\sdata-en-src="([^"]*)"\sdata-fr-src="([^"]*)"/g, (m, en, fr) => ` src="${code === 'fr' ? fr : en}"`)
    .replace(/\shref="[^"]*"\sdata-en-href="([^"]*)"\sdata-fr-href="([^"]*)"/g, (m, en, fr) => ` href="${code === 'fr' ? fr : en}"`)   // a link with a French page of its own (IT-Connect's article)
    .replace(/\{\{([^{}]+)\}\}/g, (m, en) => esc(t(en)))
    .replace(/\b(href|src|poster)=(["'])(?!https?:|#|\/|mailto:|data:|__PAGE__|\.\/["']|shop\/|privacy\/|name-and-logo\/|(?:claude-code-subagents|codex-sessions|mistral-vibe-sessions|antigravity-cli-sessions|cursor-agent-sessions|claude-code-session-files|claude-code-notifications|codex-notifications|claude-code-multiple-sessions|claude-code-monitoring-tools|claude-duet-claude-code)\/)/g, (m, attr, q) => (slug ? m : `${attr}=${q}${up}`))   // a language page is one folder down; its shop is beside it (/fr/shop/)
    .replace('<html lang="en">', `<html lang="${htmlLang}">`).replace(/__PAGE__/g, site + dir + slug).replace(/__HOME__/g, '/' + dir)
    .replace('<!--LOCALPRICE-->', LOCAL_PRICE[code] ? `<span class="local">${LOCAL_PRICE[code]}</span>` : '').replace('<!--HREFLANG-->', alternates).replace('<!--REDIRECT-->\n', redirect ? redirect + '\n' : '').replace('<!--LANGS-->', menu)
    .replace('__COPY__', () => JSON.stringify(COPY.map(([en, fr]) => t(en, fr))))
    .replace(/\{people\}/g, people).replace(/\{coffees\}/g, coffees).replace(/\{stars\}/g, stars);
  lastmod[dir + slug] = changed(file, `website/locales/${code}.json`);
  write(dir + slug + 'index.html', html.replace('<!--LD-->', () => structured(html, htmlLang)).replace('</head>', () => (slug.startsWith('shop/') ? product(html, htmlLang, site + dir + slug) + '\n' : '') + '</head>'));
}
}
languages(home, '', 'website/src/home.html');
languages(hwPin(read('website/src/shop.html')), 'shop/', 'website/src/shop.html');   // the shop shows the Halloween video once it is online
languages(read('website/src/shop-grove.html'), 'shop/grove/', 'website/src/shop-grove.html');   // the Grove pack: a shop page of its own, /shop/grove/, /fr/shop/grove/…

// ---- the plain pages. Just enough Markdown for what those files use: titles, paragraphs, lists, tables, bold, code, fenced code blocks, links.
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>').replace(/(^|[\s(（：])(https?:\/\/[^\s<)\u0080-\uffff]+[^\s<).,\u0080-\uffff])/g, '$1<a href="$2" rel="noopener">$2</a>');
function markdown(md) {
  const out = [], lines = md.split('\n'), cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim())); let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (/^```/.test(l)) { const code = []; i++; while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]); i++; out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>'); continue; }   // a fenced block, shown as written
    const im = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(l.trim()); if (im) { out.push(`<p><img src="${esc(im[2])}" alt="${esc(im[1])}" loading="lazy"></p>`); i++; continue; }   /* a picture on a line of its own */
    const h = /^(#{1,3}) (.+)$/.exec(l); if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^- /.test(l)) { const li = []; while (i < lines.length && /^- /.test(lines[i])) li.push('<li>' + inline(lines[i++].slice(2)) + '</li>'); out.push('<ul>' + li.join('') + '</ul>'); continue; }
    if (/^\|/.test(l) && /^\|[\s:|-]+\|$/.test((lines[i + 1] || '').trim())) { const head = cells(l), rows = []; i += 2; while (i < lines.length && /^\|/.test(lines[i])) rows.push(cells(lines[i++])); out.push('<div class="tbl"><table><thead><tr>' + head.map((c) => `<th>${c}</th>`).join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>'); continue; }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(#{1,3} |- |\||```|!\[)/.test(lines[i])) p.push(lines[i++]); out.push('<p>' + inline(p.join(' ')) + '</p>');
  }
  return out.join('\n');
}
// The guides, each translated into every language of the site (the build fails otherwise): a language's home page and its guides link to that language's version.
const GUIDES = ['claude-code-subagents', 'codex-sessions', 'mistral-vibe-sessions', 'antigravity-cli-sessions', 'cursor-agent-sessions', 'claude-code-session-files', 'claude-code-notifications', 'codex-notifications', 'claude-code-multiple-sessions', 'claude-code-monitoring-tools', 'claude-duet-claude-code'];
// The other pages (privacy, terms, name and logo) have its translations in website/pages/<slug>.<code>.md, as their sources are files of the repository's root.
// A guide can have translations beside it: website/guides/<slug>.<code>.md (code as in LANGS), its first line "# title", its second "description: …".
// Each is a page of its own at /<language folder>/<slug>/, with the hreflang links and a language menu between the versions, and is in the sitemap.
const pages = [], translated = [];
// The line under a guide's title: when it last changed, in its own language.
const UPDATED = { en: (d) => `Updated ${d}`, fr: (d) => `Mis à jour le ${d}`, 'zh-TW': (d) => `更新於 ${d}`, 'zh-CN': (d) => `更新于 ${d}`, es: (d) => `Actualizado el ${d}`, de: (d) => `Aktualisiert am ${d}`, da: (d) => `Opdateret ${d}`, 'pt-BR': (d) => `Atualizado em ${d}`, ja: (d) => `更新日：${d}`, ko: (d) => `업데이트: ${d}`, pl: (d) => `Zaktualizowano ${d}`, vi: (d) => `Cập nhật ${d}` };
function page(file, slug, title, about, own = {}) {   // own: { code: [title, description, markdown] }, a version the repository already holds in another form
  const versions = [['en', title, about, read(file).replace(/^# .+\n/, ''), LANGS[0], file]], guide = file.startsWith('website/guides/');
  for (const l of LANGS.slice(1)) { if (own[l[0]]) { versions.push([l[0], ...own[l[0]], l, file]); continue; } const f = file.startsWith('website/guides/') ? file.replace(/\.md$/, `.${l[0]}.md`) : `website/pages/${slug}.${l[0]}.md`; if (file !== f && fs.existsSync(path.join(root, f))) { const m = /^# (.+)\ndescription: (.+)\n/.exec(read(f)); if (!m) throw new Error(f + ': the first line must be "# title", the second "description: …"'); versions.push([l[0], m[1], m[2], read(f).slice(m[0].length), l, f]); } }
  pages.push({ slug, title, about, file });
  const many = versions.length > 1, alternates = many ? versions.map(([c, , , , l]) => `<link rel="alternate" hreflang="${c}" href="${site}${l[4]}${slug}/">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${site}${slug}/">\n` : '';
  for (const [code, t, ab, md, l, f] of versions) {
    const dir = l[4], up = dir ? '../../' : '../', url = `${site}${dir}${slug}/`, d = changed(f), born = created(f);
    lastmod[`${dir}${slug}/`] = d;
    const crumbs = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Agent Standup', item: site + dir }, { '@type': 'ListItem', position: 2, name: t, item: url }] };
    const about = { '@type': 'SoftwareApplication', '@id': APP_ID, name: 'Agent Standup', url: site };
    const data = ld([ORG, about, crumbs, guide
      ? { '@type': 'TechArticle', '@id': url + '#article', headline: t, description: ab, inLanguage: l[3], url, mainEntityOfPage: url, image: site + 'brand/social.jpg', author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] }, about: { '@id': APP_ID }, ...(d ? { dateModified: d } : {}), ...(born ? { datePublished: born } : {}) }
      : { '@type': 'WebPage', '@id': url, name: t, description: ab, inLanguage: l[3], url, publisher: { '@id': ORG['@id'] }, about: { '@id': APP_ID } }]);
    const when = guide && d ? `    <p class="updated">${UPDATED[code](`<time datetime="${d}">${new Intl.DateTimeFormat(l[3], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'))}</time>`)}</p>\n` : '';
    if (dir) translated.push(dir + slug + '/');
    const menu = many ? `<details class="langs"><summary aria-label="Language">${l[2]}</summary><div>${versions.map(([c, , , , v]) => `<a href="${up}${v[4]}${slug}/" hreflang="${c}" lang="${v[3]}"${c === code ? ' aria-current="true"' : ''}>${v[1]}</a>`).join('')}</div></details>` : '';
    write(`${dir}${slug}/index.html`, `<!doctype html>
<html lang="${l[3]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t)} — Agent Standup</title>
<meta name="description" content="${esc(ab)}">
<meta name="theme-color" content="#0e2328">
<link rel="canonical" href="${url}">
${alternates}<meta property="og:type" content="${guide ? 'article' : 'website'}"><meta property="og:site_name" content="Agent Standup"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(ab)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site}brand/social.jpg"><meta name="twitter:card" content="summary_large_image">
${guide && d ? `<meta property="article:modified_time" content="${d}">\n` : ''}${data}
<link rel="icon" href="${up}brand/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}style.css">
${analytics}
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="../"><img src="${up}brand/icon.png" alt="" width="36" height="36"> Agent Standup</a>
    <nav>${dir ? '' : '<a href="../">Home</a>'}<a href="https://github.com/Atoll92/agent-standup" rel="noopener">GitHub</a>${menu}</nav>
  </header>
  <main class="doc">
    <h1>${esc(t)}</h1>
${when}${dir ? markdown(md).replace(/\ssrc="\.\.\//g, ' src="../../').replace(new RegExp(`href="${site.replace(/[.\/]/g, '\\$&')}(${GUIDES.join('|')})/"`, 'g'), `href="${site}${dir}$1/"`) : markdown(md)}
  </main>
</div>
<footer><div class="wrap"><nav><a href="../">Agent Standup</a><a href="${up}${dir}privacy/">Privacy</a><a href="${up}${dir}name-and-logo/">Name and logo</a><a href="${up}${dir}claude-code-subagents/">Claude Code sub-agents</a><a href="${up}${dir}codex-sessions/">Codex sessions</a><a href="${up}${dir}mistral-vibe-sessions/">Mistral Vibe sessions</a><a href="${up}${dir}antigravity-cli-sessions/">Antigravity CLI sessions</a><a href="${up}${dir}cursor-agent-sessions/">Cursor Agent CLI sessions</a><a href="${up}${dir}claude-code-notifications/">Claude Code notifications</a><a href="${up}${dir}codex-notifications/">Codex notifications</a><a href="${up}${dir}claude-code-multiple-sessions/">Multiple Claude Code sessions</a><a href="${up}${dir}claude-code-monitoring-tools/">Claude Code monitoring tools</a><a href="${up}${dir}claude-duet-claude-code/">Claude Duet and Claude Code</a><a href="https://github.com/Atoll92/agent-standup" rel="noopener">GitHub</a></nav></div></footer>
</body>
</html>
`);
  }
}
page('PRIVACY.md', 'privacy', 'Privacy', 'What Agent Standup reads, what it keeps on your computer, and what can leave it.');
// the terms are written in English and French in TERMS.md: /fr/terms/ shows its French part as it is, the other languages are translations of its English part (website/pages/terms.<code>.md)
page('TERMS.md', 'terms', 'Terms of sale', 'The terms of sale of the Agent Standup shop: the seller, the price, the delivery, the right of withdrawal, the licence of the pictures.', { fr: ['Conditions générales de vente', 'Les conditions générales de vente de la boutique Agent Standup : le vendeur, le prix, la livraison, le droit de rétractation, la licence des images.', 'Dernière mise à jour : 14 octobre 2026.\n\n' + read('TERMS.md').split('\n## En français\n')[1]] });
page('website/guides/claude-code-subagents.md', 'claude-code-subagents', 'Claude Code sub-agent monitor', 'See which Claude Code sub-agent is working, stuck, waiting on another or burning tokens, live, from the session files Claude Code already writes. Free, local, zero tokens.');
page('website/guides/codex-sessions.md', 'codex-sessions', 'Codex session viewer', 'Follow and replay your OpenAI Codex sessions (desktop app and CLI) as a live call: prompts, commands with their output, file changes. Free, local, zero tokens.');
page('website/guides/mistral-vibe-sessions.md', 'mistral-vibe-sessions', 'Mistral Vibe session viewer', 'Follow and replay your Mistral Vibe sessions and sub-agents as a live call, in both of Vibe\'s log formats. Free, local, zero tokens.');
page('website/guides/antigravity-cli-sessions.md', 'antigravity-cli-sessions', 'Antigravity CLI session viewer', 'Follow and replay your Antigravity CLI (agy) sessions and sub-agents as a live call: commands with their output, the answer as it is written, permission prompts. Free, local, zero tokens.');
page('website/guides/cursor-agent-sessions.md', 'cursor-agent-sessions', 'Cursor Agent CLI session viewer', 'Follow and replay your Cursor Agent CLI sessions and their sub-agents as a live call: tool calls, questions waiting for you, the end of each turn. Free, local, zero tokens.');
page('website/guides/claude-code-session-files.md', 'claude-code-session-files', 'What Claude Code writes to disk while it works', 'Where Claude Code keeps its transcripts, sub-agents, live status and background output, and how to tell from them whether an agent is done, stuck or waiting for you.');
page('website/guides/claude-code-notifications.md', 'claude-code-notifications', 'Claude Code notifications: when it\'s done or waiting for you', 'Get a desktop notification or a sound when Claude Code finishes or needs your permission: the built-in setting, hooks for macOS, Linux and Windows, fixes when nothing shows, and a view of every session.');
page('website/guides/codex-notifications.md', 'codex-notifications', 'Codex notifications: know when Codex is done or needs you', 'Get notified when the Codex CLI finishes a turn or waits for your approval: tui.notifications, the notify program (with a script to copy), and a view of every Codex session.');
page('website/guides/claude-code-multiple-sessions.md', 'claude-code-multiple-sessions', 'Run several Claude Code sessions in parallel', 'How to run several Claude Code sessions at once without them stepping on each other (worktrees, background sessions, agent teams), and how to see which one needs you.');
page('website/guides/claude-code-monitoring-tools.md', 'claude-code-monitoring-tools', 'Tools to monitor Claude Code agents, compared', 'Claude Code agent view, Agent Standup, Claude Squad, CCManager, Conductor, Nimbalyst, Vibe Kanban, opcode, ccusage and more: which ones watch your sessions, which ones run them, which ones track cost, and which fits.');
page('website/guides/claude-duet-claude-code.md', 'claude-duet-claude-code', 'Claude Duet and your Claude Code sessions', 'What Claude Duet, Anthropic\'s agent for work, does with your Claude Code sessions, where it runs, what it costs in usage, and how to see every session on your computer, whoever started it.');
page('TRADEMARKS.md', 'name-and-logo', 'Name and logo', 'The code of Agent Standup is MIT licensed. What you may and may not do with its name, its logo and its characters.');
// ---- /review/: the agents give the person their performance review, read from their Claude Code sessions in their own browser (website/src/review-stats.js); nothing is sent.
// The cast is the app's own drawing code, cut out of public/index.html as the landing page does (scripts/build-landing.js).
{
  const app = read('public/index.html'), sep = '// =====================================================================\n';
  const jsStart = app.indexOf(sep + '//  cast: soft mascots'), jsEnd = app.indexOf(sep + '//  state'), cssStart = app.indexOf('/* character animation'), cssLast = app.indexOf('@media (prefers-reduced-motion:reduce)', cssStart), cssEnd = app.indexOf('\n', cssLast);
  if (jsStart < 0 || jsEnd <= jsStart || cssStart < 0 || cssLast < 0 || cssEnd < 0) throw new Error('art markers not found in public/index.html');
  const strip = (f) => read(f).replace(/\nif \(typeof module[^\n]*\n?$/, '\n'), stats = strip('website/src/review-stats.js'), lines = strip('website/src/review-lines.js');   // the reader, and what the cast says (its recordings are in website/static/review/, made by scripts/review-voices.js)
  lastmod['review/'] = changed('website/src/review.html', 'website/src/review-stats.js', 'website/src/review-lines.js');
  write('review/index.html', read('website/src/review.html').replace('/*ART_CSS*/', () => app.slice(cssStart, cssEnd)).replace('/*ART_JS*/', () => app.slice(jsStart, jsEnd)).replace('/*STATS_JS*/', () => stats).replace('/*LINES_JS*/', () => lines)
    .replace(/__SITE__/g, site).replace('<!--ANALYTICS-->', () => analytics)
    .replace('</head>', () => ld([ORG, { '@type': 'WebApplication', '@id': site + 'review/#app', name: 'Your performance review, by your Claude Code agents', url: site + 'review/', applicationCategory: 'DeveloperApplication', operatingSystem: 'Any (in the browser)', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: { '@id': ORG['@id'] }, isPartOf: { '@id': site + '#website' } }]) + '\n</head>'));
}
for (const l of LANGS.slice(1)) for (const g of [...GUIDES, 'privacy', 'terms', 'name-and-logo']) if (!fs.existsSync(path.join(dist, l[4], g, 'index.html'))) throw new Error(`${['privacy', 'terms', 'name-and-logo'].includes(g) ? 'website/pages' : 'website/guides'}/${g}.${l[0]}.md is missing: the ${l[1]} home page and guides link to it`);   // see the href rule of the language pages
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...LANGS.map((l) => l[4]), ...LANGS.map((l) => l[4] + 'shop/'), ...LANGS.map((l) => l[4] + 'shop/grove/'), 'claude-code-subagents/', 'codex-sessions/', 'mistral-vibe-sessions/', 'antigravity-cli-sessions/', 'cursor-agent-sessions/', 'claude-code-session-files/', 'claude-code-notifications/', 'codex-notifications/', 'claude-code-multiple-sessions/', 'claude-code-monitoring-tools/', 'claude-duet-claude-code/', 'review/', 'privacy/', 'terms/', 'name-and-logo/', ...translated].map((p) => `  <url><loc>${site}${p}</loc>${lastmod[p] ? `<lastmod>${lastmod[p]}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
// /llms.txt (llmstxt.org): the site in plain Markdown for AI assistants and their search crawlers: what the app is, how to install it, the guides, the questions of the home page.
// /llms-full.txt: the same, followed by the whole text of every guide in English, for an assistant that reads one file instead of following links.
{
  const qa = JSON.parse(/"@type":"FAQPage"[\s\S]*?"mainEntity":(\[[\s\S]*?\])\}\]\}<\/script>/.exec(fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace(/\\u003c/g, '<'))[1]);
  const guides = pages.filter((p) => !['privacy', 'terms', 'name-and-logo'].includes(p.slug));
  const llms = `# Agent Standup

> Agent Standup shows every AI coding agent session on your computer (Claude Code, Codex, Mistral Vibe, the Antigravity CLI, the Cursor Agent CLI and Claude Cowork) as a live team video call with drawn characters: who is working, who is stuck, who waits on another agent, and who needs you. Free and open source (MIT), runs locally, costs no tokens. Version ${version}.

It only reads the session files those tools already write (for Claude Code, \`~/.claude/projects\`); it never starts, stops or drives an agent and sends nothing by default. Sub-agents appear as their own characters beside their lead. A shared screen shows what each agent is doing (commands and their output, file edits, artifacts), and voices read the call aloud if you want. In VS Code, counts in the status bar turn red when a session waits for your answer; the desktop app has a menu bar indicator and a notification. There is also a board of every session, a replay of past sessions that jumps to the first error, and a one-line status for the Claude Code status line or tmux. The interface speaks 11 languages.

## Install

- VS Code: https://marketplace.visualstudio.com/items?itemName=DoubleGeste.agent-standup (Cursor, Windsurf, VSCodium: https://open-vsx.org/extension/DoubleGeste/agent-standup)
- Any terminal, no install (Node 18+): \`npx @double_geste/agent-standup@latest --open\`
- Claude Code plugin: \`/plugin install agent-standup --marketplace Atoll92/agent-standup\`
- Desktop app for macOS, Windows and Linux: https://github.com/Atoll92/agent-standup/releases/latest

## Guides

${guides.map((p) => `- [${p.title}](${site}${p.slug}/): ${p.about}`).join('\n')}

## Questions

${qa.map((q) => `**${q.name}** ${q.acceptedAnswer.text}`).join('\n\n')}

## More

- [Home page](${site}), also in French, Chinese, Spanish, German, Danish, Portuguese, Japanese, Korean, Polish and Vietnamese
- [Source code, MIT](https://github.com/Atoll92/agent-standup)
- [Changelog](https://github.com/Atoll92/agent-standup/blob/main/CHANGELOG.md)
- [Privacy](${site}privacy/)
- [Character packs](${site}shop/grove/): optional, 2 € each
- [The whole text of every guide, in one file](${site}llms-full.txt)
`;
  write('llms.txt', llms);
  const full = guides.map((p) => `# ${p.title}\n\nURL: ${site}${p.slug}/${lastmod[p.slug + '/'] ? `\nUpdated: ${lastmod[p.slug + '/']}` : ''}\n\n${read(p.file).replace(/^# .+\n/, '').replace(/\]\(\.\.\//g, `](${site}`).replace(/(src|href)="\.\.\//g, `$1="${site}`).trim()}`);
  write('llms-full.txt', llms + '\n---\n\n' + full.join('\n\n---\n\n') + '\n');
}
const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`website built for ${site} in website/dist (v${version}, ${(size(dist) / 1048576).toFixed(1)} MB${waitlist ? ', waitlist on' : ', no waitlist form yet'}, ${people} supporter(s))`);
