/* Shared, NAS-backed card layout. No credentials or private source data are stored here. */
window.dashboardLayout = (() => {
  let editing=false, draft=null, context=null, resizing=null, entries=[];
  const clone=value=>JSON.parse(JSON.stringify(value));
  const hash=text=>{let n=2166136261;for(const ch of text)n=Math.imul(n^ch.charCodeAt(0),16777619);return (n>>>0).toString(16);};
  const defaults=order=>({width:'auto',height:0,visible:true,order});
  const prefs=entry=>(editing?draft:context.saved)[entry.key] || defaults(entry.index);
  function button(text,fn,label=text){const b=document.createElement('button');b.type='button';b.className='button subtle';b.textContent=text;b.setAttribute('aria-label',label);b.addEventListener('click',event=>{event.stopPropagation();void fn();});return b;}
  function update(entry,change){draft[entry.key]={...prefs(entry),...change};context.repaint();}
  function apply(entry){
    const p=prefs(entry), {wrap,card}=entry;
    wrap.hidden=!p.visible;
    wrap.style.order=String(p.order);
    wrap.dataset.layoutWidth=p.width;
    wrap.style.gridColumn=p.width==='large'?'1 / -1':p.width==='medium'?'span 2':p.width==='small'?'span 1':entry.originalColumn;
    wrap.style.height=p.height ? p.height+'px':'';
    card.style.height=p.height?'100%':'';
    card.style.minHeight=p.height?'0':'';
    if(p.height){card.classList.add('layout-card-sized');}
    else card.classList.remove('layout-card-sized');
  }
  function mount(options){
    context=options;
    if(!editing)draft=null;
    entries=[];
    const candidates=[...options.main.querySelectorAll('.panel,.metric')].filter(card=>!card.parentElement.closest('.panel,.metric') && !card.classList.contains('app-widget-editor'));
    const seen=new Map();
    candidates.forEach((card,index)=>{
      const parent=card.parentElement;
      if(getComputedStyle(parent).display==='grid')parent.classList.add('layout-grid');
      let prior=parent.previousElementSibling, section='';
      while(prior){const h=prior.querySelector('h2');if(h){section=h.textContent;break;}prior=prior.previousElementSibling;}
      const title=(card.querySelector('h2,h3,.metric-label,.project-title strong')?.textContent || card.querySelector('strong')?.textContent || 'Kaart').trim().slice(0,100);
      const kind=['sales-panel','app-widget','growth-panel','project-card','connection-card','metric'].find(k=>card.classList.contains(k)) || 'panel';
      const signature=kind+'|'+(card.dataset.project || card.querySelector('[data-action="configure"]')?.dataset.id || '')+'|'+title+'|'+(kind==='growth-panel'?section:kind==='panel'?options.view:'');
      const base='card-'+hash(signature), suffix=seen.get(base)||0;seen.set(base,suffix+1);
      const key=base+(suffix?'-'+suffix:'');
      const style=getComputedStyle(card);
      const wrap=document.createElement('div');wrap.className='layout-item';wrap.dataset.layoutKey=key;
      if(!['grid','flex'].includes(getComputedStyle(parent).display))wrap.dataset.layoutBlock='true';
      const entry={key,index,title,card,wrap,originalColumn:style.gridColumn};entries.push(entry);
      parent.insertBefore(wrap,card);wrap.append(card);card.classList.add('layout-card');
      if(editing){
        const tools=document.createElement('div');tools.className='layout-card-tools';
        for(const [value,label] of [['small','Smal'],['medium','Breed'],['large','Volle rij']]){const b=button(label,()=>update(entry,{width:value}));b.setAttribute('aria-pressed',String(prefs(entry).width===value));tools.append(b);}
        tools.append(button('Compact',()=>update(entry,{height:300})),button('Hoog',()=>update(entry,{height:600})),button('Automatisch',()=>update(entry,{height:0,width:'auto'})),button('Verbergen ×',()=>update(entry,{visible:false})));
        const group=()=>entries.filter(x=>x.wrap.parentElement===wrap.parentElement).sort((a,b)=>prefs(a).order-prefs(b).order);
        const move=direction=>{const items=group(),i=items.indexOf(entry),j=i+direction;if(j<0||j>=items.length)return;[items[i],items[j]]=[items[j],items[i]];items.forEach((x,order)=>{draft[x.key]={...prefs(x),order};});context.repaint();};
        tools.append(button('↑',()=>move(-1),'Verplaats '+title+' omhoog'),button('↓',()=>move(1),'Verplaats '+title+' omlaag'));
        card.prepend(tools);
        const handle=button('↘',()=>{},'Versleep de hoek om '+title+' te vergroten of verkleinen');handle.className='layout-resize-handle';handle.dataset.resizeKey=key;
        wrap.append(handle);wrap.classList.add('layout-editing');
      }
      apply(entry);
    });
    const toolbar=document.createElement('section');toolbar.className='layout-toolbar';
    const startEditing=()=>{draft=clone(context.saved);for(const entry of entries)draft[entry.key]={...prefs(entry)};editing=true;context.repaint();};
    const host=document.getElementById('layout-toggle-host');
    if(host){
      const toggle=button(editing?'Indeling bewerken':'Kaarten bewerken',()=>{if(editing)options.main.querySelector('.layout-toolbar')?.scrollIntoView({block:'start'});else startEditing();});
      toggle.setAttribute('aria-pressed',String(editing));
      const long=document.createElement('span');long.className='layout-toggle-long';long.textContent=toggle.textContent;
      const short=document.createElement('span');short.className='layout-toggle-short';short.textContent='Kaarten';toggle.replaceChildren(long,short);host.replaceChildren(toggle);
    }
    if(!editing && !host){toolbar.append(button('Kaarten bewerken',startEditing));}
    else if(editing) {
      const save=button('Indeling opslaan',async()=>{save.disabled=true;try{await context.save(clone(draft));editing=false;draft=null;context.repaint();context.notify('Indeling opgeslagen op je NAS. Je telefoon gebruikt dezelfde indeling.');}catch(error){save.disabled=false;context.notify(error.message,true);}});save.classList.add('primary');
      toolbar.append(save,button('Annuleren',()=>{editing=false;draft=null;context.repaint();}),button('Alles compact',()=>{for(const e of entries)draft[e.key]={...prefs(e),height:300,width:'small'};context.repaint();}));
      const help=document.createElement('p');help.textContent='Pak de rechteronderhoek vast. Kies breedte, verberg kaarten of verplaats ze met ↑ en ↓. Op telefoon passen de kaarten binnen het scherm; hoogte, zichtbaarheid en volgorde blijven gelijk.';toolbar.append(help);
      for(const entry of entries.filter(e=>!prefs(e).visible))toolbar.append(button('Terugzetten: '+entry.title,()=>update(entry,{visible:true})));
    }
    if(editing || !host)options.main.prepend(toolbar);
  }
  document.addEventListener('pointerdown',event=>{
    const handle=event.target.closest?.('[data-resize-key]');if(!handle||!editing)return;
    const entry=entries.find(e=>e.key===handle.dataset.resizeKey);if(!entry)return;
    const rect=entry.wrap.getBoundingClientRect();resizing={entry,pointer:event.pointerId,x:event.clientX,y:event.clientY,height:rect.height,width:rect.width,pref:{...prefs(entry)}};
    try{handle.setPointerCapture?.(event.pointerId);}catch{}event.preventDefault();
  });
  document.addEventListener('pointermove',event=>{
    if(!resizing||event.pointerId!==resizing.pointer)return;
    const r=resizing,delta=event.clientX-r.x;
    const widths=['small','medium','large'];let index=widths.indexOf(r.pref.width);if(index<0)index=r.entry.originalColumn.includes('-1')?2:r.entry.originalColumn.includes('2')?1:0;
    const width=Math.abs(delta)<60?r.pref.width:widths[Math.max(0,Math.min(2,index+Math.round(delta/Math.max(100,r.width/3))))];
    const height=Math.max(160,Math.min(1200,Math.round((r.height+event.clientY-r.y)/20)*20));
    draft[r.entry.key]={...r.pref,width,height};apply(r.entry);event.preventDefault();
  });
  document.addEventListener('pointerup',event=>{if(resizing&&event.pointerId===resizing.pointer){resizing=null;context.repaint();}});
  document.addEventListener('pointercancel',()=>{if(resizing){draft[resizing.entry.key]=resizing.pref;resizing=null;context.repaint();}});
  return {mount};
})();
