const menu=document.querySelector('.menu'),links=document.querySelector('#links');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));links.classList.toggle('open',open);menu.textContent=open?'Cerrar':'Menú'});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');links.classList.remove('open');menu.textContent='Menú'}));

/* Independent, browser-local event management demonstration. */
(() => {
  const root = document.querySelector('#ops-demo');
  if (!root) return;
  const el = id => document.getElementById(id);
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
  ].map(item => ({...item,history:[{label:'Evento registrado',time:item.age===0?'Hoy':`Hace ${item.age} días`},...(item.status==='Pendiente'?[]:[{label:'Estado: '+item.status,time:'Historial de ejemplo'}])]}));
  const org=el('ops-org'), search=el('ops-search'), priority=el('ops-priority'), status=el('ops-status');
  let selected='EV-101', seq=300;
  const priorities=['Alta','Media','Baja'];
  const slug=s=>s.toLowerCase();
  const scoped=()=>events.filter(e=>e.org===org.value);
  const visible=()=>scoped().filter(e=>(!priority.value||e.priority===priority.value)&&(!status.value||e.status===status.value)&&(!search.value.trim()||[e.title,e.id,e.zone].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())));
  function message(t){el('ops-message').textContent=t}
  function render(){
    const all=scoped(),list=visible();
    el('ops-total').textContent=all.length;
    el('ops-pending').textContent=all.filter(e=>e.status==='Pendiente').length;
    el('ops-classified').textContent=all.filter(e=>['Confirmado','Descartado'].includes(e.status)).length;
    el('ops-expired').textContent=all.filter(e=>e.status==='Vencido').length;
    el('ops-chart').innerHTML=priorities.map(p=>{const n=all.filter(e=>e.priority===p).length;return `<div class="ops-bar-row"><span>${p}</span><div class="ops-bar-track"><i class="${slug(p)}" style="width:${all.length?n/all.length*100:0}%"></i></div><b>${n}</b></div>`}).join('');
    if(!list.some(e=>e.id===selected))selected=list[0]?.id||null;
    el('ops-list').innerHTML=list.length?list.map(e=>`<button type="button" class="ops-event ${e.id===selected?'selected':''}" aria-pressed="${e.id===selected}" data-event="${e.id}"><div class="ops-event-top"><span class="ops-id">${e.id} · ${e.zone}</span><span class="ops-priority ${slug(e.priority)}">${e.priority}</span></div><strong>${e.title}</strong><div class="ops-event-bottom"><span class="ops-state ${slug(e.status)}">${e.status}</span><span>${e.age?'Hace '+e.age+' d':'Hoy'}</span></div></button>`).join(''):'<p class="ops-empty">No hay eventos con estos filtros.</p>';
    const event=list.find(e=>e.id===selected);
    el('ops-detail').innerHTML=event?`<div class="ops-detail-head"><span class="ops-id">${event.id} · ${event.zone}</span><span class="ops-state ${slug(event.status)}">${event.status}</span></div><h4>${event.title}</h4><p>${event.description}</p><div class="ops-detail-meta"><span>Prioridad <b>${event.priority}</b></span><span>Antigüedad <b>${event.age?event.age+' días':'Hoy'}</b></span></div>${event.status==='Pendiente'?'<div class="ops-actions"><button type="button" class="ops-button primary-action" data-classify="Confirmado">Confirmar evento</button><button type="button" class="ops-button" data-classify="Descartado">Descartar</button></div>':''}<h5>Historial del evento</h5><ol class="ops-history">${event.history.map(h=>`<li><b>${h.label}</b><span>${h.time}</span></li>`).join('')}</ol>`:'<p class="ops-empty">Seleccioná un evento para consultar el detalle.</p>';
  }
  [org,priority,status].forEach(x=>x.addEventListener('change',()=>{message('');render()}));
  search.addEventListener('input',()=>{message('');render()});
  el('ops-list').addEventListener('click',e=>{const row=e.target.closest('[data-event]');if(row){selected=row.dataset.event;render();el('ops-list').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})}});
  el('ops-detail').addEventListener('click',e=>{const button=e.target.closest('[data-classify]');const event=scoped().find(x=>x.id===selected);if(!button||!event||event.status!=='Pendiente')return;event.status=button.dataset.classify;event.history.push({label:'Estado: '+event.status,time:'Ahora · Operador demo'});render();message(event.id+' · '+event.status)});
  el('ops-generate').addEventListener('click',()=>{const item={id:'EV-'+(++seq),org:org.value,title:'Nueva actividad detectada',zone:'Zona '+org.value+'1',priority:priorities[(seq-301)%3],age:0,status:'Pendiente',description:'Una detección simulada ingresó a la bandeja de eventos para su clasificación.',history:[{label:'Evento registrado',time:'Ahora · Motor de ejemplo'}]};events.unshift(item);selected=item.id;priority.value='';status.value='';search.value='';render();message(item.id+' · Nuevo evento de ejemplo registrado.')});
  el('ops-expire').addEventListener('click',()=>{const due=scoped().filter(e=>e.age>=7&&e.status==='Pendiente');due.forEach(e=>{e.status='Vencido';e.history.push({label:'Vencimiento automático',time:'Ahora · Regla de ejemplo'})});render();message(due.length?due.length+' '+(due.length===1?'alerta pasó':'alertas pasaron')+' al estado Vencido.':'No hay alertas pendientes que cumplan la regla.')});
  render();
})();
