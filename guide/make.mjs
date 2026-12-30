// Makes the branded "Services & Fees" PDF from the same text as the Services page.
//   node guide/make.mjs src/assets/guide
// Run it again after changing src/lib/services.ts. It writes two versions, with and without
// nursing home searches. Needs Playwright. Add --pictures to also save a picture of each page.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import * as s from '../src/lib/services.ts';

const [out, flag] = process.argv.slice(2);
if (!out) throw new Error('Give an output folder.');
mkdirSync(out, { recursive: true });
const pictures = flag === '--pictures';
const root = new URL('..', import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`;
const image = (name) => data(`src/assets/images/${name}`, name.endsWith('png') ? 'image/png' : 'image/jpeg');
const photo = `data:image/jpeg;base64,${(await sharp(new URL('src/assets/images/couple-on-lakeside-bench.jpg', root).pathname).resize(1500).jpeg({ quality: 80 }).toBuffer()).toString('base64')}`;
const font = (family, file, weight, style = 'normal') =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-style:${style};src:url(${data(`node_modules/@fontsource/${file}.woff2`, 'font/woff2')})}`;
const retainer = s.consulting.fee;

const page = (nursing) => {
  const items = s.consultingItems(nursing);
  const foot = (n) => `<footer><span>(985) 778-3221</span><span>www.seniorlivingkit.com</span><span>${n} of 2</span></footer>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Senior Living Kit: Services and Fees</title><style>
${font('News', 'newsreader/files/newsreader-latin-400-normal', 400)}${font('News', 'newsreader/files/newsreader-latin-400-italic', 400, 'italic')}
${font('Jost', 'jost/files/jost-latin-400-normal', 400)}${font('Jost', 'jost/files/jost-latin-600-normal', 600)}
@page{size:8.5in 11in;margin:0}*{box-sizing:border-box;margin:0}
body{font:11.5pt/1.5 Jost;color:#3f4a49;-webkit-print-color-adjust:exact}
.page{position:relative;width:8.5in;height:11in;overflow:hidden;break-after:page}.page:last-child{break-after:auto}
h1,h2,h3{font-family:News;font-weight:400;line-height:1.15}h1{font-size:44pt;color:#046361}h2{font-size:26pt;color:#046361}h3{font-size:17pt;color:#046361}
.top{display:grid;grid-template-columns:3.3in 1fr;height:4.35in}
.brand{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#dfe8e6}.brand img{height:3.3in}
.photo{width:100%;height:100%;object-fit:cover;object-position:50% 55%}
.body{padding:.45in .7in 0}.lead{margin-top:.12in;font:italic 15pt/1.4 News}
.two{display:grid;grid-template-columns:1fr 1fr;gap:.5in;margin-top:.32in}.two h3{padding-top:.14in;border-top:2pt solid #046361}
.price{margin:.04in 0 .08in;font-weight:600;font-size:12.5pt;color:#8a6a24}
.head{display:flex;justify-content:space-between;align-items:center;padding:.4in .7in;background:#046361}.head h2{color:#fff}.head img{height:.62in}
.cards{display:grid;grid-template-columns:repeat(${items.length === 4 ? 2 : 3},1fr);gap:.26in .4in}.cards h3{margin-bottom:.06in}.cards ul{margin-top:.1in;padding-left:.17in;font-size:10.5pt;line-height:1.4}.cards li{margin-top:.05in}.cards p:not(.price){font-size:10.5pt;line-height:1.45}
table{width:100%;margin-top:.12in;border-collapse:collapse;text-align:left}th,td{padding:.075in .1in .075in 0;border-bottom:.75pt solid #b9c8c5;font-weight:400}thead th{font-weight:600;font-size:10pt}tbody th{font:14pt/1.2 News}
.fees{margin-top:.3in}.know{margin-top:.24in;padding:.18in .25in;background:#dfe8e6;font-size:10pt;line-height:1.45}
.start{margin-top:.34in;font-size:11.5pt}
mark{padding:0 .07in;background:#ffe9a8;color:#3f4a49;font-weight:600}
footer{position:absolute;inset:auto 0 0;display:flex;justify-content:space-between;padding:.17in .7in;background:#495a58;color:#fff;font-size:10.5pt}
.draft{position:absolute;top:.15in;right:.2in;z-index:2;padding:.02in .12in;background:#ffe9a8;font-weight:600;font-size:9pt}
</style><body>
<section class="page">
<div class="top"><div class="brand"><img src="${image('senior-living-kit-badge-gold.png')}" alt="Senior Living Kit"></div><img class="photo" src="${photo}" alt=""></div>
<div class="body"><h1>Services &amp; Fees</h1><p class="lead">Finding the next home is a family decision. Here is how we can help, and what it costs, before you commit to anything.</p>
<div class="two"><div><h3>${s.placement.name}</h3><p class="price">${s.placement.fee}</p><p>${s.placement.short}</p></div>
<div><h3>${s.consulting.name}</h3><p class="price">${retainer}</p><p>${s.consulting.short}</p></div></div>
<div class="know start"><strong>${s.firstCall}</strong> Call (985) 778-3221 or visit www.seniorlivingkit.com/get-started. We work primarily in Central Texas: Georgetown, Austin, Round Rock, Cedar Park, Pflugerville and San Antonio.</div></div>
${foot(1)}</section>
<section class="page"><div class="head"><h2>Consulting in detail</h2><img src="${image('senior-living-kit-wordmark-light.png')}" alt="Senior Living Kit"></div>
<div class="body" style="padding-top:.32in"><div class="cards">${items.map((p) => `<div><h3>${p.name}</h3><p>${p.summary}</p><ul>${p.includes.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="fees"><h2>Fees at a glance</h2><table><thead><tr><th>Service</th><th>Fee</th><th>Who pays us</th></tr></thead><tbody><tr><th>First phone call</th><td>Free</td><td>No charge</td></tr><tr><th>${s.placement.name}</th><td>${s.placement.fee}</td><td>The community you choose</td></tr><tr><th>${s.consulting.name}</th><td>${retainer}</td><td>You</td></tr></tbody></table></div>
<div class="know">Whenever we refer you to a community, we tell you in writing who pays us. Our list may not include every community that fits your needs, and you can stop working with us at any time. A care assessment is a planning tool, not a medical evaluation.</div></div>
${foot(2)}</section></body></html>`;
};

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
for (const nursing of [false, true]) {
  const name = `${out}/services-and-fees${nursing ? '-with-nursing-homes' : ''}`;
  const tab = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await tab.setContent(page(nursing), { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({ path: `${name}.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true });
  if (pictures) for (const n of [0, 1]) await tab.locator('.page').nth(n).screenshot({ path: `${name}-page-${n + 1}.jpg`, type: 'jpeg', quality: 82 });
}
await browser.close();
