import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

const images = 'public/images';

async function readPixels(file) {
  return sharp(`${images}/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

function traceRuns({ data, info }, area, isInk) {
  const { width, channels } = info;
  const rows = [];
  for (let y = area.top; y < area.bottom; y++) {
    let start = -1;
    for (let x = area.left; x <= area.right; x++) {
      const offset = (y * width + x) * channels;
      const ink = x < area.right && isInk(data[offset], data[offset + 1], data[offset + 2], data[offset + 3]);
      if (ink && start < 0) start = x;
      if (!ink && start >= 0) {
        rows.push(`M${start} ${y}h${x - start}v1H${start}z`);
        start = -1;
      }
    }
  }
  return rows.join('');
}

const white = (r, g, b, a) => a > 127 && Math.min(r, g, b) > 225;
const petrol = (r, g, b, a) => a > 127 && r < 145 && g < 160 && b < 170;

const corporate = await readPixels('logo-corporativo.png');
const corporateInk = traceRuns(corporate, { left: 11, right: 756, top: 13, bottom: 261 }, white);
await writeFile(`${images}/logo-corporativo-blanco.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 770 274" aria-hidden="true"><g fill="#fff"><path d="${corporateInk}"/></g><g fill="none" stroke="#fff" stroke-width="5"><rect x="11" y="13" width="227" height="248"/><rect x="249" y="13" width="507" height="248"/></g></svg>`);

const industrial = await readPixels('logo-industrial-limpio.png');
const geoInk = traceRuns(industrial, { left: 35, right: 602, top: 68, bottom: 678 }, white);
const metricaInk = traceRuns(industrial, { left: 610, right: 1860, top: 68, bottom: 678 }, petrol);
const industrialBase = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 52 1860 640" aria-hidden="true">`;
const industrialFrame = `<g fill="none" stroke-width="12"><rect x="35" y="68" width="567" height="610"/><rect x="615" y="68" width="1245" height="610"/></g>`;
await writeFile(`${images}/logo-industrial-blanco.svg`, `${industrialBase}<g fill="#fff"><path d="${geoInk}"/><path d="${metricaInk}"/></g><g stroke="#fff">${industrialFrame}</g></svg>`);
await writeFile(`${images}/logo-industrial-petroleo.svg`, `${industrialBase}<rect x="35" y="68" width="567" height="610" fill="#173f50"/><path d="${geoInk}" fill="#fff"/><path d="${metricaInk}" fill="#173f50"/><g stroke="#173f50">${industrialFrame}</g></svg>`);
