const $ = id => document.getElementById(id);
const input = $('typing');
const words = 'river garden light morning cloud paper quiet stone music window forest train water bright campus learn build code focus time progress simple practice rhythm keyboard student book science nature green orange blue planet friend summer winter coffee language travel sound letter design system project field mountain valley ocean path bridge future balance change world small large fresh clear open close quick slow steady careful strong soft'.split(' ');
const extra = ['2026', '42!', 'hello,', 'why?', '3.14', 'ready:', 'yes;', '100%', '(note)', 'well-made'];
const modes = {normal:'Words', numbers:'Punctuation & numbers', weak:'Weak keys', code:'Code syntax', precision:'Precision words', quotes:'Sentences', digits:'Digits', home:'Home row',upper:'Capital letters',tech:'Tech vocabulary'};
let game="free", chain=0, bestChain=0;
let passage, start, timer, done, attempts, correctAttempts, previous, misses, chart;
let rows = readHistory();
const challenges = [
 ['01','Quick draw','15 seconds · 35 WPM','normal',15,35,85],
 ['02','Clean sweep','30 seconds · 98% accuracy','normal',30,15,98],
 ['03','Syntax sprint','30 seconds · code · 25 WPM','code',30,25,90],
 ['04','Marathon','60 seconds · 40 WPM','normal',60,40,90],
 ['05','Precision lab','30 seconds · 95% accuracy','precision',30,20,95],
 ['06','Key repair','30 seconds · weak keys · 90% accuracy','weak',30,15,90],
 ['07','Number crunch','15 seconds · 25 WPM · 90% accuracy','digits',15,25,90],
 ['08','Home base','30 seconds · 20 WPM · 95% accuracy','home',30,20,95],
 ['09','Story mode','60 seconds · 35 WPM · 95% accuracy','quotes',60,35,95],
 ['10','Symbol storm','30 seconds · 35 WPM · 90% accuracy','numbers',30,35,90],
 ['11','Code marathon','120 seconds · 30 WPM · 90% accuracy','code',120,30,90],
 ['12','Velocity','15 seconds · 60 WPM · 95% accuracy','normal',15,60,95],
 ['13','Iron fingers','120 seconds · 45 WPM · 95% accuracy','normal',120,45,95],
 ['14','Flawless','30 seconds · 25 WPM · 100% accuracy','normal',30,25,100],
 ['15','Word wizard','60 seconds · 40 WPM · 95% accuracy','precision',60,40,95],
 ['16','Shift master','30 seconds · 30 WPM · 95% accuracy','upper',30,30,95],
 ['17','Tech talk','60 seconds · 35 WPM · 95% accuracy','tech',60,35,95],
 ['18','Digital dash','30 seconds · 40 WPM · 95% accuracy','digits',30,40,95],
 ['19','Quiet precision','60 seconds · 25 WPM · 99% accuracy','quotes',60,25,99],
 ['20','Home champion','60 seconds · 35 WPM · 98% accuracy','home',60,35,98]
];
function qualifies(r,c){return r.mode===c[3] && r.duration===c[4] && r.wpm>=c[5] && r.accuracy>=c[6];}
function progression(){
 const xp=rows.reduce((sum,r)=>sum+Math.round(r.wpm*r.accuracy/100),0);
 const level=1+Math.floor(xp/150), ranks=['Rookie','Cadet','Operator','Specialist','Ace','Flow master'];
 $('rank-name').textContent=`Level ${level} · ${ranks[Math.min(level-1,ranks.length-1)]}`;
 $('xp-label').textContent=`${xp} XP · ${rows.length} rounds`;
 $('xp-fill').style.width=(xp%150)/150*100+'%'; $('rank-next').textContent=`${150-xp%150} XP to next level`;
 $('challenge-list').replaceChildren(...challenges.map(c=>{const b=document.createElement('button');b.className='challenge';const won=rows.some(r=>qualifies(r,c));for(const [tag,t] of [['small',c[0]+' / '+(won?'COMPLETE':'MISSION')],['strong',c[1]],['span',c[2]],['small',won?'Replay →':'Start →']]){const el=document.createElement(tag);el.textContent=t;b.append(el);}b.onclick=()=>{setGame('free',false);$('mode').value=c[3];$('duration').value=c[4];reset(true);$('practice').scrollIntoView({behavior:'smooth'});};return b;}));
 $('mission-count').textContent=`${challenges.filter(c=>rows.some(r=>qualifies(r,c))).length} / ${challenges.length} missions completed`;
 $('achievements').textContent='Achievements: '+([rows.length?'First round':null,rows.some(r=>r.wpm>=50)?'50 WPM club':null,rows.some(r=>r.accuracy===100&&r.wpm>=15)?'Perfect round':null,rows.length>=10?'Ten rounds':null].filter(Boolean).join(' · ')||'Complete your first round to unlock a badge.');
}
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
  if ($("mode").value === "upper") pool = ["NASA", "London", "JavaScript", "KeyFlow", "Monday", "Open Source", "HTML", "Python"];
  if ($("mode").value === "tech") pool = ["algorithm", "database", "compiler", "network", "protocol", "interface", "repository", "function", "variable", "encryption"];
  if ($('mode').value === 'digits') pool = ['12345','90817','24680','13579','2026','314159','8675309','42','1000'];
  if ($('mode').value === 'home') pool = ['asdf','jkl;','sad','fall','ask','dad','flask','lass','all','add','salad'];
  if ($('mode').value === 'quotes') pool = ['The sky was clear and the road was quiet.','Small steps make a long journey possible.','A curious mind finds new paths every day.','Practice makes familiar things easier.'];
  if ($('mode').value === 'code') pool = ['const x = 42;', 'return true;', 'if (ready) { run(); }', 'let count = 0;', 'items.map(x => x.id);', 'while (n > 0) n--;', 'console.log(value);'];
  if ($('mode').value === 'precision') pool = ['rhythm','necessary','accommodation','parallel','algorithm','architecture','conscious','queue','keyboard','synchronization','extraordinary'];
  if ($('mode').value === 'numbers') pool = [...words, ...extra, ...extra];
  if ($('mode').value === 'weak') {
    const counts = {};
    for (const r of rows) for (const [key, n] of Object.entries(r.misses || {})) counts[key] = (counts[key] || 0) + n;
    const keys = Object.keys(counts).sort((a,b) => counts[b]-counts[a]).slice(0,4);
    const filtered = [...words,...extra].filter(w => keys.some(k => w.includes(k)));
    if (filtered.length) pool = filtered;
  }
  const random=game==='daily'?Arcade.dailySeed(new Date().toISOString().slice(0,10)):Math.random;
  return Array.from({length:500}, () => pool[Math.floor(random()*pool.length)]).join(' ');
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
  arcadeUpdate(net,seconds,duration);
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
  rows = [...rows, {...m, duration:Number($('duration').value), elapsed:seconds, game, bestChain, mode:$('mode').value, date:new Date().toISOString(), misses:{...misses}}].slice(-100);
  $('completion').hidden=false; $('completion').textContent=`Session complete · ${m.wpm} WPM · ${m.accuracy}% accuracy. Select New test to practise again.`;
  if(game==='ghost') $('completion').textContent+=' · '+(m.wpm>=Number($('ghost-pace').value)?'Ghost beaten!':'Ghost wins — try another pace.');
  if(game==='combo') $('completion').textContent+=' · '+(bestChain>=50?'Combo goal cleared!':`Best chain: ${bestChain}/50`);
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
function leaderboard(){
 const list=rows.filter(r=>r.mode===$('board-mode').value && r.duration===Number($('board-time').value)).sort((a,b)=>b.wpm-a.wpm||b.accuracy-a.accuracy).slice(0,10);
 $('board-rows').replaceChildren(...list.map((r,i)=>{const tr=document.createElement('tr');for(const v of [String(i+1).padStart(2,'0'),r.wpm+' WPM',r.accuracy+'%',new Date(r.date).toLocaleDateString()]){const td=document.createElement('td');td.textContent=v;tr.append(td);}return tr;}));
 if(!list.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.textContent='No scores for this category yet.';tr.append(td);$('board-rows').append(tr);}
}
for(const [value,label] of Object.entries(modes)) $('board-mode').add(new Option(label,value));
$('board-mode').onchange=$('board-time').onchange=leaderboard;
function history() {
  leaderboard();
  progression();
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
  $('completion').hidden=true;clearInterval(timer);start=null;done=false;chain=bestChain=0;attempts=correctAttempts=0;previous='';misses={};passage=makePassage();input.disabled=false;input.value='';$('status').textContent='Ready';render();update();heat();history();if(focus)input.focus();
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
  if(value.length>previous.length){const i=value.length-1;attempts++;if(value[i]===passage[i]){correctAttempts++;chain++;bestChain=Math.max(bestChain,chain);}else{chain=0;const k=passage[i];misses[k]=(misses[k]||0)+1;}}
  previous=value;render();heat();const m=update();if(value.length===passage.length)finish(m,elapsed());
});
$('reset').onclick=()=>reset(true);$('duration').onchange=()=>{setGame('free',false);reset();};$('mode').onchange=()=>{setGame('free',false);reset();};
$('clear').onclick=()=>{if(confirm('Delete all saved attempts?')){rows=[];persist();history();}};
function theme(light){document.body.classList.toggle('light',light);$('theme').textContent=light?'Dark theme':'Light theme';$('theme').setAttribute('aria-pressed',String(light));}
$('theme').onclick=()=>{theme(!document.body.classList.contains('light'));try{localStorage.setItem('keyflow-theme',document.body.classList.contains('light')?'light':'dark');}catch{}history();};
try{theme(localStorage.getItem('keyflow-theme')==='light');}catch{}
document.addEventListener('keydown',e=>{if(e.key==='Escape')reset(true);});
function setGame(next,run=true){game=next; $('arcade-active').textContent={free:'Free play',ghost:'Ghost runner',daily:'Daily circuit',combo:'Combo lab'}[game]; $('race').hidden=$('ghost-settings').hidden=game!=='ghost'; document.querySelectorAll('[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===game))); if(game==='daily'){$('mode').value='normal';$('duration').value='30';} if(run){reset(true);$('practice').scrollIntoView({behavior:'smooth'});}}
function arcadeUpdate(net,seconds,duration){$('combo-now').textContent=chain;$('combo-best').textContent=bestChain;$('game-goal').textContent=game==='combo'?(bestChain>=50?'Goal cleared':'Goal: 50 correct in a row'):game==='daily'?'UTC daily passage':'';if(game==='ghost'){const pace=Number($('ghost-pace').value),target=Arcade.ghostDistance(pace,duration),ghost=Arcade.ghostDistance(pace,seconds);$('player-car').style.width=Math.min(100,net/target*100)+'%';$('ghost-car').style.width=Math.min(100,ghost/target*100)+'%';$('race-note').textContent=`${net} correct characters / ghost ${ghost} · target ${target}`;}}
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>setGame(b.dataset.game));$('ghost-pace').onchange=()=>reset();setGame('free',false);
$('chart-library').addEventListener('load',history);window.addEventListener('resize',()=>{if(!window.Chart)drawFallback();});reset();
$('export').onclick=()=>{
  if(!rows.length){$('history').textContent='Complete a test before exporting results.';return;}
  const csv=['Date,Mode,Duration (s),WPM,Accuracy (%)',...rows.map(r=>[r.date,r.mode,r.duration,r.wpm,r.accuracy].join(','))].join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  const a=document.createElement('a');a.href=url;a.download='keyflow-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
