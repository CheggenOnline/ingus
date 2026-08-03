/* ===================== DATA ===================== */
const NØKKEL = 'ingus-tracker-v1';
const std = {
  settings: { raceDate: '2026-09-05', planStart: '2026-07-27', startWeight: 66, goalWeight: 59 },
  økter: {},        // øktId -> true
  vaner: {},        // 'YYYY-MM-DD' -> {v0..v4: true}
  energi: {},       // 'YYYY-MM-DD' -> 1..5
  vekter: [],       // [{d:'YYYY-MM-DD', kg}]
  kosthold: null,   // null = bruk standard-malen; ellers redigert kopi (array av seksjoner)
  matlogg: {},      // 'YYYY-MM-DD' -> [{id, tid:'HH:MM', navn, ikon}]
  matfavoritter: [] // [{id, navn, ikon}] – egendefinerte hurtigknapper
};
const klon = o => JSON.parse(JSON.stringify(o));
function nyId(){ return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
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

/* Standard kostholdsplan – brukes til den er redigert (da kopieres den til data.kosthold). */
const KOSTHOLD_STD = [
  { id:'frokost', tittel:'Frokost (velg én, samme hver dag er helt fint)', måltider:[
    {id:'f-a', t:'A: Skyr-bolle', d:'Skyr/kvarg (300 g) + bær (frosne er billigst) + neve glutenfri granola eller nøtter.'},
    {id:'f-b', t:'B: Egg + knekkebrød', d:'2 egg (kokt/stekt) + 2 glutenfrie knekkebrød m/ ost eller kaviar + ½ paprika/agurk.'},
    {id:'f-c', t:'C: Havregrøt (glutenfri havre)', d:'Glutenfri havregryn kokt i melk + skje peanøttsmør + banan/bær.'}
  ]},
  { id:'lunsj', tittel:'Lunsj (velg én)', måltider:[
    {id:'l-a', t:'A: Restemiddag', d:'Lag alltid 1–2 porsjoner ekstra middag. Null innsats, perfekt lunsj.'},
    {id:'l-b', t:'B: Salat-i-boks (søndagsprep)', d:'3 bokser på søndag: kylling/laks/egg + salat + tomat + mais + litt fetaost. Holder til onsdag.'},
    {id:'l-c', t:'C: Nødløsning', d:'Glutenfritt knekkebrød m/ cottage cheese eller makrell i tomat + frukt. 2 minutter.'}
  ]},
  { id:'middag', tittel:'Middag – roter på 5 maler (15–20 min)', måltider:[
    {id:'m-1', t:'1: Kylling + frosne grønnsaker + ris', d:'Strimlet kylling i panna, wokgrønnsaker fra frysen, ferdigris. Tamari/glutenfri soyasaus.'},
    {id:'m-2', t:'2: Laks/torsk i ovn + potet + brokkoli', d:'Alt i ovnen på 200° i 20 min mens dere gjør noe annet.'},
    {id:'m-3', t:'3: Kjøttdeigform', d:'Kjøttdeig + hakkede tomater + bønner + taco-krydder (sjekk glutenfri). Server m/ ris eller i glutenfri wrap. Tvillingvennlig.'},
    {id:'m-4', t:'4: Omelett/eggewrap', d:'3 egg + skinke + ost + grønnsaker. Middag på 10 min de slitne dagene.'},
    {id:'m-5', t:'5: Glutenfri pasta + kylling/reker', d:'Pasta + protein + crème fraîche lett + spinat. Barnas favoritt og din.'}
  ]},
  { id:'kos', tittel:'Kos (planlagt, ikke tilfeldig)', måltider:[
    {id:'k-1', t:'Hverdag: én bevisst porsjon', d:'F.eks. 2–4 sjokoladebiter etter middag, ved bordet – ikke ved PC-en. Skriv den inn som en del av dagen, så forsvinner «snik-følelsen».'},
    {id:'k-2', t:'Helg: fredet', d:'Vin og kos med besøk er en del av planen. Eneste grep: spis vanlig middag først, og tilbake til rotasjonen mandag – «aldri to dager på rad».'}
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
/* Startvekt-anker = første LOGGFØRTE veiing (fallback: profil-startvekt før noe er logget).
   Slik måles fremgang fra Ingeborgs faktiske startstrek, ikke et profiltall satt ved oppsett. */
function startAnker(s, sv){ return sv.length ? sv[0].kg : s.startWeight; }
/* EMA-utjevnet "nå" (alpha 0.5 ≈ ca. 3-punkts glatting) så en fersk enkeltoppgang eller
   -nedgang ikke gjør nedgangen kunstig lav/høy. Trenden teller, ikke enkeltmålinger. */
function emaNaa(s, sv){ if(!sv.length) return s.startWeight; const a=0.5; let e=sv[0].kg; for(let i=1;i<sv.length;i++){ e=a*sv[i].kg+(1-a)*e; } return e; }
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
  const alle = [...pts.map(p=>p.kg), s.goalWeight, startAnker(s, sv)];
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
  // fremdrift — mål fra faktisk startstrek (første loggførte veiing), utjevnet "nå" for trenden
  const start = startAnker(s, sv);
  const naa = emaNaa(s, sv);
  const total = start - s.goalWeight;
  const nedgang = start - naa;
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

/* ===================== CHAT ===================== */
/* VIKTIG: Anthropic-nøkkelen ligger ALDRI her. Alle AI-kall går via
   Christians Cloudflare Worker "kh-api", som holder nøkkelen hemmelig.
   ▼ Bekreft at denne URL-en peker på kh-api-Workeren din: */
const KH_API_BASE = 'https://kh-api.cheggen.workers.dev';
const CHAT_URL = KH_API_BASE + '/chat';

let chatHistorikk = []; // [{role:'user'|'assistant', content:'...'}]
let chatVenter = false;

/* Kort, hyggelig sammendrag av utviklingen – dette er alt appen deler med AI-en. */
function byggSammendrag(){
  const s = data.settings;
  const nå = ukeNr();
  const linjer = [];

  // Uke i planen
  if(nå < 1) linjer.push(`Planen har ikke startet ennå (starter ${s.planStart}).`);
  else if(nå > 6) linjer.push('Jentemila er gjennomført – nå i vedlikeholds-/livsstilsfasen.');
  else linjer.push(`Er i uke ${nå} av 6 i Jentemila-planen.`);

  // Økter denne uka
  const uke = PLAN.find(u=>u.uke===nå);
  if(uke){
    const gjort = uke.økter.filter(ø=>data.økter[ø.id]).length;
    linjer.push(`Økter denne uka: ${gjort} av ${uke.økter.length} fullført.`);
  }
  linjer.push(`Totalt fullførte økter så langt: ${Object.values(data.økter).filter(Boolean).length}.`);

  // Vane-streak
  let streak = 0; const dag = new Date();
  for(let i=0;i<365;i++){
    const k = dag.toISOString().slice(0,10);
    const v = data.vaner[k];
    const antall = v ? Object.values(v).filter(Boolean).length : 0;
    if(antall >= 3) streak++; else if(i>0) break;
    dag.setDate(dag.getDate()-1);
  }
  linjer.push(`Vane-streak: ${streak} dager på rad med minst 3 gode vaner.`);

  // Dagens vaner
  const iD = data.vaner[iDag()];
  if(iD){
    const kryss = VANER.map((n,i)=> iD['v'+i] ? '✓' : '✗');
    linjer.push(`Dagens vaner (${VANER.length}): ${kryss.join(' ')} (rekkefølge: kos, søtsug-erstatt, protein, bevegelse, vann).`);
  }

  // Energi siste dagene
  const energiDager = Object.keys(data.energi).sort().slice(-4);
  if(energiDager.length){
    const merk = ['veldig lav','lav','middels','god','topp'];
    const sisteE = data.energi[energiDager[energiDager.length-1]];
    const snitt = energiDager.reduce((a,d)=>a+data.energi[d],0)/energiDager.length;
    linjer.push(`Energi i dag: ${merk[sisteE-1]} (${sisteE}/5). Snitt siste ${energiDager.length} dager: ${snitt.toFixed(1)}/5.`);
  }

  // Dagens matlogg (kun til støtte – ikke kalori-fokus)
  const ml = data.matlogg[iDag()] || [];
  if(ml.length){
    linjer.push(`Matlogg i dag (${ml.length}): ${ml.map(m=>m.navn).slice(0,8).join(', ')}. Bruk dette bare som støtte og til å heie – aldri til kalori-fokus eller kritikk.`);
  }

  // Vekttrend
  const sv = [...data.vekter].sort((a,b)=>a.d.localeCompare(b.d));
  if(sv.length){
    const siste = sv[sv.length-1].kg;
    const start = startAnker(s, sv);
    const naa = emaNaa(s, sv);
    const nedgang = start - naa;
    let trend = '';
    if(sv.length>=2){
      const forrige = sv[sv.length-2];
      const diff = siste - forrige.kg;
      trend = Math.abs(diff)<0.05 ? ' (stabil siden forrige veiing)' : diff<0 ? ` (${Math.abs(diff).toFixed(1)} kg ned siden forrige veiing)` : ` (${diff.toFixed(1)} kg opp siden forrige veiing)`;
    }
    linjer.push(`Vekt: nå ${siste.toFixed(1)} kg (utjevnet trend ${naa.toFixed(1)} kg), start ${start.toFixed(1)} kg, trivselsmål ${s.goalWeight} kg. ${nedgang>=0?nedgang.toFixed(1)+' kg ned totalt (trend)':Math.abs(nedgang).toFixed(1)+' kg opp totalt (trend)'}${trend}.`);
  } else {
    linjer.push(`Ingen vektmåling registrert ennå. Start ${s.startWeight} kg, mål ${s.goalWeight} kg.`);
  }

  const løp = new Date(s.raceDate+'T09:00');
  const d = Math.ceil((løp - new Date())/(864e5));
  if(d>0) linjer.push(`Det er ${d} dager til Jentemila (10 km).`);

  return linjer.join('\n');
}

const chatVindu = () => document.getElementById('chat-vindu');
function leggBoble(role, tekst){
  const tom = document.getElementById('chat-tom');
  if(tom) tom.remove();
  const b = document.createElement('div');
  b.className = 'boble ' + (role==='user' ? 'meg' : 'ai');
  // enkel **fet** -> <b>
  b.innerHTML = tekst.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  chatVindu().appendChild(b);
  chatVindu().scrollTop = chatVindu().scrollHeight;
  return b;
}
function visSkriver(){
  const s = document.createElement('div');
  s.className = 'chat-skriver'; s.id = 'chat-skriver';
  s.innerHTML = '<span></span><span></span><span></span>';
  chatVindu().appendChild(s);
  chatVindu().scrollTop = chatVindu().scrollHeight;
}
function fjernSkriver(){ const s = document.getElementById('chat-skriver'); if(s) s.remove(); }
function visChatFeil(html){
  const el = document.getElementById('chat-feil');
  el.innerHTML = html;
  el.style.display = 'block';
}
function skjulChatFeil(){ document.getElementById('chat-feil').style.display='none'; }

async function sendChat(tekst){
  tekst = (tekst||'').trim();
  if(!tekst || chatVenter) return;
  skjulChatFeil();
  const inp = document.getElementById('chat-tekst');
  inp.value = ''; inp.style.height = 'auto';
  leggBoble('user', tekst);
  chatHistorikk.push({role:'user', content:tekst});

  chatVenter = true;
  document.getElementById('chat-send').disabled = true;
  visSkriver();

  try {
    const kontroll = new AbortController();
    const timeout = setTimeout(()=>kontroll.abort(), 45000);
    const res = await fetch(CHAT_URL, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        summary: byggSammendrag(),
        messages: chatHistorikk.slice(-12)
      }),
      signal: kontroll.signal
    });
    clearTimeout(timeout);
    if(!res.ok){
      let detalj = '';
      try { const j = await res.json(); detalj = j.error || ''; } catch(e){}
      throw new Error(`Server svarte ${res.status}. ${detalj}`);
    }
    const j = await res.json();
    const svar = (j.reply || j.text || '').trim();
    fjernSkriver();
    if(!svar) throw new Error('Tomt svar fra serveren.');
    leggBoble('assistant', svar);
    chatHistorikk.push({role:'assistant', content:svar});
  } catch(err){
    fjernSkriver();
    // fjern siste bruker-melding fra historikken så den kan prøves på nytt
    chatHistorikk.pop();
    const melding = err.name === 'AbortError'
      ? 'Det tok for lang tid å få svar. Sjekk nettet og prøv igjen.'
      : 'Får ikke tak i støttespilleren akkurat nå. Det kan være nett eller at serveren hviler.';
    visChatFeil(`${melding} <button id="chat-prøv">Prøv igjen</button>`);
    const p = document.getElementById('chat-prøv');
    if(p) p.onclick = ()=>{ skjulChatFeil(); sendChat(tekst); };
  } finally {
    chatVenter = false;
    document.getElementById('chat-send').disabled = false;
  }
}

function initChat(){
  const inp = document.getElementById('chat-tekst');
  const send = document.getElementById('chat-send');
  if(!inp || !send) return;
  // auto-vekst
  inp.addEventListener('input', ()=>{ inp.style.height='auto'; inp.style.height=Math.min(inp.scrollHeight,120)+'px'; });
  // Enter = send, Shift+Enter = ny linje
  inp.addEventListener('keydown', e=>{
    if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); sendChat(inp.value); }
  });
  send.onclick = ()=> sendChat(inp.value);
  document.querySelectorAll('#chat-forslag .forslag').forEach(b=>{
    b.onclick = ()=> sendChat(b.dataset.tekst);
  });
}

