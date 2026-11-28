import PDFDocument from 'pdfkit';

const labels = {
  overview: 'Bedrijfsoverzicht', sales: 'Verkoop en inkomsten', projects: 'Projecten en taken',
  growth: 'Verkeer en groei', meta: 'Facebook en Instagram', apps: 'Appgebruik', leads: 'Leads en commissies'
};
const sourceNames = { shopify: 'Shopify', bol: 'bol', google: 'Google', bing: 'Bing Webmaster', play: 'Google Play', meta: 'Meta' };
const safeJson = value => JSON.stringify(value, (_key, item) => typeof item === 'string' ? item.slice(0, 400) : item);

export function makeReport(snapshot, type, projectId = '') {
  if (!Object.hasOwn(labels, type)) throw new Error('Kies een beschikbaar rapport.');
  const projects = snapshot.projects.filter(p => !projectId || p.id === projectId);
  if (projectId && !projects.length) throw new Error('Onbekend project.');
  const tasks = snapshot.tasks.filter(t => !projectId || t.project === projectId);
  const sections = [];
  const add = (name, value) => sections.push({ name, value });
  if (type === 'overview' || type === 'sales') {
    add('Inkomsten', snapshot.income);
    add('Orderstatus', snapshot.orderStatus);
    if (type === 'overview') add('Bronstatus', Object.fromEntries(Object.entries(snapshot.sources).filter(([id]) => sourceNames[id]).map(([id,s]) => [sourceNames[id], { status:s.status, bijgewerkt:s.success, verouderd:s.stale }])));
  }
  if (type === 'overview' || type === 'projects') {
    add('Projecten', projects.map(p => ({ naam:p.name, websites:(p.websites||[]).length, appBijgehouden:Boolean(p.trackApp) })));
    add('Taken', { totaal:tasks.length, open:tasks.filter(t=>!t.done).length, afgerond:tasks.filter(t=>t.done).length });
  }
  if (type === 'overview' || type === 'growth') {
    const ids = ['google','bing'];
    add('Verkeersbronnen', Object.fromEntries(ids.map(id=>[sourceNames[id], { status:snapshot.sources[id]?.status, bijgewerkt:snapshot.sources[id]?.success, gegevens:snapshot.sources[id]?.data||null }])));
  }
  if (type === 'overview' || type === 'meta') add('Meta', { status:snapshot.sources.meta?.status, bijgewerkt:snapshot.sources.meta?.success, gegevens:snapshot.sources.meta?.data||null });
  if (type === 'overview' || type === 'apps') add('Appgebruik', snapshot.playUsage);
  if (type === 'overview' || type === 'leads') {
    const domains = new Set(projects.flatMap(p => (p.websites || (p.url ? [p] : [])).map(site => site.domain)));
    add('Leads', (snapshot.affiliates||[]).filter(r=>!projectId || domains.has(r.domain)));
  }
  return { title:labels[type], project:projects.length===1?projects[0].name:'Alle projecten', generatedAt:snapshot.generatedAt, sections };
}

export function reportCsv(report) {
  const quote = value => '"'+String(value??'').replace(/"/g,'""')+'"';
  const rows = [['Project Control-rapport',report.title],['Project',report.project],['Gegenereerd',report.generatedAt],[],['Onderdeel','Gegevens'],...report.sections.map(section=>[section.name,safeJson(section.value)])];
  return '\ufeff'+rows.map(row=>row.map(quote).join(',')).join('\r\n');
}

export function reportPdf(report) {
  const doc = new PDFDocument({ size:'A4', margin:48, info:{ Title:report.title, Author:'Project Control' } });
  const chunks=[];
  return new Promise((resolve,reject)=>{
    doc.on('data',chunk=>chunks.push(chunk)); doc.on('error',reject); doc.on('end',()=>resolve(Buffer.concat(chunks)));
    doc.fontSize(22).fillColor('#17365d').text('PROJECT CONTROL', { characterSpacing:1 });
    doc.moveDown(0.4).fontSize(17).fillColor('#111827').text(report.title);
    doc.moveDown(0.4).fontSize(10).fillColor('#526174').text(`Project: ${report.project}    Gegenereerd: ${report.generatedAt}`);
    doc.moveDown();
    for(const section of report.sections){
      if(doc.y>730)doc.addPage();
      doc.fontSize(13).fillColor('#17365d').text(section.name,{ underline:true });
      doc.moveDown(0.25).fontSize(9).fillColor('#172033').text(safeJson(section.value),{ width:500, lineGap:3 });
      doc.moveDown(0.8);
    }
    doc.fontSize(8).fillColor('#667085').text('Alleen beschikbare brongegevens zijn opgenomen. Ontbrekende metingen blijven leeg.',{ align:'left' });
    doc.end();
  });
}
