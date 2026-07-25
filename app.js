/* ===================== DATA ===================== */
const NØKKEL = 'ingus-tracker-v1';
const std = {
  settings: { raceDate: '2026-09-05', planStart: '2026-07-27', startWeight: 66, goalWeight: 59 },
  økter: {},        // øktId -> true
  vaner: {},        // 'YYYY-MM-DD' -> {v0..v4: true}
  energi: {},       // 'YYYY-MM-DD' -> 1..5
  vekter: []        // [{d:'YYYY-MM-DD', kg}]
};
const klon = o => JSON.parse(JSON.stringify(o));
let data = last();
function last(){
  try { const r = localStorage.getItem(NØKKEL); if(r){ const p = JSON.parse(r); return {...klon(std), ...p, settings:{...std.settings, ...(p.settings||{})}}; } } catch(e){}
  return klon(std);
}
function lagre(){ localStorage.setItem(NØKKEL, JSON.stringify(data)); }
function iDag(){ const n = new Date(); return n.toISOString().slice(0,10); }

/* ===================== PLAN ===================== */
const VANER = [
  '🍫 Ingen småspising mellom oppgaver (planlagt kos er lov!)',
  '🍎 Erstattet søtsug med pause/te/frukt/gåtur',
  '🥚 Protein til frokost og lunsj',
  '🚶‍♀️ Reist meg og beveget meg jevnlig i arbeidsdagen',
  '💧 Vann i stedet for sukkerholdig drikke'
];
const PLAN = [
  { uke:1, tema:'I gang – lett og hyggelig', økter:[
    {id:'u1a', t:'Intervalløkt 1 (~35 min)', d:'5 min rask gange → 8 × (1 min rolig jogg / 2 min gange) → 5 min gange. Prat-tempo!'},
    {id:'u1b', t:'Intervalløkt 2 (~35 min)', d:'Samme som økt 1. Gjerne i lunsjen – det er bare en halvtime.'},
    {id:'u1c', t:'Langtur helg (45–60 min)', d:'Rask gange, gjerne med familien eller en venninne. Legg inn noen korte joggedrag hvis det frister.'}
  ]},
  { uke:2, tema:'Litt lengre drag', økter:[
    {id:'u2a', t:'Intervalløkt 1 (~35 min)', d:'5 min gange → 7 × (2 min jogg / 2 min gange) → 5 min gange.'},
    {id:'u2b', t:'Intervalløkt 2 (~35 min)', d:'Samme som økt 1. + 10 min styrke hjemme hvis du har overskudd: knebøy, utfall, planke.'},
    {id:'u2c', t:'Langtur helg (~5 km)', d:'Miks gange/jogg som det kjennes ut. Tid på beina er poenget, ikke fart.'}
  ]},
  { uke:3, tema:'Halvveis-følelsen', økter:[
    {id:'u3a', t:'Intervalløkt 1 (~40 min)', d:'5 min gange → 6 × (3 min jogg / 2 min gange) → 5 min gange.'},
    {id:'u3b', t:'Intervalløkt 2 (~40 min)', d:'Samme som økt 1. Kjenn etter: joggedragene skal fortsatt være i prat-tempo.'},
    {id:'u3c', t:'Langtur helg (5–6 km)', d:'Bruk 3 min jogg / 2 min gange hele veien. Tid på beina er poenget.'}
  ]},
  { uke:4, tema:'Lengre drag – kroppen henger med', økter:[
    {id:'u4a', t:'Intervalløkt 1 (~40 min)', d:'5 min gange → 5 × (4 min jogg / 2 min gange) → 5 min gange.'},
    {id:'u4b', t:'Intervalløkt 2 (~35 min)', d:'Rolig: 5 × (3 min jogg / 2 min gange). + 10 min styrke: knebøy, utfall, planke.'},
    {id:'u4c', t:'Langtur helg (6–7 km)', d:'3 min jogg / 2 min gange hele veien. Dette er en generalprøve-følelse!'}
  ]},
  { uke:5, tema:'Toppuka', økter:[
    {id:'u5a', t:'Intervalløkt 1 (~40 min)', d:'5 min gange → 5 × (5 min jogg / 2 min gange) → 5 min gange.'},
    {id:'u5b', t:'Intervalløkt 2 (~30 min)', d:'Rolig: 4 × (3 min jogg / 2 min gange). + 10 min styrke.'},
    {id:'u5c', t:'Langtur helg (8 km)', d:'Test løpsdags-strategien: f.eks. 3 min jogg / 1 min gange hele veien. Noter hva som funker!'}
  ]},
  { uke:6, tema:'Løpsuke – spar kreftene 🎉', økter:[
    {id:'u6a', t:'Kort og lett (~25 min)', d:'3 × (3 min jogg / 2 min gange). Bare for å holde kroppen våken.'},
    {id:'u6b', t:'Superlett tur (20 min)', d:'Rolig gange/lett jogg 2–3 dager før løpet. Deretter: hvile!'},
    {id:'u6c', t:'🏁 JENTEMILA 10 km! (5. sept)', d:'Strategien fra uke 5 hele veien – ikke dropp gåpausene i starten! Kos deg med venninnene. Målgang = ny livsstil markert.'}
  ]}
];