/* ===================== KOSTHOLDSPLAN (redigerbar) ===================== */
let kostholdRediger = false;
function hentKosthold(){ return data.kosthold || KOSTHOLD_STD; }
function materialiserKosthold(){ if(!data.kosthold) data.kosthold = klon(KOSTHOLD_STD); return data.kosthold; }

function toggleKostholdRediger(){
  kostholdRediger = !kostholdRediger;
  const b = document.getElementById('kosthold-rediger-knapp');
  if(b) b.textContent = kostholdRediger ? '✓ Ferdig' : '✏️ Rediger';
  renderKosthold();
}
function renderKosthold(){
  const el = document.getElementById('kosthold-plan');
  if(!el) return;
  const plan = hentKosthold();
  el.innerHTML = '';
  plan.forEach((seksjon, si)=>{
    if(kostholdRediger){
      const hode = document.createElement('div'); hode.className = 'kh-seksjon-hode';
      const ti = document.createElement('input'); ti.type='text'; ti.className='kh-seksjon-tittel'; ti.value = seksjon.tittel;
      ti.onchange = ()=>{ materialiserKosthold()[si].tittel = ti.value.trim() || seksjon.tittel; lagre(); };
      const del = document.createElement('button'); del.className='slett'; del.textContent='✕ seksjon';
      del.onclick = ()=>{ if(confirm('Slette hele «'+seksjon.tittel+'»?')){ materialiserKosthold().splice(si,1); lagre(); renderKosthold(); } };
      hode.append(ti, del); el.appendChild(hode);
    } else {
      const h = document.createElement('h3'); h.textContent = seksjon.tittel; el.appendChild(h);
    }
    seksjon.måltider.forEach((m, mi)=> el.appendChild(måltidEl(si, mi, m)));
    if(kostholdRediger){
      const add = document.createElement('button'); add.className='sekundær kh-legg'; add.textContent='＋ Legg til måltid';
      add.onclick = ()=>{ materialiserKosthold()[si].måltider.push({id:nyId(), t:'Nytt måltid', d:''}); lagre(); renderKosthold(); };
      el.appendChild(add);
    }
  });
  if(kostholdRediger){
    const addS = document.createElement('button'); addS.className='sekundær kh-legg'; addS.textContent='＋ Legg til seksjon';
    addS.onclick = ()=>{ materialiserKosthold().push({id:nyId(), tittel:'Ny seksjon', måltider:[]}); lagre(); renderKosthold(); };
    el.appendChild(addS);
    if(data.kosthold){
      const reset = document.createElement('button'); reset.className='sekundær kh-legg'; reset.textContent='↺ Tilbakestill til standard';
      reset.onclick = ()=>{ if(confirm('Tilbakestille kostholdsplanen til den opprinnelige malen? Dine endringer forsvinner.')){ data.kosthold = null; lagre(); renderKosthold(); } };
      el.appendChild(reset);
    }
  }
}
function måltidEl(si, mi, m){
  if(!kostholdRediger){
    const div = document.createElement('div'); div.className='økt';
    const tx = document.createElement('div');
    tx.innerHTML = `<div class="tittel">${esc(m.t)}</div>` + (m.d ? `<div class="detalj">${esc(m.d)}</div>` : '');
    div.append(tx);
    return div;
  }
  const div = document.createElement('div'); div.className='økt kh-rediger';
  const wrap = document.createElement('div'); wrap.style.flex='1'; wrap.style.minWidth='0';
  const ti = document.createElement('input'); ti.type='text'; ti.className='kh-inp-tittel'; ti.placeholder='Tittel'; ti.value = m.t;
  ti.onchange = ()=>{ materialiserKosthold()[si].måltider[mi].t = ti.value.trim(); lagre(); };
  const de = document.createElement('textarea'); de.className='kh-inp-detalj'; de.rows=2; de.placeholder='Detaljer (valgfritt)'; de.value = m.d || '';
  de.onchange = ()=>{ materialiserKosthold()[si].måltider[mi].d = de.value.trim(); lagre(); };
  wrap.append(ti, de);
  const del = document.createElement('button'); del.className='slett'; del.textContent='✕';
  del.onclick = ()=>{ materialiserKosthold()[si].måltider.splice(mi,1); lagre(); renderKosthold(); };
  div.append(wrap, del);
  return div;
}

