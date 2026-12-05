// Tells Bing (and the other IndexNow search engines: Yandex, Naver, Seznam…) which pages of agent-standup.com exist, so a new or changed page is crawled within hours
// instead of weeks. ChatGPT's web search leans on Bing's index, so this is also how a page reaches ChatGPT's answers. https://www.indexnow.org
//   node scripts/indexnow.js            reads the live sitemap, waits until the live site serves the key file, then submits every page
// Run by .github/workflows/indexnow.yml after a push to main that changes the website. It sends only the site's own addresses and the key.
// The key is public by design: it is the file website/static/<key>.txt, which proves the site's owner asked.
const KEY = '9d00b72e225b815230b914187399d95a', SITE = 'https://agent-standup.com/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  for (let i = 0; ; i++) {   /* the deployment may still be running: wait for the key file, up to ten minutes */
    const r = await fetch(SITE + KEY + '.txt').catch(() => null);
    if (r && r.ok && (await r.text()).trim() === KEY) break;
    if (i >= 20) throw new Error('the key file is not served by ' + SITE);
    await sleep(30000);
  }
  const map = await (await fetch(SITE + 'sitemap.xml')).text(), urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).concat(SITE + 'llms.txt');
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: SITE + KEY + '.txt', urlList: urls }) });
  console.log('IndexNow: ' + urls.length + ' pages submitted, answer ' + r.status + ' ' + (await r.text()).slice(0, 200));
  if (r.status >= 400) process.exit(1);
})().catch((e) => { console.error(e.message); process.exit(1); });