/* ===================== FANER ===================== */
document.querySelectorAll('nav button').forEach(b=>{
  b.onclick = ()=>{
    document.querySelectorAll('nav button').forEach(x=>x.classList.remove('aktiv'));
    document.querySelectorAll('.fane').forEach(x=>x.classList.remove('aktiv'));
    b.classList.add('aktiv');
    document.getElementById('fane-'+b.dataset.fane).classList.add('aktiv');
  };
});

/* ===================== RENDER ===================== */
function ukeNr(){
  const start = new Date(data.settings.planStart+'T00:00');
  const diff = Math.floor((new Date() - start)/(864e5));
  return Math.floor(diff/7)+1; // 1-basert; <1 = før start, >6 = etter
}
function nedtelling(){
  const løp = new Date(data.settings.raceDate+'T09:00');
  const d = Math.ceil((løp - new Date())/(864e5));
  document.getElementById('nedtelling').textContent = d>0 ? `om ${d} dager` : d===0 ? 'I DAG! 🎉' : 'Gjennomført! 💪';
}
function renderPlan(){
  const nå = ukeNr();
  const el = document.getElementById('plan-uker');
  el.innerHTML = '';
  PLAN.forEach(u=>{
    const hode = document.createElement('div'); hode.className='uke-hode';
    hode.innerHTML = `<h3>Uke ${u.uke}: ${u.tema}</h3>` + (u.uke===nå ? '<span class="badge nå">denne uka</span>' : `<span class="badge">${u.økter.filter(ø=>data.økter[ø.id]).length}/${u.økter.length}</span>`);
    el.appendChild(hode);
    u.økter.forEach(ø=> el.appendChild(øktEl(ø)));
  });
}
function øktEl(ø){
  const div = document.createElement('div');
  div.className = 'økt' + (data.økter[ø.id] ? ' done':'');
  const cb = document.createElement('input'); cb.type='checkbox'; cb.checked = !!data.økter[ø.id];
  cb.onchange = ()=>{ data.økter[ø.id] = cb.checked; if(!cb.checked) delete data.økter[ø.id]; lagre(); renderAlt(); };
  const tx = document.createElement('div');
  tx.innerHTML = `<div class="tittel">${ø.t}</div><div class="detalj">${ø.d}</div>`;
  div.append(cb, tx);
  return div;
}
function renderDagens(){
  const nå = ukeNr();
  const el = document.getElementById('dagens-økt');
  if(nå < 1){ el.innerHTML = `<p class="muted">Planen starter ${data.settings.planStart}. Frem til da: gå deg noen fine turer! 🌿</p>`; return; }
  const uke = PLAN.find(u=>u.uke===nå);
  if(!uke){ el.innerHTML = `<p style="font-size:.88rem">Jentemila er gjennomført! 🎉 Nå gjelder livsstilsplanen: <b>2–3 økter i uka</b> – se Plan-fanen. Kryss gjerne av vanene under som før.</p>`; return; }
  const neste = uke.økter.find(ø=>!data.økter[ø.id]);
  if(!neste){ el.innerHTML = `<p style="font-size:.88rem">Alle øktene i uke ${nå} er fullført! 💪 Nyt hviledagene – restitusjon er også trening.</p>`; return; }
  el.innerHTML = `<p class="muted" style="margin-bottom:6px">Neste økt i uke ${nå} (${uke.tema}):</p>`;
  el.appendChild(øktEl(neste));
}
function renderVaner(){
  const d = iDag();
  if(!data.vaner[d]) data.vaner[d] = {};
  const el = document.getElementById('vaner'); el.innerHTML='';
  VANER.forEach((navn,i)=>{
    const rad = document.createElement('label'); rad.className='vane';
    const cb = document.createElement('input'); cb.type='checkbox'; cb.checked = !!data.vaner[d]['v'+i];
    cb.onchange = ()=>{ data.vaner[d]['v'+i] = cb.checked; lagre(); renderStats(); };
    rad.append(cb, document.createTextNode(navn));
    el.appendChild(rad);
  });
}
function renderEnergi(){
  const el = document.getElementById('energi'); el.innerHTML='';
  const valg = ['😴','😕','🙂','😊','🤩'];
  valg.forEach((e,i)=>{
    const b = document.createElement('button');
    b.textContent = e;
    if(data.energi[iDag()] === i+1) b.classList.add('valgt');
    b.onclick = ()=>{ data.energi[iDag()] = i+1; lagre(); renderEnergi(); };
    el.appendChild(b);
  });
}
function renderStats(){
  document.getElementById('s-økter').textContent = Object.values(data.økter).filter(Boolean).length;
  // streak: dager på rad (bakover fra i dag) med minst 3 vaner
  let streak = 0; const dag = new Date();
  for(let i=0;i<365;i++){
    const k = dag.toISOString().slice(0,10);
    const v = data.vaner[k];
    const antall = v ? Object.values(v).filter(Boolean).length : 0;
    if(antall >= 3) streak++; else if(i>0) break; // i dag teller ikke mot deg før dagen er omme
    dag.setDate(dag.getDate()-1);
  }
  document.getElementById('s-streak').textContent = streak;
  const sv = [...data.vekter].sort((a,b)=>a.d.localeCompare(b.d));
  document.getElementById('s-vekt').textContent = sv.length ? sv[sv.length-1].kg.toFixed(1) : '–';
}