/* ===================== MATLOGG ===================== */
/* Enkel, støttende logging – INGEN kaloritelling (bevisst valg for Ingus).
   Knapp/tekst-logging virker helt uten nett. Foto/AI-tolking går via kh-api-workeren. */
const HURTIGLOGG = [
  {navn:'Lite måltid', ikon:'🥗'},
  {navn:'Middels måltid', ikon:'🍽️'},
  {navn:'Stort måltid', ikon:'🍲'},
  {navn:'Snack', ikon:'🍎'},
  {navn:'Drikke', ikon:'🥤'}
];
const MATLOGG_URL = KH_API_BASE + '/matlogg';   // ⚠️ MANGLER i kh-api-workeren – se rapport
let favRediger = false;
let matForslag = [];

function klokke(){ return new Date().toTimeString().slice(0,5); }
function loggMat(navn, ikon){
  navn = (navn||'').trim(); if(!navn) return;
  const d = iDag();
  if(!data.matlogg[d]) data.matlogg[d] = [];
  data.matlogg[d].push({id:nyId(), tid:klokke(), navn, ikon:ikon||'🍽️'});
  lagre(); renderMatlogg();
}
function slettMatlogg(id){
  const d = iDag(); if(!data.matlogg[d]) return;
  data.matlogg[d] = data.matlogg[d].filter(x=>x.id!==id);
  lagre(); renderMatlogg();
}
function flashKnapp(b){ b.classList.add('logget'); setTimeout(()=>b.classList.remove('logget'), 700); }

