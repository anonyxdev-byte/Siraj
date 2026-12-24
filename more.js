/* ---------- IA en ligne : majorité ---------- */
const adult=()=>lsGet('siraj-majeur',null);
const online=()=>AI.ready&&adult()!==false&&navigator.onLine!==false;
let pendingAsk=null;
function ageGate(after){
 pendingAsk=after;
 sheet('Avant de discuter',`<p>Les réponses en ligne de Siraj AI sont réservées aux personnes de <b>18 ans et plus</b>.</p><p class="note">Tes questions sont transmises à un service d’intelligence artificielle externe, qui peut les conserver et les relire pour s’améliorer. N’y mets rien de personnel.</p><button class="cta" data-a="adult" data-v="1">J’ai 18 ans ou plus</button><button class="cta ghost" data-a="adult" data-v="0">Continuer sans l’IA en ligne</button><p class="note">Sans elle, tout le reste marche : Coran, prières, douas, quiz et réponses de la bibliothèque.</p>`,'age');
}
function setAdult(v){lsSet('siraj-majeur',v==='1');closeSheet();draw(true);const f=pendingAsk;pendingAsk=null;f?.()}

/* ---------- Conversation à la voix ---------- */
let SPOKEN=false;
const Voice={on:false,r:null,state:'',silent:0,u:null,turn:0};
const canSpeak='speechSynthesis' in window;
function voiceState(state,title,text){
 Voice.state=state;const el=$('#voicemode');if(!el)return;
 el.dataset.s=state;$('#vstate').textContent=title;if(text!=null)$('#vtext').textContent=text;
}
function openVoice(){
 if(Voice.on)return;
 if(!Speech){toast('La voix n’est pas disponible sur ce navigateur. Essaie avec Chrome.');return}
 if(AI.ready&&adult()==null){ageGate(openVoice);return}
 record('cancel');audio.pause();
 Voice.on=true;Voice.silent=0;
 /* Sur certains téléphones, la voix doit être débloquée par un toucher. */
 if(canSpeak){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(''))}
 const el=document.createElement('div');el.id='voicemode';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Parler à Siraj AI');
 el.innerHTML=`<p class="vname">Siraj AI</p><button type="button" class="orb" data-a="vtap" aria-label="Parler ou interrompre"><i></i><i></i><i></i></button><p id="vstate" role="status"></p><p id="vtext"></p><button type="button" class="round vclose" data-a="vclose" aria-label="Terminer la conversation">${ico('close',24)}</button>`;
 document.body.append(el);
 listen();
}
function closeVoice(){
 if(!Voice.on)return;
 Voice.on=false;Voice.turn++;
 const r=Voice.r;Voice.r=null;try{r?.abort()}catch{}
 if(canSpeak)speechSynthesis.cancel();
 $('#voicemode')?.remove();
}
function listen(){
 if(!Voice.on)return;
 if(canSpeak)speechSynthesis.cancel();
 const r=new Speech();r.lang='fr-FR';r.interimResults=true;r.continuous=false;
 let heard='',failed='';
 r.onresult=e=>{heard=[...e.results].map(x=>x[0].transcript).join('').trim();if(Voice.r===r)$('#vtext').textContent=heard};
 r.onerror=e=>{failed=e.error};
 r.onend=()=>{
  if(Voice.r!==r||!Voice.on)return;
  Voice.r=null;
  if(heard)return reply(heard);
  if(failed==='not-allowed'||failed==='service-not-allowed')return voiceState('error','Autorise le micro','Dans les réglages du navigateur, puis touche le cercle.');
  if(failed==='network')return voiceState('error','La voix a besoin d’internet','Touche le cercle pour réessayer.');
  if(failed==='audio-capture')return voiceState('error','Aucun micro détecté','');
  if(++Voice.silent<2)return listen();
  voiceState('idle','En pause','Touche le cercle pour parler.');
 };
 Voice.r=r;voiceState('listen','Je t’écoute','');
 try{r.start()}catch{Voice.r=null;voiceState('error','Voix indisponible','Touche le cercle pour réessayer.')}
}
async function reply(text){
 const turn=++Voice.turn;
 Voice.silent=0;voiceState('think','Siraj AI réfléchit…',text);
 if(S.busy){stop();draw(true)}
 const before=S.thread?.messages.length||0;
 SPOKEN=true;const done=ask(text);SPOKEN=false;
 await done;
 if(!Voice.on||turn!==Voice.turn)return;
 const m=S.thread?.messages.at(-1);
 /* Une commande (écouter une sourate) n'ajoute pas de réponse : on rend la main. */
 if(!m||m.role!=='model'||S.thread.messages.length<=before){closeVoice();return}
 say(m.error||[m.notice,plainText(m.text)].filter(Boolean).join(' '));
}
function say(text){
 const clean=String(text).replace(/[*_#•]|\[\[[^\]]*\]\]|https?:\/\/\S+/g,' ').replace(/\s+/g,' ').trim();
 voiceState('speak','Touche le cercle pour m’interrompre',clean);
 if(!canSpeak)return voiceState('idle','Touche le cercle pour parler.',clean);
 const chunks=[];
 for(const part of clean.match(/[^.!?…]+[.!?…]*/g)||[clean]){
  if(chunks.length&&chunks.at(-1).length+part.length<170)chunks[chunks.length-1]+=part;else chunks.push(part);
 }
 const turn=Voice.turn,voice=speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang));
 let i=0;
 const next=()=>{
  if(!Voice.on||turn!==Voice.turn||Voice.state!=='speak')return;
  if(i>=chunks.length)return listen();
  const u=new SpeechSynthesisUtterance(chunks[i++]);u.lang='fr-FR';if(voice)u.voice=voice;
  u.onend=next;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))voiceState('idle','Touche le cercle pour parler.',clean)};
  Voice.u=u;speechSynthesis.speak(u);
 };
 next();
}
function voiceTap(){
 const s=Voice.state;
 if(s==='listen'){try{Voice.r?.stop()}catch{}}
 else if(s==='think')return;
 else{Voice.turn++;Voice.silent=0;listen()}
}