/* ===================== VEKT ===================== */
function leggTilVekt(){
  const kg = parseFloat(document.getElementById('vekt-inn').value);
  const d = document.getElementById('vekt-dato').value || iDag();
  if(!kg || kg<30 || kg>250) return;
  data.vekter = data.vekter.filter(v=>v.d!==d);
  data.vekter.push({d, kg});
  lagre();
  document.getElementById('vekt-inn').value='';
  renderVekt(); renderStats();
}
function slettVekt(d){ data.vekter = data.vekter.filter(v=>v.d!==d); lagre(); renderVekt(); renderStats(); }
function renderVekt(){
  const s = data.settings;
  const sv = [...data.vekter].sort((a,b)=>a.d.localeCompare(b.d));
  // liste
  const li = document.getElementById('vekt-liste');
  li.innerHTML = sv.length ? '' : '<p class="muted">Ingen målinger ennå. Første veiing = startstreken, ikke en dom.</p>';
  [...sv].reverse().slice(0,10).forEach(v=>{
    const r = document.createElement('div'); r.className='rad-l';
    r.innerHTML = `<span>${v.d}</span><span><b>${v.kg.toFixed(1)} kg</b> <button class="slett" onclick="slettVekt('${v.d}')">✕</button></span>`;
    li.appendChild(r);
  });
  // graf
  const svg = document.getElementById('vekt-graf');
  const pts = sv.length ? sv : [{d:iDag(), kg:s.startWeight}];
  const alle = [...pts.map(p=>p.kg), s.goalWeight, s.startWeight];
  const min = Math.min(...alle)-1, max = Math.max(...alle)+1;
  const X = i => pts.length>1 ? 20 + i*(560/(pts.length-1)) : 300;
  const Y = kg => 165 - ((kg-min)/(max-min))*150;
  let h = `<line x1="20" y1="${Y(s.goalWeight)}" x2="580" y2="${Y(s.goalWeight)}" stroke="#74c69d" stroke-dasharray="6 4" stroke-width="1.5"/>
           <text x="578" y="${Y(s.goalWeight)-5}" text-anchor="end" font-size="11" fill="#2d6a4f">mål ${s.goalWeight} kg</text>`;
  if(pts.length>1){
    h += `<polyline fill="none" stroke="#2d6a4f" stroke-width="2.5" stroke-linejoin="round" points="${pts.map((p,i)=>X(i)+','+Y(p.kg)).join(' ')}"/>`;
  }
  pts.forEach((p,i)=>{ h += `<circle cx="${X(i)}" cy="${Y(p.kg)}" r="4" fill="#2d6a4f"/>`; });
  svg.innerHTML = h;
  // fremdrift
  const siste = sv.length ? sv[sv.length-1].kg : s.startWeight;
  const total = s.startWeight - s.goalWeight;
  const nedgang = s.startWeight - siste;
  const pct = total>0 ? Math.max(0, Math.min(100, (nedgang/total)*100)) : 0;
  document.getElementById('vekt-bar').style.width = pct+'%';
  document.getElementById('vekt-mål-tekst').textContent =
    nedgang>0 ? `${nedgang.toFixed(1)} kg ned av ${total.toFixed(1)} – ${pct.toFixed(0)} % av veien. Trenden teller, ikke enkeltmålinger.` :
    `Mål: fra ${s.startWeight} til ${s.goalWeight} kg i rolig tempo (0,25–0,5 kg/uke).`;
}

