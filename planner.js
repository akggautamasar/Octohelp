/* A standalone sample planner. No extension permissions, storage or portal access. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const labels = {P:'Present', CL:'Casual Leave', EL:'Earned Leave', WO:'Weekly Off', Other:'Other leave'};
  const short = {P:'Present', CL:'CL', EL:'EL', WO:'Off', Other:'Other'};
  const weekdays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const tabs = all('[data-tab]');
  const dialog = get('editor');
  const currency = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
  const monthLabel = new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric',timeZone:'UTC'});
  const plans = new Map();
  let date = new Date(Date.UTC(2026,11,1));
  let mode = 'CL', anchor = null, tab = 'attendance', focusDay = null;
  const monthName = () => monthLabel.format(date);
  const monthKey = () => date.valueOf();
  const sunday = day => (date.getUTCDay()+day-1)%7===0;
  const state = () => {
    if (!plans.has(monthKey())) {
      const length = new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
      const days = Array.from({length},(_,i)=>sunday(i+1)?'WO':'P');
      if (date.getUTCFullYear()===2026 && date.getUTCMonth()===11) {
        days[2]='CL';days[3]='CL';days[14]='EL';days[15]='EL';days[16]='EL';
      }
      plans.set(monthKey(),{days,off:true,manual:null});
    }
    return plans.get(monthKey());
  };
  function totals() {
    const counts = {P:0,CL:0,EL:0,WO:0,Other:0};
    for (const code of state().days) counts[code]++;
    const raw = counts.P + counts.CL + counts.WO;
    return {counts,raw,suggested:Math.min(30,raw)};
  }
  function el(name,text,cls='') {
    const e=document.createElement(name);e.textContent=text;e.className=cls;return e;
  }
  function calendar(root,editable) {
    const frag=document.createDocumentFragment();
    weekdays.forEach(w=>frag.append(el('span',w,'weekday')));
    const offset=(date.getUTCDay()+6)%7;
    state().days.forEach((code,index)=>{
      const day=index+1;
      const cell=el('button',day);
      cell.dataset.day=day;
      cell.dataset.s=code;
      cell.dataset.label=labels[code];
      cell.setAttribute('aria-label',day+' '+monthName()+', '+labels[code]);
      if(day===1)cell.style.gridColumnStart=String(offset+1);
      if(editable && (day===anchor || day===focusDay))cell.classList.add('selected');
      cell.onclick=()=>editable?pick(day):open('attendance',day);
      frag.append(cell);
    });
    root.replaceChildren(frag);
  }
  function legend(root,counts) {
    root.replaceChildren();
    for (const [code,n] of Object.entries(counts)) {
      if(code==='Other' && n===0)continue;
      const part=el('span',code==='WO'?'Weekly Off':short[code]);
      part.dataset.s=code;part.title=labels[code];
      part.append(el('b',n));root.append(part);
    }
  }
  function summary() {
    const {counts,raw,suggested}=totals();
    const days=state().manual??suggested;
    get('mini-days').textContent=days+' payable days'+(state().manual!=null?' · adjusted':raw>30?' · capped':' × ₹40');
    get('mini-amount').textContent=currency.format(days*40);
    const math=get('math');math.replaceChildren();
    for (const [key,n] of Object.entries(counts)) {
      const paid=['P','CL','WO'].includes(key);
      const row=el('div',labels[key]+(paid?'':' · excluded'));
      row.append(el('b',n));math.append(row);
    }
    const total=el('div','Suggested days'+(raw>30?' (capped from '+raw+')':''));
    total.append(el('b',suggested));math.append(total);
    get('final').value=days;
    get('amount').textContent=currency.format(days*40);
    get('use-suggestion').disabled=state().manual==null;
    get('continue').disabled=false;
    legend(get('breakdown'),counts);
    legend(get('edit-counts'),counts);
  }
  function explain(text) {
    get('instruction').textContent=text || (anchor!==null?
      'Range starts on '+anchor+'. Choose the last date for '+labels[mode]+'.':
      get('range').checked?'Pick the first and last dates for '+labels[mode]+'. Leave ranges skip weekly offs.':
      'Select a date for '+labels[mode]+'. Choose Present to clear leave.');
  }
  function render(note) {
    get('month-label').textContent=get('edit-month').textContent=monthName();
    get('sundays').checked=state().off;
    get('attendance').hidden=tab!=='attendance';
    get('hma').hidden=tab!=='hma';
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
    all('#modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.s===mode)));
    get('continue').firstChild.textContent=tab==='attendance'?'Review HMA ':'Done ';
    calendar(get('mini'),false);
    calendar(get('full'),true);
    explain(note);summary();
  }
  function pick(day) {
    const s=state(), range=get('range').checked;
    focusDay=null;
    if(range && anchor==null) {
      anchor=day;render();
    } else {
      const start=Math.min(anchor??day,day),end=Math.max(anchor??day,day);
      let skipped=0;
      for(let n=start;n<=end;n++) {
        if(s.days[n-1]==='WO' && mode!=='WO' && (range||mode!=='P')){skipped++;continue;}
        s.days[n-1]=mode;
      }
      if(end-start+1>skipped)s.manual=null;
      s.off=s.days.every((v,i)=>!sunday(i+1)||v==='WO');
      anchor=null;focusDay=day;
      render(skipped && start===end?'Weekly Off kept. Select Present for a working day first.':
        labels[mode]+' · '+(start===end?'Day '+start:'Days '+start+'–'+end)+(skipped?' · Kept '+skipped+(skipped===1?' weekly off.':' weekly offs.'):'.'));
    }
    get('full').querySelector('[data-day="'+day+'"]').focus({preventScroll:true});
  }
  function shift(delta) {
    date.setUTCMonth(date.getUTCMonth()+delta);
    anchor=focusDay=null;
    render();
  }
  function switchTab(next) {
    tab=next;anchor=focusDay=null;render();
  }
  let opener=null,openedDay=null;
  function open(next,day=null) {
    opener=document.activeElement;openedDay=day;
    tab=next;anchor=null;focusDay=day;
    get('range').checked=false;mode='CL';
    render(day?'Day '+day+' is '+labels[state().days[day-1]]+'. Choose a status, then tap the date.':null);
    dialog.showModal();
    dialog.scrollTop=0;
    if(day)get('full').querySelector('[data-day="'+day+'"]').focus({preventScroll:true});
  }
  for(const key of Object.keys(labels)) {
    const b=el('button',short[key]);b.dataset.s=key;b.title=labels[key];
    b.setAttribute('aria-label',labels[key]);
    b.onclick=()=>{mode=key;anchor=null;render();};
    get('modes').append(b);
  }
  get('range').onchange=()=>{anchor=focusDay=null;render();};
  get('sundays').onchange=e=>{
    const s=state();s.off=e.target.checked;
    s.days.forEach((v,i)=>{if(sunday(i+1) && (v==='WO'||v==='P'))s.days[i]=s.off?'WO':'P';});
    s.manual=anchor=focusDay=null;render('Sunday entries updated. Existing leave was kept.');
  };
  get('reset-month').onclick=()=>{
    plans.delete(monthKey());anchor=focusDay=null;mode='CL';get('range').checked=false;render('Sample month restored.');
  };
  get('final').oninput=e=>{
    const v=e.target.value;
    const ok=/^(?:[0-9]|[12][0-9]|30)$/.test(v);
    get('continue').disabled=!ok;
    get('use-suggestion').disabled=false;
    get('amount').textContent=ok?currency.format(Number(v)*40):'Enter 0–30';
    if(ok){
      state().manual=Number(v);
      get('mini-days').textContent=v+' payable days · adjusted';
      get('mini-amount').textContent=currency.format(Number(v)*40);
    }
  };
  get('use-suggestion').onclick=()=>{state().manual=null;summary();};
  get('continue').onclick=()=>{if(tab==='hma')dialog.close();else switchTab('hma');};
  get('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    const toFocus=openedDay?get('mini').querySelector('[data-day="'+openedDay+'"]')||get('previous'):opener;
    toFocus?.focus({preventScroll:true});
  });
  tabs.forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
  all('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));
  for(const id of ['previous','back-month'])get(id).onclick=()=>shift(-1);
  for(const id of ['next','forward-month'])get(id).onclick=()=>shift(1);
  function menu(on) {
    get('menu').setAttribute('aria-expanded',String(on));
    get('navigation').classList.toggle('open',on);
  }
  get('menu').onclick=()=>menu(!get('navigation').classList.contains('open'));
  document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);});
  render();
})();
