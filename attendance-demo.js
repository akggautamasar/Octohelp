(()=>{'use strict';
const options=['Select Any','Present','Absent','Casual Leave','Earned Leave','Weekly Off','Medical Leave','Paid Holiday'];
// Entirely fictional April sample, with protected entries to demonstrate selective changes.
const initial=Array.from({length:30},(_,i)=>i===4?'Paid Holiday':i===11?'Weekly Off':i===21?'Earned Leave':i===10?'Casual Leave':i===16?'Absent':i===22?'Present':'Select Any');
const dates=initial.map((_,i)=>new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2026,3,i+1))));
let values=initial.slice(),history=null,review=null,mode='present',stage='idle',chosen=new Set(),applied=new Set();
const q=id=>document.getElementById(id),target=q('target'),filters=q('filters'),rows=q('demo-rows'),feedback=q('demo-feedback'),undo=q('undo'),apply=q('apply'),preview=q('preview'),selectPanel=q('select-panel'),reviewPanel=q('review-panel');
const controls=[];
for(const value of options){const opt=document.createElement('option');opt.value=value;opt.textContent=value;target.append(opt)}
target.value='Present';
for(let i=0;i<initial.length;i++){
 const row=document.createElement('tr'),num=document.createElement('td'),date=document.createElement('td'),hours=document.createElement('td'),field=document.createElement('td'),select=document.createElement('select');
 num.textContent=String(i+1);date.textContent=dates[i];hours.textContent='—';select.className='sample-select';select.setAttribute('aria-label','Date Flag for '+dates[i]);
 for(const value of options){const opt=document.createElement('option');opt.value=value;opt.textContent=value;select.append(opt)}
 select.addEventListener('change',()=>{if(values[i]===select.value)return;history=values.slice();values[i]=select.value;applied=new Set([i]);invalidate();render('Sample dropdown changed manually. Review again before applying.');});
 field.append(select);row.append(num,date,hours,field);rows.append(row);controls.push({row,select});
}
function status(message,done=false){feedback.textContent=message;feedback.classList.toggle('done',done)}
function openPopup(open){q('demo-popup').hidden=!open;q('portal-layout').classList.toggle('popup-hidden',!open);q('demo-open').setAttribute('aria-expanded',String(open))}
function proposed(){return values.map(v=>chosen.has(v)?target.value:v)}
function counts(){return options.map(value=>({value,count:values.filter(v=>v===value).length})).filter(item=>item.count>0)}
function invalidate(){review=null;if(stage==='review')stage='select'}
function syncFilters(){filters.replaceChildren();for(const {value,count} of counts()){const label=document.createElement('label'),input=document.createElement('input'),badge=document.createElement('small');input.type='checkbox';input.value=value;input.checked=chosen.has(value);badge.textContent=String(count);input.addEventListener('change',()=>{if(input.checked)chosen.add(value);else chosen.delete(value);invalidate();render();});label.append(input,document.createTextNode(value),badge);filters.append(label)}}
function render(message,done=false){const next=proposed(),n=values.filter((v,i)=>v!==next[i]).length,matching=values.filter(v=>chosen.has(v)).length;
 controls.forEach(({row,select},i)=>{select.value=values[i];row.dataset.change=stage!=='idle'&&next[i]!==values[i]?'yes':'no';row.dataset.applied=applied.has(i)?'yes':'no'});
 q('portal-count').textContent=values.filter(v=>v==='Present').length+' / 30 Present';
 selectPanel.hidden=stage==='idle';reviewPanel.hidden=stage!=='review';q('target-wrap').hidden=mode==='present';
 q('select-title').textContent='Replace these statuses with '+target.value;
 q('selected-count').textContent=matching+' dropdown(s) selected for replacement · '+n+' to update.';
 preview.disabled=matching===0;undo.disabled=history===null;
 syncFilters();
 if(stage==='review')renderReview();else apply.disabled=true;
 if(message)status(message,done);else if(stage==='select')status('Choose the current statuses you want to change.');else if(stage==='review')status('Review every affected dropdown, then Apply or Cancel.');
}
function renderReview(){if(!review)return;const search=q('review-search').value.trim().toLowerCase(),filter=q('review-filter').value,body=q('review-rows');body.replaceChildren();
 const matching=review.rows,changes=matching.filter(r=>r.from!==r.to).length;
 q('review-title').textContent='Review: selected statuses → '+review.target;
 q('review-count').textContent=matching.length+' matching dropdown(s) · '+changes+' to update · '+(matching.length-changes)+' already correct. No automatic saving.';
 const shown=matching.filter(r=>(filter==='all'||(filter==='changes'&&r.from!==r.to)||(filter==='correct'&&r.from===r.to))&&(!search||[String(r.i+1),dates[r.i],r.from,r.to].join(' ').toLowerCase().includes(search)));
 for(const item of shown){const tr=document.createElement('tr'),label=document.createElement('td'),detail=document.createElement('small'),from=document.createElement('td'),to=document.createElement('td');label.textContent=String(item.i+1);detail.textContent=dates[item.i]+(item.from===item.to?' · Already correct':' · Ready to update');label.append(detail);from.textContent=item.from;to.textContent=item.to;tr.append(label,from,to);body.append(tr)}
 q('visible-count').textContent='Showing '+shown.length+' of '+matching.length+' row(s). Scroll inside the table.';
 apply.disabled=changes===0;
}
function begin(newMode){mode=newMode;stage='select';review=null;chosen.clear();applied.clear();target.value='Present';openPopup(true);render()}
function idle(message,done=false){stage='idle';review=null;chosen.clear();render(message,done)}
function reset(){values=initial.slice();history=null;review=null;applied.clear();chosen.clear();target.value='Present';mode='present';stage='idle';openPopup(true);render('Attendance tools ready. Review changes before saving.')}
q('demo-open').addEventListener('click',()=>openPopup(q('demo-popup').hidden));
q('demo-close').addEventListener('click',()=>{openPopup(false);q('demo-open').focus()});
q('mark-present').addEventListener('click',()=>begin('present'));
q('scan').addEventListener('click',()=>begin('generic'));
target.addEventListener('change',()=>{invalidate();render()});
q('select-all').addEventListener('click',()=>{chosen=new Set(counts().map(x=>x.value));invalidate();render()});
q('clear').addEventListener('click',()=>{chosen.clear();invalidate();render()});
q('cancel-selection').addEventListener('click',()=>idle('Selection cancelled. No dropdowns changed.'));
q('cancel-review').addEventListener('click',()=>{stage='select';review=null;render('Preview cancelled. No dropdowns changed.')});
preview.addEventListener('click',()=>{const matching=values.flatMap((v,i)=>chosen.has(v)?[{i,from:v,to:target.value}]:[]);if(!matching.length)return;review={target:target.value,rows:matching,snapshot:values.slice()};stage='review';q('review-search').value='';q('review-filter').value='all';render();});
q('review-search').addEventListener('input',renderReview);q('review-filter').addEventListener('change',renderReview);
apply.addEventListener('click',()=>{if(!review||stage!=='review')return;if(review.snapshot.some((v,i)=>v!==values[i])){invalidate();render('Sample values changed. Please preview again.');return}const changes=review.rows.filter(r=>r.from!==r.to);if(!changes.length)return;history=values.slice();applied=new Set(changes.map(r=>r.i));for(const item of changes)values[item.i]=item.to;idle('Updated '+changes.length+' dropdown(s). Verify before manually saving. Practice only. Nothing saved.',true)});
undo.addEventListener('click',()=>{if(!history)return;values=history.slice();history=null;applied.clear();idle('Previous dropdown values restored.',true)});
q('reset').addEventListener('click',reset);
q('try-example').addEventListener('click',()=>{reset();begin('present');chosen.add('Select Any');render('Example: Select Any is selected. Preview changes to keep all other statuses untouched.');preview.focus()});
reset();
})();