/* ===================== INNSTILLINGER ===================== */
function fyllInnstillinger(){
  const s = data.settings;
  document.getElementById('set-start').value = s.startWeight;
  document.getElementById('set-mål').value = s.goalWeight;
  document.getElementById('set-løpsdato').value = s.raceDate;
  document.getElementById('set-planstart').value = s.planStart;
  document.getElementById('vekt-dato').value = iDag();
}
function lagreInnstillinger(){
  const s = data.settings;
  s.startWeight = parseFloat(document.getElementById('set-start').value) || s.startWeight;
  s.goalWeight = parseFloat(document.getElementById('set-mål').value) || s.goalWeight;
  s.raceDate = document.getElementById('set-løpsdato').value || s.raceDate;
  s.planStart = document.getElementById('set-planstart').value || s.planStart;
  lagre(); renderAlt();
}
function eksporter(){
  const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ingeborg-plan-backup.json';
  a.click();
}
function importer(ev){
  const f = ev.target.files[0]; if(!f) return;
  const r = new FileReader();
  r.onload = ()=>{ try{ data = {...klon(std), ...JSON.parse(r.result)}; lagre(); renderAlt(); alert('Data importert!'); }catch(e){ alert('Kunne ikke lese filen.'); } };
  r.readAsText(f);
}

/* ===================== INIT ===================== */
function renderAlt(){ nedtelling(); renderPlan(); renderDagens(); renderVaner(); renderEnergi(); renderStats(); renderVekt(); fyllInnstillinger(); }
renderAlt();