/* ---------- Audios hors ligne ---------- */
const DL={name:'siraj-audio',set:new Set(),job:null};
const canDownload=()=>'caches' in window&&'serviceWorker' in navigator&&location.protocol.startsWith('http');
const isSaved=(voice,n)=>Quran.isOffline(voice,n)||DL.set.has(new URL(Quran.streamURL(voice,n),location.href).href);
async function dlInit(){
 if(!canDownload())return;
 try{DL.set=new Set((await (await caches.open(DL.name)).keys()).map(r=>r.url));refreshAudio()}catch{}
}
async function fetchAudio(url,signal,progress){
 const cache=await caches.open(DL.name);
 let res=null;
 try{res=await fetch(url,{mode:'cors',signal,cache:'no-store'})}
 catch(e){if(e.name==='AbortError'||navigator.onLine===false)throw e}
 if(res){
  if(!res.ok)throw new Error('indisponible');
  const total=+res.headers.get('content-length')||0,parts=[];let got=0;
  const reader=res.body.getReader();
  for(;;){const {done,value}=await reader.read();if(done)break;parts.push(value);got+=value.length;if(total)progress(got/total)}
  const blob=new Blob(parts,{type:'audio/mpeg'});
  await cache.put(url,new Response(blob,{headers:{'Content-Type':'audio/mpeg','Content-Length':String(blob.size)}}));
 }else{
  /* Le serveur ne permet pas de lire le fichier : on le garde tel quel. */
  await cache.put(url,await fetch(url,{mode:'no-cors',signal}));
 }
 DL.set.add(new URL(url,location.href).href);
}
function dlText(){
 const j=DL.job;if(!j)return '';
 return j.total>1?`Sourate ${j.i+1} sur ${j.total}${j.pct?' · '+j.pct+' %':''}`:`Téléchargement${j.pct?' · '+j.pct+' %':'…'}`;
}
const dlPaint=()=>{const el=$('#dltext');if(el)el.textContent=dlText()};
async function download(list){
 if(!canDownload())return toast('Ouvre le site en ligne pour télécharger les audios.');
 if(DL.job)return toast('Un téléchargement est déjà en cours.');
 const voice=P.voice,todo=list.filter(n=>!isSaved(voice,n));
 if(!todo.length)return toast('Déjà disponible hors ligne.');
 navigator.storage?.persist?.().catch(()=>{});
 const job=DL.job={voice,list:todo,i:0,total:todo.length,pct:0,ctrl:new AbortController()};
 refreshAudio();
 try{
  for(;job.i<todo.length;job.i++){
   job.n=todo[job.i];job.pct=0;refreshAudio();
   await fetchAudio(Quran.streamURL(voice,job.n),job.ctrl.signal,p=>{job.pct=Math.round(p*100);dlPaint()});
  }
  toast(todo.length>1?'Sourates disponibles hors ligne':'Disponible hors ligne');
 }catch(e){
  if(e.name!=='AbortError')toast(e.name==='QuotaExceededError'?'Plus assez de place sur l’appareil.':'Téléchargement impossible. Vérifie ta connexion.');
 }finally{DL.job=null;refreshAudio()}
}
const AMMA=Array.from({length:37},(_,i)=>78+i);
function dlPanel(){
 if(!canDownload())return '';
 if(DL.job)return `<div class="dlbar"><span id="dltext" role="status">${dlText()}</span><button class="chip" data-a="dlstop">Arrêter</button></div>`;
 const here=isSaved(P.voice,P.n),amma=AMMA.every(n=>isSaved(P.voice,n));
 return `<div class="dlbar">${here?`<span class="saved">${ico('check',17)}Hors ligne</span>`:`<button class="chip" data-a="dl" data-v="${P.n}">${ico('download',17)}Cette sourate</button>`}${amma?'':`<button class="chip" data-a="dlamma">${ico('download',17)}Juz ʿAmma</button>`}</div>`;
}
const dlButton=n=>!canDownload()?'':isSaved(P.voice,n)?`<span class="ic-btn saved" role="img" aria-label="Disponible hors ligne">${ico('check',17)}</span>`:`<button type="button" class="ic-btn" data-a="dl" data-v="${n}" aria-label="Télécharger pour écouter hors ligne"${DL.job?.n===n?' aria-busy="true"':''}>${ico('download',18)}</button>`;
async function dlSheet(){
 let space='';
 try{const e=await navigator.storage.estimate();space=`<p class="note">Espace utilisé par Siraj AI sur cet appareil : environ ${Math.max(1,Math.round(e.usage/1048576))} Mo.</p>`}catch{}
 sheet('Audios hors ligne',`<p>${DL.set.size?DL.set.size+(DL.set.size>1?' sourates téléchargées.':' sourate téléchargée.'):'Aucune sourate téléchargée. Ouvre l’onglet Coran pour en ajouter.'}</p>${space}${DL.set.size?'<button class="cta" data-a="dlclear">Tout supprimer</button>':''}`,'downloads');
}
async function dlClear(){DL.job?.ctrl.abort();await caches.delete(DL.name);DL.set=new Set();closeSheet();refreshAudio();toast('Audios supprimés')}

