const isEnglish = document.documentElement.lang === 'en';
const menu = document.querySelector('.menu'), links = document.querySelector('#links');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', isEnglish ? (open ? 'Close navigation' : 'Open navigation') : (open ? 'Cerrar navegación' : 'Abrir navegación'));
  links.classList.toggle('open', open);
  menu.textContent = isEnglish ? (open ? 'Close' : 'Menu') : (open ? 'Cerrar' : 'Menú');
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false); menu.focus();
  }
});
function revealHash(hash = location.hash) {
  if (!hash || hash.length < 2) return;
  let id;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
  const target = document.getElementById(id);
  if (!target) return;
  for (let element = target; element; element = element.parentElement) {
    if (element.tagName === 'DETAILS') element.open = true;
  }
}
function updateLanguageLinks() {
  document.querySelectorAll('.language-switch a').forEach(a => {
    a.href = (a.hreflang === 'en' ? '/en/' : '/') + location.hash;
  });
}
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => revealHash(a.hash)));
window.addEventListener('hashchange', () => { revealHash(); updateLanguageLinks(); });
revealHash(); updateLanguageLinks();
document.querySelectorAll('.video-disclosure').forEach(d => d.addEventListener('toggle', () => {
  if (!d.open) d.querySelector('video')?.pause();
}));

