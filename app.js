const $ = id => document.getElementById(id);
const input = $('typing');
const words = 'river garden light morning cloud paper quiet stone music window forest train water bright campus learn build code focus time progress simple practice rhythm keyboard student book science nature green orange blue planet friend summer winter coffee language travel sound letter design system project field mountain valley ocean path bridge future balance change world small large fresh clear open close quick slow steady careful strong soft'.split(' ');
const extra = ['2026', '42!', 'hello,', 'why?', '3.14', 'ready:', 'yes;', '100%', '(note)', 'well-made'];
const modes = {normal:'Words', numbers:'Punctuation & numbers', weak:'Weak keys'};
let passage, start, timer, done, attempts, correctAttempts, previous, misses, chart;
let rows = readHistory();
function readHistory() {
  try {
    const data = JSON.parse(localStorage.getItem('keyflow-history') || '[]');
    return Array.isArray(data) ? data.filter(r => r && Number.isFinite(r.wpm) && Number.isFinite(r.accuracy)).slice(-100) : [];
  } catch { return []; }
}
function persist() {
  try { localStorage.setItem('keyflow-history', JSON.stringify(rows)); return true; }
  catch { return false; }
}
function makePassage() {
  let pool = words;
  if ($('mode').value === 'numbers') pool = [...words, ...extra, ...extra];
  if ($('mode').value === 'weak') {
    const counts = {};
    for (const r of rows) for (const [key, n] of Object.entries(r.misses || {})) counts[key] = (counts[key] || 0) + n;
    const keys = Object.keys(counts).sort((a,b) => counts[b]-counts[a]).slice(0,4);
    const filtered = [...words,...extra].filter(w => keys.some(k => w.includes(k)));
    if (filtered.length) pool = filtered;
  }
  return Array.from({length:500}, () => pool[Math.floor(Math.random()*pool.length)]).join(' ');
}
function render() {
  const typed = input.value;
  const offset = Math.max(0, Math.floor(typed.length/100)*100-30);
  $('passage').replaceChildren(...Array.from(passage.slice(offset,offset+180), (c,j) => {
    const i = j+offset, s = document.createElement('span');
    s.textContent = c;
    s.className = i < typed.length ? (typed[i] === c ? 'correct' : 'wrong') : i === typed.length ? 'current' : '';
    return s;
  }));
}
function elapsed() { return start === null ? 0 : Math.min(Number($('duration').value), (performance.now()-start)/1000); }
function update() {
  const seconds = elapsed(), duration = Number($('duration').value);
  const net = [...input.value].filter((c,i) => c === passage[i]).length;
  const m = metrics(net, attempts, seconds, correctAttempts);
  if (seconds < 1) m.wpm = 0;
  $('time').textContent = Math.max(0, Math.ceil(duration-seconds));
  $('wpm').textContent = m.wpm; $('accuracy').textContent = m.accuracy+'%';
  const pct = Math.min(100, seconds/duration*100);
  $('progress').firstElementChild.style.width = pct+'%'; $('progress').setAttribute('aria-valuenow', Math.round(pct));
  if (start !== null && seconds >= duration) finish(m, seconds);
  return m;
}
function finish(m, seconds) {
  if (done) return;
  done = true; clearInterval(timer); input.disabled = true;
  rows = [...rows, {...m, duration:Number($('duration').value), elapsed:seconds, mode:$('mode').value, date:new Date().toISOString(), misses:{...misses}}].slice(-100);
  $('completion').hidden=false; $('completion').textContent=`Session complete · ${m.wpm} WPM · ${m.accuracy}% accuracy. Select New test to practise again.`;
  $('status').textContent = persist() ? 'Test complete' : 'Complete · storage unavailable';
  history();
}
function heat() {
  const groups = ['1234567890','qwertyuiop','asdfghjkl','zxcvbnm',',.!?;:%()-',' '];
  $('heat').replaceChildren(...groups.map(group => {
    const row = document.createElement('div'); row.className='key-row';
    for (const k of group) {
      const s = document.createElement('span'); s.className='key'+(k===' '?' space':'');
      const count = misses[k] || 0;
      s.append(k===' '?'Space':k); const n=document.createElement('small'); n.textContent=count; s.append(n);
      if(count) s.style.background=`color-mix(in srgb, var(--bad) ${Math.min(75,15+count*10)}%, var(--panel))`;
      row.append(s);
    } return row;
  }));
  const top=Object.entries(misses).sort((a,b)=>b[1]-a[1]).slice(0,3);
  $('miss-summary').textContent=top.length?'Most missed: '+top.map(([k,n])=>`${k===' '?'Space':k} (${n})`).join(', '):'No missed keys yet.';
}
function drawFallback() {
  const c=$('chart'), ctx=c.getContext('2d'), w=c.clientWidth||300,h=c.clientHeight||220;
  c.width=w; c.height=h; const css=getComputedStyle(document.body);
  ctx.fillStyle=css.getPropertyValue('--muted'); ctx.font='12px system-ui';
  if(!rows.length){ctx.fillText('Complete a test to see your progress.',10,30);return;}
  const data=rows.slice(-20), max=Math.max(100,...data.map(r=>r.wpm));
  for(const [key,color] of [['wpm','--accent'],['accuracy','--bad']]){
    ctx.strokeStyle=css.getPropertyValue(color);ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=2;ctx.beginPath();
    data.forEach((r,i)=>{const x=24+i*(w-48)/Math.max(1,data.length-1),y=h-30-r[key]/(key==='accuracy'?100:max)*(h-60);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.stroke();
    data.forEach((r,i)=>{ctx.beginPath();ctx.arc(24+i*(w-48)/Math.max(1,data.length-1),h-30-r[key]/(key==='accuracy'?100:max)*(h-60),3,0,Math.PI*2);ctx.fill();});
    ctx.fillText(key==='wpm'?'WPM':'Accuracy %',key==='wpm'?10:90,15);
  }
  ctx.fillStyle=css.getPropertyValue('--muted');ctx.fillText('Oldest → newest',10,h-5);
}
function history() {
  const matching=rows.filter(r=>(r.mode||'normal')===$('mode').value && r.duration===Number($('duration').value));
  $('best').textContent=Math.max(0,...matching.map(r=>r.wpm));
  $('history').textContent=rows.length?`${rows.length} saved attempts · latest ${rows.at(-1).wpm} WPM`:'No completed attempts yet.';
  $('results').replaceChildren(...rows.slice(-10).reverse().map(r=>{
    const tr=document.createElement('tr');for(const value of [new Date(r.date).toLocaleString(),modes[r.mode]||'Words',`${r.duration}s`,r.wpm,`${r.accuracy}%`]){const td=document.createElement('td');td.textContent=value;tr.append(td);}return tr;
  }));
  if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=5;td.textContent='Your completed tests will appear here.';tr.append(td);$('results').append(tr);}
  if(window.Chart){
    chart?.destroy(); const data=rows.slice(-20), css=getComputedStyle(document.body), color=css.getPropertyValue('--muted');
    chart=new Chart($('chart'),{type:'line',data:{labels:data.map((_,i)=>rows.length-data.length+i+1),datasets:[{label:'WPM',data:data.map(r=>r.wpm),borderColor:css.getPropertyValue('--accent'),tension:.2},{label:'Accuracy %',data:data.map(r=>r.accuracy),borderColor:css.getPropertyValue('--bad'),yAxisID:'accuracy',tension:.2}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{labels:{color}}},scales:{x:{ticks:{color}},y:{beginAtZero:true,ticks:{color}},accuracy:{position:'right',min:0,max:100,ticks:{color},grid:{drawOnChartArea:false}}}}});
    $('chart-note').textContent='Last 20 attempts · speed and accuracy.';
  }else{drawFallback();$('chart-note').textContent='Offline chart · Chart.js loads when available.';}
}
function reset(focus=false) {
  $('completion').hidden=true;clearInterval(timer);start=null;done=false;attempts=correctAttempts=0;previous='';misses={};passage=makePassage();input.disabled=false;input.value='';$('status').textContent='Ready';render();update();heat();history();if(focus)input.focus();
}
input.addEventListener('beforeinput', e=>{
  if(done || (start!==null && elapsed()>=Number($('duration').value))){e.preventDefault();if(!done)update();return;}
  if(!['insertText','deleteContentBackward'].includes(e.inputType)||input.selectionStart!==input.value.length||input.selectionEnd!==input.value.length|| (e.inputType==='insertText' && (!e.data || !/^[ -~]$/.test(e.data)))) e.preventDefault();
});
for(const event of ['paste','drop'])input.addEventListener(event,e=>e.preventDefault());
input.addEventListener('input',()=>{
  if(done)return;if(start!==null && elapsed()>=Number($('duration').value)){input.value=previous;update();return;}const value=input.value;
  if(!value.startsWith(previous) && !previous.startsWith(value)){input.value=previous;return;}
  if(Math.abs(value.length-previous.length)>1 || value.length>passage.length){input.value=previous;return;}
  if(start===null && value.length){start=performance.now();timer=setInterval(update,100);$('status').textContent='Test running';}
  if(value.length>previous.length){const i=value.length-1;attempts++;if(value[i]===passage[i])correctAttempts++;else{const k=passage[i];misses[k]=(misses[k]||0)+1;}}
  previous=value;render();heat();const m=update();if(value.length===passage.length)finish(m,elapsed());
});
$('reset').onclick=()=>reset(true);$('duration').onchange=()=>reset();$('mode').onchange=()=>reset();
$('clear').onclick=()=>{if(confirm('Delete all saved attempts?')){rows=[];persist();history();}};
function theme(light){document.body.classList.toggle('light',light);$('theme').textContent=light?'Dark theme':'Light theme';$('theme').setAttribute('aria-pressed',String(light));}
$('theme').onclick=()=>{theme(!document.body.classList.contains('light'));try{localStorage.setItem('keyflow-theme',document.body.classList.contains('light')?'light':'dark');}catch{}history();};
try{theme(localStorage.getItem('keyflow-theme')==='light');}catch{}
document.addEventListener('keydown',e=>{if(e.key==='Escape')reset(true);});
$('chart-library').addEventListener('load',history);window.addEventListener('resize',()=>{if(!window.Chart)drawFallback();});reset();
$('export').onclick=()=>{
  if(!rows.length){$('history').textContent='Complete a test before exporting results.';return;}
  const csv=['Date,Mode,Duration (s),WPM,Accuracy (%)',...rows.map(r=>[r.date,r.mode,r.duration,r.wpm,r.accuracy].join(','))].join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  const a=document.createElement('a');a.href=url;a.download='keyflow-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
