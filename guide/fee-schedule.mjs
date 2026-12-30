// Makes the one-page fee schedule. Run from the website folder: node guide/fee-schedule.mjs <output folder>
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { blend } from './blend.mjs';
import * as s from '../src/lib/services.ts';

const out = process.argv[2];
if (!out) throw new Error('Give an output folder.');
mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`;
const font = (family, file, weight) => `@font-face{font-family:'${family}';font-weight:${weight};src:url(${data(`node_modules/@fontsource/${file}.woff2`, 'font/woff2')})}`;
const row = (name, note, fee) => `<tr><th>${name}<small>${note}</small></th><td>${fee}</td></tr>`;
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Senior Living Kit: Fee Schedule</title><style>
${font('News', 'newsreader/files/newsreader-latin-400-normal', 400)}${font('Jost', 'jost/files/jost-latin-400-normal', 400)}${font('Jost', 'jost/files/jost-latin-600-normal', 600)}
@page{size:8.5in 11in;margin:0}*{box-sizing:border-box;margin:0}
body{position:relative;width:8.5in;height:11in;overflow:hidden;font:11pt/1.45 Jost;color:#3f4a49;-webkit-print-color-adjust:exact}
.top{position:relative;height:1.8in}.top .photo{position:absolute;inset:0;width:100%;height:100%}.brand{position:absolute;left:0.5in;top:0;bottom:0;display:flex;align-items:center}.brand img{height:1.55in}.top h1{position:absolute;left:1.75in;top:50%;transform:translateY(-50%)}
h1,h2,th{font-family:News;font-weight:400;line-height:1.2}h1{font-size:32pt;color:#046361}h2{font-size:18pt;color:#046361}
main{padding:.14in .7in 0}table{width:100%;border-collapse:collapse;text-align:left}th,td{padding:.07in 0;border-bottom:.75pt solid #b9c8c5;vertical-align:top}
th{font-size:16pt;color:#046361}small{display:block;max-width:5.05in;margin-top:.03in;font:10.5pt/1.4 Jost;color:#3f4a49}
td{width:2in;padding-top:.125in;text-align:right;font-weight:600;font-size:13pt;color:#8a6a24}
.box{margin-top:.15in;padding:.16in .26in;background:#dfe8e6;font-size:10.5pt}.box p{margin-top:.05in}
.fine strong{font-weight:600}.fine{margin-top:.13in;font-size:9.5pt}
.sign{display:grid;grid-template-columns:2.6in 2.6in 1fr;gap:.3in;margin-top:.36in;font-size:9.5pt}.sign span{padding-top:.05in;border-top:.75pt solid #3f4a49}
footer{position:absolute;inset:auto 0 0;display:flex;justify-content:space-between;padding:.16in .7in;background:#495a58;color:#fff;font-size:10.5pt}
</style><body><div class="top"><img class="photo" src="${await blend(8.5, 1.8, 4.2)}" alt=""><div class="brand"><img src="${data('src/assets/images/senior-living-kit-badge-gold.png', 'image/png')}" alt="Senior Living Kit"></div><h1>Fee Schedule</h1></div>
<main><table><tbody>
${row('First phone call', 'We talk through your situation and answer your questions.', 'Free')}
${row(s.placement.name, `${s.placement.limit}. The community you choose pays us.`, s.placement.fee)}
${row('One-hour consultation', 'Counted toward your retainer if you continue.', '$150')}
${row('Consulting retainer', 'Covers your first 10 hours. For more than three tours, communities that don’t pay us, or help planning ahead.', '$1,500')}
${row('Additional consulting', 'After your first 10 hours.', '$150 an hour')}
${row('Mileage for consulting', 'Free within 15 miles of our Cedar Park office. Only the miles beyond that are billed.', 'Current IRS<br>mileage rate')}
</tbody></table>
<div class="box"><h2>When your retainer is refunded</h2><p>${s.consulting.refund} We send it after the community has paid us and its payment is final, up to the amount we were paid.</p><p>If the community doesn’t pay us, or you decide not to move, we return any hours you didn’t use. The refund doesn’t apply when Medicaid or another government program helps pay for care.</p></div>
<p class="fine"><strong>Where we work.</strong> ${s.areas.replace("We work primarily in ", "")} ${s.nationwide.replace("&", "&amp;")}</p>
<p class="fine">We tell you in writing who pays us for each community. Our list may not include every community that fits your needs, and you can stop working with us at any time. Move managers and other professionals we recommend don’t pay us.</p>
<div class="sign"><span>Name</span><span>Signature, to confirm you received this</span><span>Date</span></div></main>
<footer><span>(985) 778-3221</span><span>www.seniorlivingkit.com</span></footer></body></html>`;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 816, height: 1056 } });
await tab.setContent(html, { waitUntil: 'load' });
await tab.evaluate(() => document.fonts.ready);
console.log('space left above the footer (px):', await tab.evaluate(() => document.querySelector('footer').getBoundingClientRect().top - document.querySelector('.sign').getBoundingClientRect().bottom));
await tab.pdf({ path: `${out}/Senior Living Kit Fee Schedule.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true });
await browser.close();