function renderHurtig(){
  const el = document.getElementById('hurtig-knapper'); if(!el) return;
  el.innerHTML = '';
  HURTIGLOGG.forEach(k=>{
    const b = document.createElement('button'); b.className='logg-knapp';
    b.innerHTML = `<span class="lk-ikon">${k.ikon}</span>${k.navn}`;
    b.onclick = ()=>{ loggMat(k.navn, k.ikon); flashKnapp(b); };
    el.appendChild(b);
  });
}
function renderFavoritter(){
  const el = document.getElementById('fav-knapper'); if(!el) return;
  el.innerHTML = '';
  (data.matfavoritter||[]).forEach((f,i)=>{
    const b = document.createElement('button'); b.className='logg-knapp fav';
    if(favRediger){
      b.innerHTML = `<span class="lk-ikon">${f.ikon||'⭐'}</span>${esc(f.navn)} <span class="fav-x">✕</span>`;
      b.onclick = ()=>{ data.matfavoritter.splice(i,1); lagre(); renderFavoritter(); };
    } else {
      b.innerHTML = `<span class="lk-ikon">${f.ikon||'⭐'}</span>${esc(f.navn)}`;
      b.onclick = ()=>{ loggMat(f.navn, f.ikon||'⭐'); flashKnapp(b); };
    }
    el.appendChild(b);
  });
  const endre = document.getElementById('fav-endre');
  if(endre) endre.style.display = (data.matfavoritter||[]).length ? 'inline-block' : 'none';
}
function leggFavoritt(){
  const navn = prompt('Navn på favoritt-knapp (f.eks. «Skyr-bolle»):');
  if(!navn || !navn.trim()) return;
  const ikon = (prompt('Emoji (valgfritt):', '⭐') || '⭐').trim().slice(0,4);
  if(!data.matfavoritter) data.matfavoritter = [];
  data.matfavoritter.push({id:nyId(), navn:navn.trim().slice(0,40), ikon:ikon||'⭐'});
  lagre(); renderFavoritter();
}
function toggleFavRediger(){
  favRediger = !favRediger;
  const b = document.getElementById('fav-endre'); if(b) b.textContent = favRediger ? '✓ Ferdig' : '✏️ Endre knapper';
  renderFavoritter();
}
function renderMatlogg(){
  const el = document.getElementById('matlogg-liste'); if(!el) return;
  const liste = data.matlogg[iDag()] || [];
  if(!liste.length){ el.innerHTML = '<p class="muted">Ingenting logget i dag ennå. Logging er helt frivillig – gjør det bare hvis det hjelper deg å se dagen. 🌿</p>'; return; }
  el.innerHTML = '';
  liste.forEach(m=>{
    const r = document.createElement('div'); r.className='rad-l';
    r.innerHTML = `<span>${m.ikon||'🍽️'} ${esc(m.navn)}</span><span><span class="muted">${m.tid}</span> <button class="slett" onclick="slettMatlogg('${m.id}')">✕</button></span>`;
    el.appendChild(r);
  });
}