/* Independent, browser-local event management demonstration. */
(() => {
  const root = document.querySelector('#ops-demo');
  if (!root) return;
  const el = id => document.getElementById(id);
  // Display localization is separate from stable filter and CSS state values.
  const en = {
    'Alta':'High','Media':'Medium','Baja':'Low','Pendiente':'Pending','Confirmado':'Confirmed','Descartado':'Dismissed','Vencido':'Expired',
    'Movimiento detectado':'Movement detected','Cambio en el entorno':'Environmental change','Actividad fuera de patrón':'Unusual activity','Actividad habitual':'Routine activity','Variación de iluminación':'Lighting variation','Evento histórico':'Historical event','Nueva actividad detectada':'New activity detected',
    'Se detectó actividad en una zona de circulación. El evento queda disponible para que el operador analice el contexto.':'Activity was detected in a circulation area. The event is available for the operator to assess the context.',
    'El análisis de escena detectó una variación en el entorno. Se registró un evento para su clasificación.':'Scene analysis detected an environmental change. An event was recorded for classification.',
    'Evento histórico pendiente de resolución, sujeto a las reglas de vencimiento del ciclo de vida.':'Historical event awaiting resolution, subject to the lifecycle expiry rules.',
    'La actividad fue clasificada y quedó registrada como evento confirmado.':'The activity was classified and recorded as a confirmed event.',
    'La variación se clasificó como evento descartado.':'The variation was classified as a dismissed event.',
    'Evento cerrado por antigüedad sin clasificación manual.':'Event closed due to age without manual classification.',
    'Se registró un cambio de escena que requiere clasificación.':'A scene change requiring classification was recorded.',
    'Alerta histórica sin clasificación manual.':'Historical alert without manual classification.',
    'Evento clasificado y registrado en el historial.':'Event classified and recorded in the history.',
    'Una detección simulada ingresó a la bandeja de eventos para su clasificación.':'A simulated detection entered the event inbox for classification.',
    'Evento registrado':'Event recorded','Historial de ejemplo':'Sample history','Hoy':'Today','Vencimiento automático':'Automatic expiry',
    'Ahora · Operador demo':'Now · Demo operator','Ahora · Motor de ejemplo':'Now · Sample engine','Ahora · Regla de ejemplo':'Now · Sample rule',
    'No hay eventos con estos filtros.':'No events match these filters.',
    'Seleccioná un evento para consultar el detalle.':'Select an event to review its details.',
    'Prioridad':'Priority','Antigüedad':'Age','Confirmar evento':'Confirm event','Descartar':'Dismiss','Historial del evento':'Event history',
    'No hay alertas pendientes que cumplan la regla.':'No pending alerts match the rule.',
    'Nuevo evento de ejemplo registrado.':'New sample event recorded.'
  };
  const t = value => isEnglish ? (en[value] ?? value) : value;
  const state = value => (isEnglish ? 'Status: ' : 'Estado: ') + t(value);
  const zone = value => isEnglish ? value.replace(/^Zona /, 'Zone ') : value;
  const ago = (n, short=false) => n === 0 ? t('Hoy') : isEnglish ? (short ? n+'d ago' : n+(n===1?' day ago':' days ago')) : (short?'Hace '+n+' d':'Hace '+n+' días');
  const ageLabel = n => n === 0 ? t('Hoy') : isEnglish ? n+(n===1?' day':' days') : n+(n===1?' día':' días');

  const events = [
    {id:'EV-101',org:'A',title:'Movimiento detectado',zone:'Zona A1',priority:'Alta',age:0,status:'Pendiente',description:'Se detectó actividad en una zona de circulación. El evento queda disponible para que el operador analice el contexto.'},
    {id:'EV-102',org:'A',title:'Cambio en el entorno',zone:'Zona A2',priority:'Media',age:1,status:'Pendiente',description:'El análisis de escena detectó una variación en el entorno. Se registró un evento para su clasificación.'},
    {id:'EV-103',org:'A',title:'Actividad fuera de patrón',zone:'Zona A3',priority:'Alta',age:8,status:'Pendiente',description:'Evento histórico pendiente de resolución, sujeto a las reglas de vencimiento del ciclo de vida.'},
    {id:'EV-104',org:'A',title:'Actividad habitual',zone:'Zona A2',priority:'Baja',age:2,status:'Confirmado',description:'La actividad fue clasificada y quedó registrada como evento confirmado.'},
    {id:'EV-105',org:'A',title:'Variación de iluminación',zone:'Zona A1',priority:'Baja',age:3,status:'Descartado',description:'La variación se clasificó como evento descartado.'},
    {id:'EV-106',org:'A',title:'Evento histórico',zone:'Zona A3',priority:'Media',age:9,status:'Vencido',description:'Evento cerrado por antigüedad sin clasificación manual.'},
    {id:'EV-201',org:'B',title:'Cambio en el entorno',zone:'Zona B1',priority:'Media',age:0,status:'Pendiente',description:'Se registró un cambio de escena que requiere clasificación.'},
    {id:'EV-202',org:'B',title:'Movimiento detectado',zone:'Zona B2',priority:'Alta',age:7,status:'Pendiente',description:'Alerta histórica sin clasificación manual.'},
    {id:'EV-203',org:'B',title:'Actividad habitual',zone:'Zona B1',priority:'Baja',age:1,status:'Confirmado',description:'Evento clasificado y registrado en el historial.'}
  ].map(item => ({...item,history:[{label:t('Evento registrado'),time:ago(item.age)},...(item.status==='Pendiente'?[]:[{label:state(item.status),time:t('Historial de ejemplo')}])]}));
  const org=el('ops-org'), search=el('ops-search'), priority=el('ops-priority'), status=el('ops-status');
  let selected='EV-101', seq=300;
  const priorities=['Alta','Media','Baja'];
  const slug=s=>s.toLowerCase();
  const scoped=()=>events.filter(e=>e.org===org.value);
  const visible=()=>scoped().filter(e=>(!priority.value||e.priority===priority.value)&&(!status.value||e.status===status.value)&&(!search.value.trim()||[t(e.title),e.id,zone(e.zone)].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())));
  function message(t){el('ops-message').textContent=t}
  function render(){
    const all=scoped(),list=visible();
    el('ops-total').textContent=all.length;
    el('ops-pending').textContent=all.filter(e=>e.status==='Pendiente').length;
    el('ops-classified').textContent=all.filter(e=>['Confirmado','Descartado'].includes(e.status)).length;
    el('ops-expired').textContent=all.filter(e=>e.status==='Vencido').length;
    el('ops-chart').innerHTML=priorities.map(p=>{const n=all.filter(e=>e.priority===p).length;return `<div class="ops-bar-row"><span>${t(p)}</span><div class="ops-bar-track"><i class="${slug(p)}" style="width:${all.length?n/all.length*100:0}%"></i></div><b>${n}</b></div>`}).join('');
    if(!list.some(e=>e.id===selected))selected=list[0]?.id||null;
    el('ops-list').innerHTML=list.length?list.map(e=>`<button type="button" class="ops-event ${e.id===selected?'selected':''}" aria-pressed="${e.id===selected}" data-event="${e.id}"><div class="ops-event-top"><span class="ops-id">${e.id} · ${zone(e.zone)}</span><span class="ops-priority ${slug(e.priority)}">${t(e.priority)}</span></div><strong>${t(e.title)}</strong><div class="ops-event-bottom"><span class="ops-state ${slug(e.status)}">${t(e.status)}</span><span>${ago(e.age,true)}</span></div></button>`).join(''):`<p class="ops-empty">${t('No hay eventos con estos filtros.')}</p>`;
    const event=list.find(e=>e.id===selected);
    el('ops-detail').innerHTML=event?`<div class="ops-detail-head"><span class="ops-id">${event.id} · ${zone(event.zone)}</span><span class="ops-state ${slug(event.status)}">${t(event.status)}</span></div><h4>${t(event.title)}</h4><p>${t(event.description)}</p><div class="ops-detail-meta"><span>${t('Prioridad')} <b>${t(event.priority)}</b></span><span>${t('Antigüedad')} <b>${ageLabel(event.age)}</b></span></div>${event.status==='Pendiente'?`<div class="ops-actions"><button type="button" class="ops-button primary-action" data-classify="Confirmado">${t('Confirmar evento')}</button><button type="button" class="ops-button" data-classify="Descartado">${t('Descartar')}</button></div>`:''}<h5>${t('Historial del evento')}</h5><ol class="ops-history">${event.history.map(h=>`<li><b>${h.label}</b><span>${h.time}</span></li>`).join('')}</ol>`:`<p class="ops-empty">${t('Seleccioná un evento para consultar el detalle.')}</p>`;
  }
  [org,priority,status].forEach(x=>x.addEventListener('change',()=>{message('');render()}));
  search.addEventListener('input',()=>{message('');render()});
  el('ops-list').addEventListener('click',e=>{const row=e.target.closest('[data-event]');if(row){selected=row.dataset.event;render();el('ops-list').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})}});
  el('ops-detail').addEventListener('click',e=>{const button=e.target.closest('[data-classify]');const event=scoped().find(x=>x.id===selected);if(!button||!event||event.status!=='Pendiente')return;event.status=button.dataset.classify;event.history.push({label:state(event.status),time:t('Ahora · Operador demo')});render();message(event.id+' · '+t(event.status))});
  el('ops-generate').addEventListener('click',()=>{const item={id:'EV-'+(++seq),org:org.value,title:'Nueva actividad detectada',zone:'Zona '+org.value+'1',priority:priorities[(seq-301)%3],age:0,status:'Pendiente',description:'Una detección simulada ingresó a la bandeja de eventos para su clasificación.',history:[{label:t('Evento registrado'),time:t('Ahora · Motor de ejemplo')}]};events.unshift(item);selected=item.id;priority.value='';status.value='';search.value='';render();message(item.id+' · '+t('Nuevo evento de ejemplo registrado.'))});
  el('ops-expire').addEventListener('click',()=>{const due=scoped().filter(e=>e.age>=7&&e.status==='Pendiente');due.forEach(e=>{e.status='Vencido';e.history.push({label:t('Vencimiento automático'),time:t('Ahora · Regla de ejemplo')})});render();message(due.length?(isEnglish ? due.length+(due.length===1?' alert moved':' alerts moved')+' to Expired.' : due.length+' '+(due.length===1?'alerta pasó':'alertas pasaron')+' al estado Vencido.'):t('No hay alertas pendientes que cumplan la regla.'))});
  render();
})();
