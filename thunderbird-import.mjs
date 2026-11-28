import { PNG } from 'pngjs';
import jsQR from 'jsqr';
import { parseThunderbirdExport } from './mail.mjs';

export function decodeThunderbirdPng(value) {
  if(typeof value!=='string'||!value.startsWith('data:image/png;base64,')||value.length>2000000)throw new Error('Kies een PNG-afbeelding van maximaal 1,4 MB.');
  const raw=Buffer.from(value.slice('data:image/png;base64,'.length),'base64');
  if(raw.length<33||raw.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||raw.subarray(12,16).toString()!=='IHDR')throw new Error('Dit is geen geldige PNG-afbeelding.');
  const width=raw.readUInt32BE(16),height=raw.readUInt32BE(20);
  if(!width||!height||width>4096||height>4096||width*height>6000000)throw new Error('Snijd de afbeelding bij tot alleen de QR-code.');
  let image;
  try{image=PNG.sync.read(raw);}catch{throw new Error('De PNG-afbeelding kon niet worden gelezen.');}
  const qr=jsQR(new Uint8ClampedArray(image.data),image.width,image.height,{inversionAttempts:'attemptBoth'});
  if(!qr)throw new Error('Geen QR-code gevonden. Kies een scherpe afbeelding met één volledige code.');
  return parseThunderbirdExport(qr.data);
}