/* ---------- Application installable ---------- */
let installEvent=null,waiting=null;
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
const canInstall=()=>location.protocol.startsWith('http')&&!standalone()&&(!!installEvent||isIOS);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if(S.page==='chat'&&!S.thread)view(true)});
addEventListener('appinstalled',()=>{installEvent=null;navigator.storage?.persist?.().catch(()=>{});toast('Siraj AI est installée');draw(true)});
function install(){
 closeSheet();
 if(installEvent){const e=installEvent;e.prompt();e.userChoice.finally(()=>{installEvent=null;draw(true)});return}
 sheet('Installer Siraj AI',isIOS?'<p>Dans Safari, touche le bouton <b>Partager</b>, puis <b>Sur l’écran d’accueil</b>.</p>':'<p>Ouvre le menu du navigateur (⋮), puis <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.</p>','install');
}
function updateNotice(worker){
 waiting=worker;if($('#update'))return;
 const el=document.createElement('button');el.id='update';el.type='button';el.dataset.a='update';el.textContent='Nouvelle version · Actualiser';document.body.append(el);
}
function register(){
 if(!('serviceWorker' in navigator)||!location.protocol.startsWith('http'))return;
 const had=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!reloaded){reloaded=true;location.reload()}});
 navigator.serviceWorker.register('sw.js').then(reg=>{
  if(reg.waiting&&had)updateNotice(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)updateNotice(w)})});
 }).catch(()=>{});
}
addEventListener('DOMContentLoaded',()=>{register();dlInit();
 /* Ancienne clé personnelle : elle n'est plus utilisée. */
 try{localStorage.removeItem('siraj-gemini-key')}catch{}
 const page=new URLSearchParams(location.search).get('p');
 if(['coran','studio','explore','prayer','duas','quiz','circle'].includes(page))go(page);
});
addEventListener('online',()=>header());addEventListener('offline',()=>header());

/* Actions ajoutées */
const MORE={
 adult:setAdult,vclose:closeVoice,vtap:voiceTap,talk:openVoice,
 dl:v=>download([+v]),dlamma:()=>download(AMMA),dlstop:()=>DL.job?.ctrl.abort(),downloads:dlSheet,dlclear:dlClear,
 install,update:()=>{waiting?.postMessage('skip');$('#update')?.remove()}
};