/* --- AI-tekst / foto-logging via kh-api-workeren --- */
function visMatTekst(){
  const p = document.getElementById('mat-ai-panel'); if(!p) return;
  p.innerHTML = `<div class="mat-ai-boks">
    <textarea id="mat-ai-tekst" rows="2" placeholder="Skriv hva du spiste, f.eks. «to brødskiver med brunost og et glass melk»"></textarea>
    <div class="rad" style="margin-top:8px">
      <button class="primær" id="mat-ai-send" onclick="sendMatTekst()">🤖 Tolk og logg</button>
      <button class="sekundær" onclick="lukkMatPanel()">Avbryt</button>
    </div>
    <p class="muted" style="margin-top:6px">Tolkes trygt via Christians server. Ingen kaloritelling – bare en enkel liste over det du spiste.</p>
  </div>`;
  const t = document.getElementById('mat-ai-tekst'); if(t) t.focus();
}
function lukkMatPanel(){ const p = document.getElementById('mat-ai-panel'); if(p) p.innerHTML=''; matForslag=[]; }

async function sendMatTekst(){
  const t = document.getElementById('mat-ai-tekst');
  const knapp = document.getElementById('mat-ai-send');
  const tekst = ((t && t.value) || '').trim();
  if(!tekst){ if(t) t.focus(); return; }
  if(knapp){ knapp.disabled = true; knapp.textContent = '🤔 Tolker…'; }
  try{
    const res = await fetch(MATLOGG_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ mode:'tekst', tekst }) });
    if(!res.ok) throw new Error('Server svarte ' + res.status);
    const j = await res.json();
    const poster = (j.poster||[]).map(p=>({navn:String(p.navn||'').slice(0,60)})).filter(p=>p.navn);
    if(!poster.length) throw new Error('Fant ingen måltider – prøv å beskrive litt mer.');
    visMatForslag(poster, j.kommentar);
  }catch(err){
    if(knapp){ knapp.disabled = false; knapp.textContent = '🤖 Tolk og logg'; }
    visMatFeil(err);
  }
}
function matBildeSkaler(f){ return new Promise((ok,feil)=>{
  const img = new Image();
  img.onload = ()=>{ const maks=1024, sk=Math.min(1, maks/Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width*sk); c.height = Math.round(img.height*sk);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    ok(c.toDataURL('image/jpeg', 0.8).split(',')[1]);
  };
  img.onerror = ()=>feil(new Error('Klarte ikke lese bildet'));
  img.src = URL.createObjectURL(f);
});}
async function analyserMatBilde(ev){
  const f = ev.target.files[0]; ev.target.value=''; if(!f) return;
  const p = document.getElementById('mat-ai-panel'); if(!p) return;
  p.innerHTML = '<div class="mat-ai-boks" style="text-align:center"><div style="font-size:1.8rem">🤖</div><p class="muted">Ser på bildet…</p></div>';
  try{
    const bilde = await matBildeSkaler(f);
    const res = await fetch(MATLOGG_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ mode:'foto', bilde, media_type:'image/jpeg' }) });
    if(!res.ok) throw new Error('Server svarte ' + res.status);
    const j = await res.json();
    const poster = (j.poster||[]).map(p=>({navn:String(p.navn||'').slice(0,60)})).filter(p=>p.navn);
    if(!poster.length) throw new Error('Fant ingen mat på bildet – prøv et tydeligere bilde.');
    visMatForslag(poster, j.kommentar);
  }catch(err){ visMatFeil(err); }
}
function visMatForslag(poster, kommentar){
  matForslag = poster;
  const p = document.getElementById('mat-ai-panel'); if(!p) return;
  let h = '<div class="mat-ai-boks"><div style="font-weight:600;margin-bottom:6px">🤖 Se over før du lagrer</div>';
  if(kommentar) h += `<p class="muted" style="margin-bottom:8px">${esc(kommentar)}</p>`;
  h += '<div id="mat-forslag-rader">' + poster.map((p,i)=>
    `<div class="mat-forslag-rad"><input type="text" id="mf-${i}" value="${esc(p.navn).replace(/"/g,'&quot;')}"><button class="slett" onclick="fjernMatForslag(${i})">✕</button></div>`
  ).join('') + '</div>';
  h += '<div class="rad" style="margin-top:8px"><button class="primær" onclick="lagreMatForslag()">Lagre i loggen</button><button class="sekundær" onclick="lukkMatPanel()">Avbryt</button></div></div>';
  p.innerHTML = h;
}
function lesMatForslag(){
  return matForslag.map((p,i)=>{ const el = document.getElementById('mf-'+i); return el ? {navn: el.value.trim().slice(0,60)} : null; }).filter(x=>x && x.navn);
}
function fjernMatForslag(i){ const r = lesMatForslag(); r.splice(i,1); if(!r.length){ lukkMatPanel(); return; } visMatForslag(r); }
function lagreMatForslag(){
  const poster = lesMatForslag(); if(!poster.length){ lukkMatPanel(); return; }
  poster.forEach(p=> loggMat(p.navn, '🍽️'));
  lukkMatPanel();
}
function visMatFeil(err){
  const p = document.getElementById('mat-ai-panel'); if(!p) return;
  const melding = (err && err.message && /Fant ingen/.test(err.message))
    ? err.message
    : 'Får ikke tak i mat-tolkeren akkurat nå. Du kan logge med knappene over i mellomtiden. 🌿';
  p.innerHTML = `<div class="mat-ai-boks"><div class="chat-feil" style="margin:0">${esc(melding)}</div><div class="rad" style="margin-top:8px"><button class="sekundær" onclick="lukkMatPanel()">Lukk</button></div></div>`;
}

function renderMat(){ renderKosthold(); renderHurtig(); renderFavoritter(); renderMatlogg(); }

/* ===================== INIT ===================== */
function renderAlt(){ nedtelling(); renderPlan(); renderDagens(); renderVaner(); renderEnergi(); renderStats(); renderVekt(); renderMat(); fyllInnstillinger(); }
renderAlt();
initChat();
