// The header picture for the PDFs: the photo of the couple fading into the pale green behind the logo.
// It is made as one flat picture, with no transparency, so it prints the same everywhere.
import sharp from 'sharp';

const dpi = 230;
const photo = new URL('../src/assets/images/couple-on-lakeside-bench.jpg', import.meta.url).pathname;

/** Sizes in inches. The photo sits against the right edge and fades over its left 40%. */
export async function blend(width, height, photoWidth) {
  const px = (inches) => Math.round(inches * dpi);
  const [w, h, pw] = [px(width), px(height), px(photoWidth)];
  const tall = Math.round((pw * 1667) / 2500);
  const cut = await sharp(photo).resize(pw, tall).extract({ left: 0, top: Math.round((tall - h) * 0.92), width: pw, height: h }).toBuffer();
  const stops = [[0, 0], [6, 0.07], [14, 0.27], [23, 0.6], [31, 0.87], [40, 1]];
  const fade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${h}"><defs><linearGradient id="g">${stops.map(([at, o]) => `<stop offset="${at}%" stop-color="#fff" stop-opacity="${o}"/>`).join('')}</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const faded = await sharp(cut).ensureAlpha().composite([{ input: fade, blend: 'dest-in' }]).png().toBuffer();
  const jpeg = await sharp({ create: { width: w, height: h, channels: 3, background: '#dfe8e6' } }).composite([{ input: faded, left: w - pw, top: 0 }]).jpeg({ quality: 84 }).toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
}
