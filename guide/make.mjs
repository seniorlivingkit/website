// Makes the branded "Services & Fees" PDF from the same text as the Services page.
//   node guide/make.mjs src/assets/guide
// Run it again after changing src/lib/services.ts. It writes two versions, with and without
// nursing home searches. Needs Playwright. Add --pictures to also save a picture of each page.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { blend } from './blend.mjs';
import * as s from '../src/lib/services.ts';

const [out, flag] = process.argv.slice(2);
if (!out) throw new Error('Give an output folder.');
mkdirSync(out, { recursive: true });
const pictures = flag === '--pictures';
const root = new URL('..', import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`;
const image = (name) => data(`src/assets/images/${name}`, name.endsWith('png') ? 'image/png' : 'image/jpeg');
const photo = await blend(8.5, 3.85, 6.4);
const font = (family, file, weight, style = 'normal') =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-style:${style};src:url(${data(`node_modules/@fontsource/${file}.woff2`, 'font/woff2')})}`;

const page = (nursing) => {
  const items = s.whatYouReceive(nursing);
  const foot = (n) => `<footer><span>(985) 778-3221</span><span>www.seniorlivingkit.com</span><span>${n} of 2</span></footer>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Senior Living Kit: Services and Fees</title><style>
${font('News', 'newsreader/files/newsreader-latin-400-normal', 400)}${font('News', 'newsreader/files/newsreader-latin-400-italic', 400, 'italic')}
${font('Jost', 'jost/files/jost-latin-400-normal', 400)}${font('Jost', 'jost/files/jost-latin-600-normal', 600)}
@page{size:8.5in 11in;margin:0}*{box-sizing:border-box;margin:0}
body{font:11.5pt/1.5 Jost;color:#3f4a49;-webkit-print-color-adjust:exact}
.page{position:relative;width:8.5in;height:11in;overflow:hidden;break-after:page}.page:last-child{break-after:auto}
h1,h2,h3{font-family:News;font-weight:400;line-height:1.15}h1{font-size:44pt;color:#046361}h2{font-size:26pt;color:#046361}h3{font-size:17pt;color:#046361}
.top{position:relative;height:3.85in}.top .photo{position:absolute;inset:0;width:100%;height:100%}.brand{position:absolute;left:0.45in;top:0;bottom:0;display:flex;align-items:center}.brand img{height:3in}
.body{padding:.36in .7in 0}.lead{margin-top:.12in;font:italic 15pt/1.4 News}
.two{display:grid;grid-template-columns:1fr 1fr;gap:.5in;margin-top:.24in}.two h3{padding-top:.14in;border-top:2pt solid #046361}
.price{margin:.04in 0 .08in;font-weight:600;font-size:12.5pt;color:#8a6a24}
.head{display:flex;justify-content:space-between;align-items:center;padding:.17in .7in;background:#046361}.head h2{color:#fff;font-size:22pt}.head img{height:.46in}
ul.get{columns:2;column-gap:.4in;margin-top:.1in;padding-left:.18in;font-size:10.5pt;line-height:1.4}ul.get li{margin-bottom:.06in;break-inside:avoid}.bill{margin-top:.12in;font-size:10.5pt}.small{margin-top:.16in;font-size:9.5pt;line-height:1.45}
table{width:100%;margin-top:.12in;border-collapse:collapse;text-align:left}th,td{padding:.075in .1in .075in 0;border-bottom:.75pt solid #b9c8c5;font-weight:400}td{font-size:10.5pt;line-height:1.4}tbody th{width:2.1in;font:14pt/1.2 News}
.fees{margin-top:.3in}.know{margin-top:.24in;padding:.18in .25in;background:#dfe8e6;font-size:10pt;line-height:1.45}
.start{margin-top:.27in;font-size:11.5pt}
footer{position:absolute;inset:auto 0 0;display:flex;justify-content:space-between;padding:.17in .7in;background:#495a58;color:#fff;font-size:10.5pt}
.second .body{padding-top:.2in}.second p{font-size:12pt;line-height:1.4}.second ul.get{margin-top:.08in;font-size:12pt;line-height:1.35}.second ul.get li{margin-bottom:.05in}.second td{font-size:12pt;line-height:1.35}.second tbody th{font-size:14pt}.second .paid{margin-top:.08in;font-size:11.5pt;line-height:1.38}
.second .bill{margin-top:.08in}.second .fees{margin-top:.17in}.second table{margin-top:.04in}.second th,.second td{padding-block:.055in}.second .know{margin-top:.17in;padding:.13in .2in;font-size:11.5pt;line-height:1.38}.second .small{margin-top:.12in;font-size:10.5pt;line-height:1.38}
</style><body>
<section class="page">
<div class="top"><img class="photo" src="${photo}" alt=""><div class="brand"><img src="${image('senior-living-kit-badge-gold.png')}" alt="Senior Living Kit"></div></div>
<div class="body"><h1>Services &amp; Fees</h1><p class="lead">Finding the next home is a family decision. Here is how we can help, and what it costs, before you commit to anything.</p>
<div class="two"><div><h3>${s.placement.name}</h3><p class="price">${s.placement.fee}</p><p>${s.placement.short}</p></div>
<div><h3>${s.consulting.name}</h3><p class="price">${s.consulting.fee}</p><p>${s.consulting.short} ${s.consulting.refund}</p></div></div>
<div class="know start"><strong>${s.firstCall}</strong> Call (985) 778-3221 or visit www.seniorlivingkit.com/get-started. ${s.areas} ${s.nationwide.replace('&', '&amp;')}</div></div>
${foot(1)}</section>
<section class="page second"><div class="head"><h2>What you receive</h2><img src="${image('senior-living-kit-wordmark-light.png')}" alt="Senior Living Kit"></div>
<div class="body"><p>With consulting, your hours can go toward any of these:</p>
<ul class="get">${items.map((x) => `<li>${x.full}</li>`).join('')}</ul>
<p class="bill"><strong>Every bill says what we did.</strong> For example: “March 4, 2 hours: Toured two communities with you and sent your updated comparison sheet. $300”</p>
<div class="fees"><h2>Fees at a glance</h2><table><tbody>
<tr><th>First phone call</th><td>Free</td></tr>
<tr><th>${s.placement.name}</th><td><strong>${s.placement.fee}.</strong> ${s.placement.limit}. The community you choose pays us.</td></tr>
<tr><th>One-hour consultation</th><td><strong>$150,</strong> counted toward your retainer if you continue.</td></tr>
<tr><th>${s.consulting.name}</th><td><strong>$1,500 retainer</strong> for your first 10 hours, then <strong>$150 an hour.</strong></td></tr>
<tr><th>Mileage for consulting</th><td>Free within 15 miles of our Cedar Park office. Miles beyond that are billed at the current IRS mileage rate.</td></tr></tbody></table></div>
<div class="know"><strong>About your retainer.</strong> ${s.consulting.refund} We send it after the community has paid us and its payment is final, up to the amount we were paid. If the community doesn’t pay us, or you decide not to move, we return any hours you didn’t use. The refund doesn’t apply ${nursing ? 'to nursing homes, or ' : ''}when Medicaid or another government program helps pay for care.</div>
<p class="small">${s.moveHelp} We tell you in writing who pays us for each community. Our list may not include every community that fits your needs, and you can stop working with us at any time. We offer guidance, not medical, legal or financial advice.</p>
<p class="paid"><strong>How we are paid:</strong> We give you a written disclosure statement that explains how senior living communities pay us when you move in.</p></div>
${foot(2)}</section></body></html>`;
};

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
for (const nursing of [false, true]) {
  const name = `${out}/services-and-fees${nursing ? '-with-nursing-homes' : ''}`;
  const tab = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await tab.setContent(page(nursing), { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  const space = await tab.evaluate(() => [...document.querySelectorAll('.page')].map((x) => Math.round(x.querySelector('footer').getBoundingClientRect().top - x.querySelector('.body').getBoundingClientRect().bottom)));
  console.log(`${name}: space above each footer (px)`, space);
  if (Math.min(...space) < 10) throw new Error('The text runs into the footer.');
  await tab.pdf({ path: `${name}.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true });
  if (pictures) for (const n of [0, 1]) await tab.locator('.page').nth(n).screenshot({ path: `${name}-page-${n + 1}.jpg`, type: 'jpeg', quality: 82 });
}
await browser.close();
