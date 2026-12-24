/* ---------- Interface ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const prefs=store.get('siraj-v3',{});
const S={page:'chat',thread:null,mode:'chat',draft:'',filter:'all',search:'',sura:'',batch:0,
 dark:false,private:false,
 saved:(prefs.saved||[]).filter(verse),hist:(prefs.hist||[]).filter(t=>t?.messages?.length),
 busy:null};
const look={theme:prefs.light==null?'auto':prefs.light?'light':'dark',accent:'neutre',font:'sans',size:'m',...store.get('siraj-look',{})};
const systemDark=matchMedia('(prefers-color-scheme:dark)');
const isDark=()=>look.theme==='dark'||(look.theme==='auto'&&systemDark.matches);
S.dark=isDark();
const save=()=>store.set('siraj-v3',{...prefs,light:!S.dark,saved:S.saved,hist:S.hist.slice(0,40)});
const b=(act,icon,label,cls='ic-btn',v='',n=20,fill=false)=>`<button type="button" class="${cls}" data-a="${act}" data-v="${esc(v)}" aria-label="${esc(label)}" title="${esc(label)}">${ico(icon,n,fill)}</button>`;
const mark='<i class="mark" aria-hidden="true"></i>';
const seal=(()=>{let d='';for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,r=10.6+1.1*Math.cos(a*12);d+=(i?'L':'M')+(12+r*Math.cos(a)).toFixed(2)+' '+(12+r*Math.sin(a)).toFixed(2)}return `<svg class="seal" viewBox="0 0 24 24" role="img" aria-label="Créateur de Siraj AI"><path fill="#1b84f2" d="${d}Z"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7.4 12.3l3.1 3.1 6-6.3"/></svg>`})();
const creator=()=>`<section class="creator"><div class="avatar">TA</div><h3><span>Tall Abdoul Souaïbou</span>${seal}</h3><p class="alias">ANONYX DEV · Ouagadougou</p><p>Informaticien et ingénieur en intelligence artificielle, certifié en cybersécurité par des instituts privés.</p><div class="tags"><span>Promoteur IA</span><span>Digitalisation</span><span>Cybersécurité</span><span>Polyvalent tech</span></div><p class="phone">${PHONE}</p>${contactButtons()}</section>`;
const TABS=[['chat','chat','Discuter'],['coran','headphones','Coran'],['studio','card','Studio'],['explore','grid','Explorer']];
const SUB={circle:'Cercle',read:'Lectures',prayer:'Prières',duas:'Douas',quiz:'Quiz'};
const tabOf=p=>SUB[p]?'explore':p;
const dayList=['94:5','20:25','1:5','21:107','2:153','94:6','20:26','112:1','20:114','13:28','25:63','71:5','12:92','19:30'];
const todayVerse=()=>verse(dayList[Math.floor(Date.now()/864e5)%dayList.length])||READINGS[0];
let toastT;
function toast(m){const t=$('#toast');(dialog.open?dialog:document.body).append(t);t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2800)}

function applyTheme(){
 const d=document.documentElement;S.dark=isDark();
 d.classList.toggle('dark',S.dark);Object.assign(d.dataset,{accent:look.accent,font:look.font,size:look.size});
 const tint=look.accent==='neutre'?null:ACCENTS.find(a=>a[0]===look.accent)?.[2];
 const base=S.dark?[20,20,19]:[239,239,239],share=tint?(S.dark?.1:.13):0;
 $('meta[name=theme-color]').content='#'+base.map((v,i)=>Math.round(v*(1-share)+(tint?parseInt(tint.slice(1+i*2,3+i*2),16):0)*share).toString(16).padStart(2,'0')).join('');
}
function setLook(name,value,el){
 const r=el.getBoundingClientRect(),d=document.documentElement;
 d.style.setProperty('--x',r.x+r.width/2+'px');d.style.setProperty('--y',r.y+r.height/2+'px');
 const change=()=>{look[name]=value;store.set('siraj-look',look);applyTheme();save();
  el.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===el))};
 (name==='theme'||name==='accent')&&document.startViewTransition?document.startViewTransition(change):change();
}
systemDark.addEventListener('change',applyTheme);
const ACCENTS=[['neutre','Claude','#1a1a1a'],['argile','Argile','#c4623f'],['emeraude','Émeraude','#13795b'],['ocean','Océan','#2f6fd0'],['prune','Prune','#7a54b8'],['or','Or','#a9761d']];
function lookSheet(){
 const seg=(name,items)=>`<div class="seg">${items.map(([v,l])=>`<button data-a="look" data-v="${name}:${v}" aria-pressed="${look[name]===v}">${l}</button>`).join('')}</div>`;
 sheet('Apparence',`<h3>Thème</h3>${seg('theme',[['auto','Auto'],['light','Clair'],['dark','Sombre']])}
 <h3>Couleur</h3><div class="swatches">${ACCENTS.map(([v,l,c])=>`<button data-a="look" data-v="accent:${v}" aria-pressed="${look.accent===v}" style="--c:${c}"><i></i><span>${l}</span></button>`).join('')}</div>
 <h3>Police des réponses</h3>${seg('font',[['sans','Moderne'],['serif','Livre']])}
 <h3>Taille du texte</h3>${seg('size',[['s','Petit'],['m','Normal'],['l','Grand']])}`,'look');
}
const drawer=o=>document.body.classList.toggle('side-open',o);

/* Cadre */
function header(){
 const talk=S.page==='chat'||S.page==='circle';
 const name=S.page==='chat'?(S.thread?.mode==='circle'?'Cercle':'Siraj AI'):SUB[S.page]||TABS.find(t=>t[0]===S.page)?.[2];
 const left=SUB[S.page]?`<button type="button" class="round" data-a="go" data-v="explore" aria-label="Retour">${ico('prev',21)}</button>`:b('drawer','menu','Ouvrir le menu','round burger');
 const title=talk?`<button data-a="mode">${name}${online()?'':'<small>'+(navigator.onLine===false?'Hors ligne':'Bibliothèque')+'</small>'}${ico('down',14)}</button>`:S.page==='prayer'||S.page==='quiz'?`<span class="plain">${name}</span>`:'';
 const home=S.page==='chat'&&!S.thread;
 const right=home?`<div class="duo">${b('find','search','Rechercher une discussion','round')}<button type="button" class="round" data-a="ghost" aria-label="Discussion privée" title="Discussion privée" aria-pressed="${S.private}">${ico('ghost',23)}</button></div>`:b('new','edit','Nouvelle discussion','round');
 const html=`${left}<div class="title">${S.page==='studio'?'<span class="plain">Studio de cartes</span>':title}</div>${right}`;
 const head=$('#head');if(head.dataset.html!==html){head.dataset.html=html;head.innerHTML=html}
}
function tabs(){
 const nav=$('#tabs');
 if(!nav.firstElementChild)nav.innerHTML='<i></i>'+TABS.map(([id,icon,label])=>`<button data-a="go" data-v="${id}">${ico(icon,21)}<span>${label}</span></button>`).join('');
 nav.querySelectorAll('button').forEach(el=>el.dataset.v===tabOf(S.page)?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
 nav.style.setProperty('--tab',TABS.findIndex(t=>t[0]===tabOf(S.page)));
}
function sidebar(){
 if(!$('#side .recents'))$('#side').innerHTML=`<div class="brand">${mark}Siraj AI</div><nav></nav><div class="recents"></div><div class="foot"><label class="search">${ico('search',17)}<input id="hfind" type="search" placeholder="Rechercher" aria-label="Rechercher une discussion"></label>${b('settings','sliders','Paramètres','round')}</div><button class="by" data-a="about">Créé par Tall Abdoul Souaïbou ${seal}</button>`;
 const fav=S.page==='read'&&S.filter==='saved';
 $('#side nav').innerHTML=`<button class="nav" data-a="new">${ico('edit',20)}Nouvelle discussion</button>`+[...TABS,['saved','save','Favoris']].map(([id,icon,label])=>{const on=id==='saved'?fav:tabOf(S.page)===id&&!(id==='explore'&&fav);return `<button class="nav" data-a="go" data-v="${id}" ${on?'aria-current="page"':''}>${ico(icon,20)}${label}</button>`}).join('');
 recents();
}
function recents(){
 const q=norm($('#hfind')?.value||'');
 const list=S.hist.filter(t=>!q||norm(t.title+' '+t.messages.map(m=>m.text).join(' ')).includes(q));
 $('#side .recents').innerHTML=`<h3>Récents</h3>`+(list.map(t=>`<div><button data-a="resume" data-v="${esc(t.id)}">${esc(t.title)}</button>${b('delete','close','Supprimer','ic-btn',t.id,15)}</div>`).join('')||`<p>${S.hist.length?'Aucun résultat.':'Aucune discussion pour l’instant.'}</p>`);
}
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,talk=null;
function composer(){
 const box=$('#dock');
 if(S.page==='studio'){box.innerHTML=exportBar();return}
 if(S.page!=='chat'&&S.page!=='circle'){box.innerHTML='';return}
 if(rec){box.innerHTML=`<p class="heard" id="heard" aria-live="polite">${esc(S.draft)||'Je t’écoute…'}</p><div class="box recbar">${b('reccancel','close','Annuler la dictée','c-btn')}<div class="levels" aria-hidden="true">${Array.from({length:30},(_,i)=>`<i style="--i:${i};--h:${[.4,.9,.6,1,.3,.75][(i*5)%6]}"></i>`).join('')}</div>${b('recstop','stop','Terminer la dictée','c-btn','',17,true)}<button type="button" class="send" data-a="recsend" aria-label="Envoyer">${ico('up',21)}</button></div>`;return}
 const circle=S.page==='circle'||S.thread?.mode==='circle';
 box.innerHTML=`<form id="ask" class="box">${b('plus','add','Ajouter','c-btn','',22)}<textarea id="q" rows="1" maxlength="3200" aria-label="Ta question" placeholder="${circle?'Demande au Cercle':'Demander à Siraj AI'}">${esc(S.draft)}</textarea>${Speech?b('voice','mic','Dicter','c-btn mic','',21):''}<button class="send" id="send"></button></form>`;
 size();
}
function size(){
 const t=$('#q');if(!t)return;
 t.style.height='auto';t.style.height=Math.min(t.scrollHeight,144)+'px';
 $('#ask').classList.toggle('tall',t.scrollHeight>48);
 const send=$('#send'),state=S.busy?'stop':t.value.trim()||!Speech?'up':'wave';
 if(send.dataset.s!==state){send.dataset.s=state;send.innerHTML=ico(state,state==='stop'?17:21,state==='stop');send.setAttribute('aria-label',{stop:'Arrêter',up:'Envoyer',wave:'Parler à Siraj AI'}[state])}
}
function dictate(){
 if(rec||!Speech)return;
 const session={before:S.draft.trim(),done:'',send:false,cancel:false,stop:false,silent:0};
 const start=()=>{
  const r=new Speech();r.lang='fr-FR';r.interimResults=true;r.continuous=false;
  let piece='';
  r.onresult=e=>{
   piece=[...e.results].map(x=>x[0].transcript).join('').trim();
   S.draft=[session.before,session.done,piece].filter(Boolean).join(' ');
   const el=$('#heard');if(el){el.textContent=S.draft;el.scrollTop=el.scrollHeight}
  };
  r.onerror=e=>{if(!['aborted','no-speech'].includes(e.error)){session.stop=true;toast(e.error==='not-allowed'?'Autorise le micro pour dicter.':e.error==='network'?'La dictée a besoin d’internet.':'Dictée indisponible.')}};
  r.onend=()=>{
   if(rec!==r)return;
   if(piece){session.done=[session.done,piece].filter(Boolean).join(' ');session.silent=0}else session.silent++;
   if(!session.stop&&session.silent<3){try{start();return}catch{}}
   rec=talk=null;if(session.cancel)S.draft=session.before;
   composer();
   if(session.send&&S.draft&&!session.cancel)ask(S.draft);
  };
  r.start();rec=r;talk=session;
 };
 try{start();composer()}catch{toast('Dictée indisponible.')}
}
function record(how){
 if(!rec)return;
 talk.stop=true;
 if(how==='cancel'){talk.cancel=true;rec.abort()}else{talk.send=how==='send';rec.stop()}
}

/* Vues */
function verseCard(id){
 const r=verse(id);if(!r)return '';
 return `<article class="verse"><header><button data-a="verse" data-v="${id}">${esc(refText(r))}</button>${b('save','save',S.saved.includes(id)?'Retirer des favoris':'Ajouter aux favoris','ic-btn',id,18,S.saved.includes(id))}</header><div class="ar" lang="ar" dir="rtl">${arabicWords(id,r.ar)}</div><p class="fr">${r.fr}</p></article>`;
}
function md(text){
 const inline=s=>s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>');
 let out='',list='';
 const close=()=>{if(list){out+='</'+list+'>';list=''}};
 for(const line of esc(text).split('\n')){
  const m=line.match(/^\s*(?:([-*•])|(\d+)[.)])\s+(.*)/),h=line.match(/^\s*#{1,6}\s+(.*)/);
  if(m){const kind=m[2]?'ol':'ul';if(list!==kind){close();out+='<'+kind+(m[2]?' start="'+m[2]+'"':'')+'>';list=kind}out+='<li>'+inline(m[3])+'</li>'}
  else if(h){close();out+='<h4>'+inline(h[1])+'</h4>'}
  else if(line.trim()){close();out+='<p>'+inline(line)+'</p>'}
 }
 close();return out;
}
function words(text,fresh){
 const html=md(text);
 if(!fresh)return html;
 let i=0;
 return html.split(/(<[^>]+>)/).map(part=>part.startsWith('<')?part:part.split(/(\s+)/).map(w=>w.trim()?`<span class="word" style="animation-delay:${Math.min(i++*22,1600)}ms">${w}</span>`:w).join('')).join('');
}
const diag=m=>m.code&&new URLSearchParams(location.search).has('diag')?' (code '+esc(m.code)+')':'';
function message(m,i,fresh){
 if(m.role==='user')return `<div class="you" dir="auto">${esc(m.text)}</div>`;
 const last=i===S.thread.messages.length-1;
 if(m.error)return `<div class="ai in"><div class="fail"><b>Siraj AI n’a pas pu répondre</b><p>${esc(m.error)}${diag(m)}</p>${last&&!m.limit?'<div><button class="chip solid" data-a="retry">Réessayer</button><button class="chip" data-a="offline">Réponse de la bibliothèque</button></div>':''}</div></div>`;
 const next=m.next||verse(rel[m.refs?.at(-1)])?.question;
 return `<div class="ai ${fresh===true?'in':''}">${m.notice?`<div class="notice"><p>${esc(m.notice)}${diag(m)}</p>${last&&m.retry?'<button class="chip" data-a="retry">Réessayer</button>':''}</div>`:''}${m.scene?`<p class="scene">${esc(m.scene)}</p>`:''}${words(m.text,fresh===true)}${(m.refs||[]).map(verseCard).join('')}
 ${m.contact||/22603996469|03 99 64 69/.test(m.text)?contactButtons():''}
 <div class="actions">${b('copy','copy','Copier','ic-btn',i,17)}${navigator.share?b('sharemsg','share','Partager','ic-btn',i,17):''}${b('msgcard','card','En faire une carte','ic-btn',i,18)}${last?b('retry','refresh','Réessayer','ic-btn','',17):''}${last&&next?`<button class="chip follow" data-a="follow" data-v="${esc(next)}">${esc(next)}</button>`:''}</div>${last?`<div class="sign">${mark}<small>Siraj AI peut se tromper. Vérifie les sources.</small></div>`:''}</div>`;
}
const thumb=n=>{const i=stories.findIndex(s=>s.name===n);return `<span class="thumb" style="--x:${(i%4)*100/3}%;--y:${i<4?0:100}%"></span>`};
function readRows(){
 const base=S.filter==='saved'?S.saved.map(verse):READINGS;
 const rows=findRows(S.search,base.filter(r=>S.filter==='all'||S.filter==='saved'||(S.filter==='stories'&&r.name)||(S.filter==='life'&&!r.name)));
 return rows.map(r=>`<div class="item"><button class="row" data-a="verse" data-v="${r.id}"><span><b>${r.title}</b><small>${esc(refText(r))}</small></span></button>${b('save','save','Favori','ic-btn',r.id,18,S.saved.includes(r.id))}</div>`).join('')||`<p class="empty">${S.filter==='saved'&&!S.search?'Touche le marque-page d’un verset pour le retrouver ici.':'Aucun résultat.'}</p>`;
}
function suraRows(){
 const q=norm(S.sura).replace(/^sourate /,'').replaceAll(' ','');
 return Quran.chapters.filter(c=>!q||(/^\d+$/.test(q)?c.id===+q:norm(c.name+c.ar+c.fr).replaceAll(' ','').replaceAll('-','').includes(q.replaceAll('-','')))).map(c=>`<div class="item" ${c.id===P.n?'aria-current="true"':''}><button class="row" data-a="track" data-v="${c.id}"><span class="no">${c.id}</span><span><b>${c.name}</b><small>${c.fr} · ${c.count} versets</small></span><span lang="ar" dir="rtl">${c.ar}</span></button>${dlButton(c.id)}${b('sura','book','Lire','ic-btn',c.id,18)}</div>`).join('')||'<p class="empty">Aucune sourate trouvée.</p>';
}
function playerCard(){
 const c=Quran.chapters[P.n-1];
 return `<div class="name">${c.name}</div><small>${c.fr} · ${c.count} versets</small>
 <select id="voice" aria-label="Récitateur">${Quran.voices.map(v=>`<option value="${v.id}" ${v.id===P.voice?'selected':''}>${v.name}</option>`).join('')}</select>
 <div class="seek"><span id="t0">0:00</span><input id="seek" type="range" min="0" max="100" value="0" aria-label="Position"><span id="t1">–:––</span></div>
 <div class="controls"><button class="ic-btn" data-a="loop" aria-label="Répéter" aria-pressed="${audio.loop}">${ico('loop',20)}</button>${b('prev','rew','Précédente')}<button class="play" data-a="play" aria-label="${P.on?'Pause':'Écouter'}">${ico(P.on?'pause':'play',24,true)}</button>${b('next','forw','Suivante')}${b('sura','book','Lire le texte','ic-btn',P.n)}</div>${dlPanel()}`;
}
function view(keep){
 const v=$('#view'),y=v.scrollTop;
 if(PAGES[S.page]){v.innerHTML=PAGES[S.page]();v.scrollTop=keep?y:0;AFTER[S.page]?.();return}
 let h='';
 if(S.page==='chat'&&!S.thread)h=homePage();
 else if(S.page==='chat')h=`<div class="col thread" aria-live="polite">${S.thread.messages.map((m,i)=>message(m,i)).join('')}${S.busy?`<div class="wait" role="status">${mark}<span>Siraj AI réfléchit…</span></div>`:''}</div>`;
 else if(S.page==='coran')h=`<div class="col in"><h2 class="page">Coran</h2><div class="player" id="player">${playerCard()}</div><label class="search">${ico('search',17)}<input id="sfind" type="search" value="${esc(S.sura)}" placeholder="Nom ou numéro de sourate" aria-label="Rechercher une sourate"></label><div class="list" id="suras">${suraRows()}</div></div>`;
 else if(S.page==='circle')h=`<div class="col in"><h2 class="page">Cercle des prophètes</h2><div class="list">${stories.map(s=>`<div class="item"><button class="row" data-a="story" data-v="${s.name}">${thumb(s.name)}<span><b>${s.name}</b><small>${s.title}</small></span><span lang="ar" dir="rtl">${s.ar}</span></button></div>`).join('')}</div></div>`;
 else h=`<div class="col in"><h2 class="page">${S.filter==='saved'?'Favoris':'Lectures'}</h2><label class="search">${ico('search',17)}<input id="rfind" type="search" value="${esc(S.search)}" placeholder="Thème, nom ou verset" aria-label="Rechercher"></label><div class="filters">${[['all','Tout'],['stories','Prophètes'],['life','Vie quotidienne'],['saved','Favoris']].map(([k,l])=>`<button class="chip" data-a="filter" data-v="${k}" aria-pressed="${S.filter===k}">${l}</button>`).join('')}</div><div class="list" id="rows">${readRows()}</div></div>`;
 v.innerHTML=h;
 v.scrollTop=keep?y:0;
}
function draw(keep){header();view(keep);composer();tabs();sidebar();syncAudio();edges()}
const bottom=smooth=>{const v=$('#view');v.scrollTo({top:v.scrollHeight,behavior:smooth?'smooth':'instant'})};
function edges(){const v=$('#view'),d=$('#down');d.classList.toggle('show',S.page==='chat'&&!!S.thread&&v.scrollHeight-v.scrollTop-v.clientHeight>140)}
function go(page){
 drawer(false);closeSheet();record('cancel');
 if(page==='saved'){S.filter='saved';page='read'}else if(page==='read'&&S.filter==='saved')S.filter='all';
 S.page=page;draw();if(page==='chat'&&S.thread)bottom();
}
function newChat(){stop();S.thread=null;S.draft='';S.private=false;go('chat')}

/* Feuilles */
const dialog=$('#sheet');
function sheet(title,html,id=''){
 const already=dialog.open;
 dialog.dataset.id=id;dialog.classList.remove('leaving');dialog.style.cssText='';
 dialog.innerHTML=`<div class="grab"></div><header><h2>${esc(title)}</h2>${b('close','close','Fermer','round')}</header><div class="body">${html}</div>`;
 if(!already)dialog.showModal();
 document.body.classList.add('sheet-open');
 if(matchMedia('(max-width:599px)').matches){
  const natural=dialog.offsetHeight,medium=Math.round(innerHeight*.66);
  dialog.dataset.min=Math.min(natural,medium);
  dialog.dataset.max=natural>medium?Math.round(innerHeight*.94):natural;
  dialog.style.height=(id.startsWith('sura:')?Math.round(innerHeight*.94):Math.min(natural,medium))+'px';
  if(id.startsWith('sura:')){dialog.dataset.max=Math.round(innerHeight*.94);dialog.dataset.min=medium}
 }
 document.activeElement?.blur();
}
function closeSheet(animate){
 if(!dialog.open)return;
 const end=()=>{document.body.append($('#toast'));dialog.close();dialog.innerHTML='';dialog.dataset.id='';dialog.style.cssText='';dialog.classList.remove('leaving')};
 document.body.classList.remove('sheet-open');
 if(!animate)return end();
 dialog.classList.add('leaving');dialog.style.translate='0 100%';
 setTimeout(()=>{if(dialog.classList.contains('leaving'))end()},260);
}
const opt=(a,icon,label,v='')=>`<button class="opt" data-a="${a}" data-v="${esc(v)}">${ico(icon,20)}<span>${label}</span>${ico('next',16)}</button>`;
function verseSheet(id){
 const r=verse(id);if(!r)return;
 const [s,a]=id.split(':');
 sheet(r.title,`${verseCard(id)}<p>${r.note}</p><button class="cta" data-a="study" data-v="${id}">En discuter avec Siraj AI</button><div class="group">${opt('listen','headphones','Écouter la sourate '+esc(r.sura),s)}${opt('sura','book','Lire la sourate',s+':'+a)}${opt('versecard','card','En faire une carte',id)}${opt('copyverse','copy','Copier le verset',id)}</div><p class="note"><a href="https://quran.com/fr/${s}/${a}" target="_blank" rel="noopener noreferrer">Vérifier sur Quran.com</a> · Traduction du sens et commentaire proposés par Siraj AI.</p>`,'verse:'+id);
}
async function suraSheet(value){
 const [n,a]=String(value).split(':').map(Number),c=Quran.chapters[n-1];if(!c)return;
 const id='sura:'+n;
 sheet(c.name,`<button class="cta" data-a="listen" data-v="${n}">Écouter la sourate</button><div id="text"><p class="empty">Chargement…</p></div><p class="note">Texte arabe · <a href="https://alquran.cloud/credits" target="_blank" rel="noopener noreferrer">AlQuran Cloud</a> et <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer">Tanzil Project</a></p>`,id);
 try{
  const lines=await Quran.verses(n);
  if(dialog.dataset.id!==id)return;
  const num=new Intl.NumberFormat('ar-EG',{useGrouping:false});
  $('#text').innerHTML=`<div class="full" lang="ar" dir="rtl">${lines.map((l,i)=>`<span id="a${i+1}">${i+1===a?`<mark>${esc(l)}</mark>`:esc(l)}</span> <i>﴿${num.format(i+1)}﴾</i>`).join(' ')}</div>`;
  if(a)$('#a'+a)?.scrollIntoView({block:'center'});
 }catch{if(dialog.dataset.id===id)$('#text').innerHTML='<p class="empty">Texte indisponible. Vérifie ta connexion.</p>'}
}
function modeSheet(){
 drawer(false);
 const circle=S.page==='circle'||S.thread?.mode==='circle';
 const item=(v,on,title,sub)=>`<button class="opt" data-a="space" data-v="${v}"><span><b>${title}</b><br><small class="note">${sub}</small></span>${on?ico('check',20):''}</button>`;
 sheet('Siraj AI',`<div class="group">${item('chat',!circle,'Discussion','Tes questions, simplement')}${item('circle',circle,'Cercle des prophètes','Huit récits à explorer')}</div>`,'mode');
}
function settings(){
 drawer(false);
 sheet('Paramètres',`<input class="field" id="prenom" maxlength="24" placeholder="Ton prénom (facultatif)" aria-label="Ton prénom" value="${esc(lsGet('siraj-prenom',''))}"><div class="group">${opt('appearance','sun','Apparence')}${canDownload()?opt('downloads','download','Audios hors ligne'):''}${canInstall()?opt('install','phone','Installer l’application'):''}${AI.ready&&adult()===false?opt('reage','stars','Activer l’IA en ligne'):''}</div>
 <div class="group">${opt('intro','book','Revoir la présentation')}${opt('about','info','À propos et créateur')}${S.hist.length?`<button class="opt" data-a="clear">${ico('trash',20)}<span>Effacer l’historique</span></button>`:''}</div>`,'settings');
}
function about(){sheet('À propos',`${creator()}<p><b>Siraj AI</b> : <span lang="ar">سِرَاج</span>, « sirāj », signifie « lampe ». Elle aide à explorer l’islam en français, dans le respect de toutes les convictions.</p><p>Siraj AI peut se tromper et n’est pas une autorité religieuse. Pour un avis personnel, consulte une personne qualifiée. Dans le Cercle, les scènes sont imaginées et les prophètes ne sont pas les auteurs des réponses.</p><h3>Sources</h3><p>Récitations : <a href="https://www.mp3quran.net/fr" target="_blank" rel="noopener noreferrer">MP3Quran</a> (lecture Ḥafṣ). Texte arabe : <a href="https://alquran.cloud" target="_blank" rel="noopener noreferrer">AlQuran Cloud</a>. <a href="LICENCES.txt">Licences des polices</a>.</p><h3>Confidentialité</h3><p>Favoris et discussions restent sur cet appareil. Les questions posées en ligne sont transmises à un service d’intelligence artificielle externe. <a href="confidentialite.html">En savoir plus</a></p><p class="links"><a href="douas.html">Douas</a> · <a href="sourates.html">Sourates</a> · <a href="faq.html">Questions fréquentes</a></p>`)}

/* Audio */
const audio=new Audio();audio.preload='none';
const last=store.get('siraj-v3:coran',{});
const P={n:Quran.chapters[last.index-1]?last.index:1,voice:Quran.voices.some(v=>v.id===last.voice)?last.voice:'muaiqly',on:false,loaded:'',started:false};
const fmt=x=>Math.floor((x||0)/60)+':'+String(Math.floor((x||0)%60)).padStart(2,'0');
function play(n=P.n,voice=P.voice){
 const id=voice+'-'+n;P.n=n;P.voice=voice;P.started=true;
 if(P.loaded!==id){P.loaded=id;audio.src=Quran.audioURL(voice,n)}
 store.set('siraj-v3:coran',{voice,index:n});
 audio.play().catch(e=>{if(e.name!=='AbortError'){P.loaded='';toast('Audio indisponible. Vérifie ta connexion.')}});
 P.on=true;refreshAudio();
}
const toggle=()=>P.on?audio.pause():play();
function refreshAudio(){
 if(S.page==='coran'){$('#player').innerHTML=playerCard();$('#suras').innerHTML=suraRows()}
 syncAudio();
}
function syncAudio(){
 const m=$('#mini'),show=P.started&&S.page!=='coran';
 m.hidden=!show;
 m.innerHTML=show?`<b>${Quran.chapters[P.n-1].name}</b><button class="ic-btn" data-a="play" aria-label="${P.on?'Pause':'Écouter'}">${ico(P.on?'pause':'play',18,true)}</button>${b('stopaudio','close','Fermer le lecteur','ic-btn','',17)}`:'';
 clock();
}
function clock(){
 const s=$('#seek');if(!s)return;
 const same=P.loaded===P.voice+'-'+P.n,d=same&&isFinite(audio.duration)?audio.duration:0,t=same?audio.currentTime:0;
 s.disabled=!d;s.max=d||100;if(document.activeElement!==s)s.value=t;
 $('#t0').textContent=fmt(t);$('#t1').textContent=d?fmt(d):'–:––';
}
audio.addEventListener('timeupdate',clock);audio.addEventListener('loadedmetadata',clock);
audio.addEventListener('play',()=>{P.on=true;refreshAudio()});
audio.addEventListener('pause',()=>{P.on=false;refreshAudio()});
audio.addEventListener('ended',()=>{P.n<114?play(P.n+1):audio.pause()});
audio.addEventListener('error',()=>{if(P.loaded){P.loaded='';P.on=false;refreshAudio();toast('Audio indisponible. Vérifie ta connexion.')}});
/* « Écoute la sourate Yassine », « lis la sourate 18 » */
function command(q){
 const m=norm(q).match(/^(ecouter|ecoute|recite|lance|joue|lis|lire|ouvre|affiche) (?:la |le )?(?:sourate |surah )(.+)$/);
 if(!m)return false;
 const plain=s=>norm(s).replace(/^(al|an|ar|as|at|az|ad|ash)[- ]/,'').replace(/[- ]/g,'');
 const c=Quran.chapters.find(c=>c.id===+m[2]||plain(c.name)===plain(m[2])||plain(c.fr)===plain(m[2])||({yassine:36,yassin:36,bakara:2,youssouf:12})[plain(m[2])]===c.id);
 if(!c)return false;
 if(['lis','lire','ouvre','affiche'].includes(m[1]))suraSheet(c.id);else{go('coran');play(c.id)}
 return true;
}

/* Discussion */
function stop(){
 const c=S.busy;if(!c)return;
 S.busy=null;c.abort();
 /* On garde ce qui était déjà écrit. */
 if(c.partial&&c.thread){c.thread.messages.push({role:'model',text:c.partial,refs:[],model:'Siraj AI'});save()}
}
async function ask(input,forced){
 const q=String(input||'').trim();
 if(!q||S.busy)return;
 const spoken=SPOKEN;
 if(!forced&&command(q)){S.draft='';composer();return}
 if(AI.ready&&adult()==null&&navigator.onLine!==false){closeSheet();S.draft=q;draw();ageGate(()=>ask(q,forced));return}
 S.draft='';
 closeSheet();drawer(false);
 const names=named(q);
 if(!S.thread)S.thread={id:Date.now().toString(36),title:q.slice(0,70),mode:S.page==='circle'?'circle':'chat',messages:[],...(S.private?{private:true}:{})};
 const t=S.thread;
 if(forced||(q.includes('@')&&names.length))t.mode=forced||'circle';
 const history=t.messages.slice(-10);
 t.messages.push({role:'user',text:q});
 if(!t.private)S.hist=[t,...S.hist.filter(x=>x.id!==t.id)];save();
 const ctrl=new AbortController();ctrl.thread=t;S.busy=ctrl;S.page='chat';
 draw(true);
 const view_=$('#view'),mine=()=>[...view_.querySelectorAll('.you')].at(-1);
 const toQuestion=()=>{const el=mine();if(el)view_.scrollTo({top:el.offsetTop-70,behavior:'smooth'})};
 toQuestion();
 let result;
 if(online()){
  let frame=0;
  const paint=()=>{
   frame=0;
   if(S.busy!==ctrl||S.thread!==t||S.page!=='chat')return;
   let el=$('#live');
   if(!el){$('.wait')?.remove();$('.thread').insertAdjacentHTML('beforeend','<div class="ai streaming" id="live"></div>');el=$('#live')}
   el.innerHTML=md(ctrl.partial);
  };
  try{result=await AI.ask({question:q,history,mode:t.mode,readings:READINGS,signal:ctrl.signal,spoken,onText:text=>{ctrl.partial=text;frame||=requestAnimationFrame(paint)}})}
  catch(e){if(S.busy!==ctrl)return;cancelAnimationFrame(frame);ctrl.partial='';result=fallback(q,history,e)}
 }else{
  await new Promise(r=>setTimeout(r,420));
  result=resolveQuestion(q,history);
 }
 if(S.busy!==ctrl)return;
 S.busy=null;
 finish(t,result,history,names,!!ctrl.partial);
}
/* Si l'IA en ligne ne répond pas, la bibliothèque prend le relais quand elle le peut. */
function fallback(q,history,e){
 const r=resolveQuestion(q,history),limit=e.code==='limit',code=limit?'':String(e.code||'');
 if(r.unknown||(!r.refs.length&&!r.contact))return {text:'',refs:[],error:e.message,limit,code};
 return {...r,notice:limit?e.message:e.message+' Voici en attendant une réponse de la bibliothèque.',retry:!limit,code};
}
function finish(t,result,history,names=[],streamed=false){
 if(t.mode==='circle'&&!result.error){
  const host=result.host||verse(result.refs[0])?.name||names[0];result.host=host;
  if(host&&result.refs.some(id=>verse(id)?.name===host)&&!history.some(m=>m.host===host))result.scene=story(host).scene;
 }else{delete result.host;delete result.scene}
 t.messages.push({...result,role:'model'});save();
 if(S.thread!==t||S.page!=='chat'){sidebar();return}
 const v=$('#view'),top=v.scrollTop;
 header();composer();sidebar();view(true);
 const last=$('.thread').lastElementChild;
 if(!streamed&&!result.error)last.outerHTML=message(t.messages.at(-1),t.messages.length-1,true);
 v.scrollTop=top;
 if(!streamed){const el=[...v.querySelectorAll('.you')].at(-1);el&&v.scrollTo({top:el.offsetTop-70,behavior:'smooth'})}
 edges();
}
function answerOffline(){
 const t=S.thread;if(!t||S.busy)return;
 t.messages.pop();
 const q=t.messages.at(-1).text,history=t.messages.slice(-11,-1);
 finish(t,resolveQuestion(q,history),history,named(q));
}
function retry(){
 const m=S.thread?.messages;if(!m||S.busy)return;
 m.pop();const q=m.pop();ask(q.text,S.thread.mode);
}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Copié')}catch{sheet('Copier',`<textarea class="field" style="height:40dvh">${esc(text)}</textarea>`)}}
const verseText=id=>{const r=verse(id);return `${r.ar}\n${r.fr}\n(${refText(r)})`};
function toggleSaved(id){
 const has=S.saved.includes(id);
 S.saved=has?S.saved.filter(x=>x!==id):[id,...S.saved];save();
 document.querySelectorAll(`[data-a=save][data-v="${id}"]`).forEach(el=>el.innerHTML=ico('save',18,!has));
 if(S.page==='read'&&S.filter==='saved')$('#rows').innerHTML=readRows();
 toast(has?'Retiré des favoris':'Ajouté aux favoris');
}
function insert(text){
 closeSheet();
 if(!$('#q'))go('chat');
 S.draft=(S.draft+' '+text).trim()+' ';const t=$('#q');t.value=S.draft;t.focus();size();
}
const pickRows=q=>findRows(q,READINGS).map(r=>`<button class="opt" data-a="insert" data-v="${r.id}"><span>${r.title}<br><small class="note">${esc(refText(r))}</small></span>${ico('add',17)}</button>`).join('')||'<p class="empty">Aucun résultat.</p>';

/* Événements */
const ACT={
 ...MORE,space:v=>{closeSheet();if(v==='circle'){stop();S.thread=null;go('circle')}else newChat()},reage:()=>{closeSheet();ageGate()},
 word:wordSheet,explain:v=>{const [s,a,n]=v.split(':'),id=s+':'+a,w=verse(id).ar.split(' ').filter(isWord)[+n];stop();S.thread=null;S.page='chat';ask('Explique le mot arabe « '+w+' » dans le verset ('+id+')','chat')},
 duacat:v=>{duaCat=v;draw(true)},duacopy:v=>{const d=dua(v);copy(`${d.ar}\n${d.tr}\n${d.fr}\n(${d.src})`)},
 duacard:v=>toCard({type:'dua',dua:v}),versecard:v=>toCard({type:'verse',verse:v}),
 msgcard:v=>toCard({type:'quote',text:clip(plainText(S.thread.messages[+v].text),420),sign:'Réponse de Siraj AI'}),
 sharemsg:v=>{const m=S.thread.messages[+v];navigator.share({text:[plainText(m.text),...(m.refs||[]).filter(verse).map(verseText),'— Siraj AI'].join('\n\n')}).catch(e=>{if(e.name!=='AbortError')ACT.copy(v)})},
 compass:startCompass,locate,quizstart:quizStart,quizpick:quizPick,quiznext:quizNext,
 sttype:v=>studioSet('type',v),sttheme:v=>studioSet('theme',v),stratio:v=>studioSet('ratio',v),stwish:v=>studioSet('wish',v),
 stidea:()=>{const i=RAPPELS.indexOf(ST.text);Object.assign(ST,{sign:'Rappel · Siraj'});studioSet('text',RAPPELS[(i+1)%RAPPELS.length])},
 stai:(v,el)=>writeCard(el),stsave:saveCard,stshare:shareCard,
 stverses:()=>sheet('Choisir un verset',`<div class="group">${READINGS.map(r=>`<button class="opt" data-a="stverse" data-v="${r.id}"><span><b>${r.title}</b><br><small class="note">${esc(refText(r))}</small></span></button>`).join('')}</div>`,'pick'),
 stduas:()=>sheet('Choisir une doua',`<div class="group">${DUAS.map(d=>`<button class="opt" data-a="stdua" data-v="${d.id}"><span><b>${d.title}</b><br><small class="note">${d.src}</small></span></button>`).join('')}</div>`,'pick'),
 stverse:v=>{closeSheet();studioSet('verse',v)},stdua:v=>{closeSheet();studioSet('dua',v)},
 drawer:()=>drawer(!document.body.classList.contains('side-open')),
 go:v=>go(v),new:newChat,
 resume:v=>{const t=S.hist.find(x=>x.id===v);if(t){stop();S.thread=t;go('chat')}},
 delete:v=>sheet('Supprimer ?',`<p>Cette discussion sera supprimée.</p><button class="cta" data-a="erase" data-v="${esc(v)}">Supprimer</button>`),
 clear:()=>sheet('Effacer l’historique ?',`<p>Toutes les discussions de ce navigateur seront supprimées.</p><button class="cta" data-a="erase" data-v="all">Tout effacer</button>`),
 erase:v=>{S.hist=v==='all'?[]:S.hist.filter(t=>t.id!==v);if(S.thread&&(v==='all'||S.thread.id===v)){stop();S.thread=null}save();closeSheet();draw()},
 settings,about,close:()=>closeSheet(true),mode:modeSheet,appearance:lookSheet,
 look:(v,el)=>setLook(...v.split(':'),el),offline:()=>answerOffline(),down:()=>bottom(true),
 intro:()=>{closeSheet();onboard(0)},obnext:v=>onboard(+v),obdone:()=>endIntro(),
 sample:v=>ask(options[S.batch][+v][2],v==='1'?'circle':'chat'),
 refresh:()=>{S.batch=(S.batch+1)%options.length;view(true)},
 find:()=>sheet('Rechercher',`<label class="search">${ico('search',17)}<input id="ffind" type="search" placeholder="Dans tes discussions" aria-label="Rechercher"></label><div class="group found" id="found">${foundRows('')}</div>`,'find'),
 ghost:()=>{S.private=!S.private;draw()},
 plus:()=>sheet('Ajouter',`<div class="group">${opt('mention','at','Mentionner un prophète')}${opt('pick','book','Insérer un verset')}</div>`),
 mention:()=>sheet('Mentionner un prophète',`<div class="list">${stories.map(s=>`<div class="item"><button class="row" data-a="who" data-v="${s.name}">${thumb(s.name)}<span><b>${s.name}</b></span><span lang="ar">${s.ar}</span></button></div>`).join('')}</div>`),
 who:v=>insert('@'+v),
 story:v=>{stop();S.thread=null;S.page='chat';ask('@'+v+', raconte-moi.','circle')},
 pick:()=>sheet('Insérer un verset',`<input class="field" id="pfind" type="search" placeholder="Thème ou référence" aria-label="Rechercher un verset"><div class="group" id="picks">${pickRows('')}</div>`),
 insert,voice:dictate,recstop:()=>record('stop'),recsend:()=>record('send'),reccancel:()=>record('cancel'),
 verse:verseSheet,save:toggleSaved,
 study:v=>{stop();S.thread=null;S.page='chat';ask(verse(v).question+' ('+v+')','chat')},
 follow:v=>ask(v),retry,
 copy:v=>{const m=S.thread.messages[+v];copy([m.text,...(m.refs||[]).filter(verse).map(verseText)].join('\n\n'))},
 copyverse:v=>copy(verseText(v)),
 filter:v=>{S.filter=v;view();sidebar()},
 sura:suraSheet,
 listen:v=>{closeSheet();play(+v);if(S.page!=='coran')toast('Lecture lancée')},
 track:v=>{if(P.n===+v&&P.started)toggle();else{play(+v);$('#view').scrollTo({top:0,behavior:'smooth'})}},
 play:toggle,prev:()=>play(P.n===1?114:P.n-1),next:()=>play(P.n===114?1:P.n+1),
 loop:(v,el)=>{audio.loop=!audio.loop;el.setAttribute('aria-pressed',audio.loop)},
 stopaudio:()=>{P.started=false;audio.pause();syncAudio()},
};
document.addEventListener('click',e=>{
 if(e.target.id==='scrim')return drawer(false);
 if(e.target===dialog)return closeSheet(true);
 const el=e.target.closest('[data-a]');
 if(el)ACT[el.dataset.a]?.(el.dataset.v,el);
});
document.addEventListener('submit',async e=>{
 e.preventDefault();
 if(e.target.id==='ask'){if(S.busy){stop();draw(true);bottom()}else if(!$('#q').value.trim()&&Speech)openVoice();else ask($('#q').value)}
});
document.addEventListener('input',e=>{
 const {id,value}=e.target;
 if(e.target.dataset.k){ST[e.target.dataset.k]=value;saveStudio();repaint()}
 else if(id==='q'){S.draft=value;size()}
 else if(id==='rfind'){S.search=value;$('#rows').innerHTML=readRows()}
 else if(id==='sfind'){S.sura=value;$('#suras').innerHTML=suraRows()}
 else if(id==='pfind')$('#picks').innerHTML=pickRows(value);
 else if(id==='hfind')recents();
 else if(id==='prenom'){lsSet('siraj-prenom',value.slice(0,24));if(S.page==='chat'&&!S.thread)view(true)}
 else if(id==='ffind')$('#found').innerHTML=foundRows(value);
 else if(id==='seek')audio.currentTime=+value;
});
document.addEventListener('change',e=>{if(e.target.id==='city'||e.target.id==='method'){PR[e.target.id]=e.target.value;lsSet('siraj-priere',PR);draw(true)}else if(e.target.id==='voice'){if(P.on)play(P.n,e.target.value);else{P.voice=e.target.value;store.set('siraj-v3:coran',{voice:P.voice,index:P.n});refreshAudio()}}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){drawer(false);closeVoice()}
 if(e.key==='Enter'&&e.target.classList?.contains('w'))e.target.click();
 if(e.target.id==='q'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();ask(e.target.value)}
});
const touch=matchMedia('(pointer:coarse)').matches;
document.addEventListener('focusin',e=>{if(touch&&e.target.id==='q')document.body.classList.add('typing')});
document.addEventListener('focusout',e=>{if(e.target.id==='q')setTimeout(()=>{if(document.activeElement?.id!=='q')document.body.classList.remove('typing')},150)});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeSheet(true)});

const lettres=w=>[...w].map((l,i)=>`<b style="--i:${i}">${l}</b>`).join('');
const petals=`<svg class="bloom" viewBox="0 0 100 100" aria-hidden="true">${Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45} 50 50)"><path style="--i:${i}" d="M50 1C55 10 60 12 62 18 59 23 54 28 50 35 46 28 41 23 38 18 40 12 45 10 50 1Z"/></g>`).join('')}<circle cx="50" cy="50" r="6"/></svg>`;
function splash(done){
 const el=document.createElement('div');el.id='splash';
 el.innerHTML=`${petals}<div class="wordmark" aria-label="Siraj AI">${lettres('Siraj')}<b class="tag" style="--i:6">AI</b></div><p>L’IA musulmane</p><small>par ANONYX DEV</small>`;
 document.body.append(el);
 let over=false;
 const end=()=>{if(over)return;over=true;el.classList.add('out');setTimeout(()=>el.remove(),480);done()};
 el.addEventListener('click',end);setTimeout(end,matchMedia('(prefers-reduced-motion:reduce)').matches?400:1850);
}
function onboard(i){
 let el=$('#intro');
 if(!el){el=document.createElement('div');el.id='intro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Présentation de Siraj AI');document.body.append(el)}
 const row=(icon,t,s)=>`<li><i>${ico(icon,21)}</i><div><b>${t}</b><small>${s}</small></div></li>`;
 const pages=[
  `${petals}<h1 class="wordmark">Siraj AI</h1><p class="lead">Une IA musulmane pour apprendre, lire et réfléchir.</p><p>En arabe, <i>sirāj</i> veut dire « la lampe ».</p>`,
  `<h2>Ce que tu peux faire</h2><ul>${row('chat','Discuter','Écris ou parle : pose tes questions simplement.')}${row('headphones','Écouter le Coran','114 sourates, trois récitateurs.')}${row('group','Entrer dans le Cercle','Huit récits de prophètes.')}${row('card','Créer des cartes','Versets, douas, vœux : en image.')}${row('mosque','Prier','Horaires, qibla et douas.')}</ul>`,
  `<h2>Avant de commencer</h2><ul>${row('info','Siraj AI peut se tromper','Vérifie toujours les sources.')}${row('group','Ce n’est pas un savant','Pour un avis religieux, consulte une personne qualifiée.')}${row('download','Même sans internet','Coran téléchargé, prières, douas et quiz restent disponibles.')}</ul>`,
  `<h2>Le créateur</h2>${creator()}`];
 el.innerHTML=`<div class="ob-top"><button data-a="obdone">Passer</button></div><div class="ob-page in">${pages[i]}</div><div class="ob-foot"><div class="dots">${pages.map((_,n)=>`<i ${n===i?'class="on"':''}></i>`).join('')}</div>${i<3?`<button class="cta" data-a="obnext" data-v="${i+1}">Continuer</button>`:`<button class="cta" data-a="obdone">Commencer</button>`}</div>`;
}
function endIntro(){$('#intro')?.remove();store.set('siraj-intro',1)}
applyTheme();draw();
$('#view').addEventListener('scroll',edges,{passive:true});
splash(()=>{if(!store.get('siraj-intro'))onboard(0)});


/* ---------- Toucher et relâcher ---------- */
const still=matchMedia('(prefers-reduced-motion:reduce)');
const buzz=(n=8)=>{try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(n)}catch{}};
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest('button');
 if(!el||el.disabled||still.matches)return;
 const to=el.matches('.round,.ic-btn,.send,.play,#down')?1.16:el.matches('.opt,.row,.nav,.cta')?.97:.91;
 const at=performance.now(),gone=new AbortController();
 el.classList.add('pressed');
 const press=el.animate([{scale:to}],{duration:110,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
 const release=()=>{
  gone.abort();
  setTimeout(()=>{
   el.classList.remove('pressed');
   const from=getComputedStyle(el).scale;press.cancel();
   el.animate([{scale:from==='none'?to:from},{scale:to>1?.93:1.04,offset:.45},{scale:to>1?1.025:.99,offset:.75},{scale:1}],{duration:430,easing:'ease-out'});
  },Math.max(0,100-(performance.now()-at)));
 };
 for(const type of ['pointerup','pointercancel'])addEventListener(type,release,{signal:gone.signal});
},{passive:true});

/* ---------- Gestes du doigt : feuilles, menu, onglets ---------- */
function gesture(target,{start,move,end}){
 let g=null;
 target.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){g=null;return}
  const t=e.touches[0],data=start(e);
  g=data&&{data,x:t.clientX,y:t.clientY,on:false,px:t.clientX,py:t.clientY,pt:e.timeStamp,vx:0,vy:0};
 },{passive:true});
 target.addEventListener('touchmove',e=>{
  if(!g)return;
  const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y,dt=Math.max(1,e.timeStamp-g.pt);
  g.vx=(t.clientX-g.px)/dt;g.vy=(t.clientY-g.py)/dt;g.px=t.clientX;g.py=t.clientY;g.pt=e.timeStamp;
  if(!g.on){
   if(Math.hypot(dx,dy)<8)return;
   const ok=move(g.data,dx,dy,true);
   if(!ok){g=null;return}
   g.on=true;
  }
  if(e.cancelable)e.preventDefault();
  move(g.data,dx,dy,false);
 },{passive:false});
 const stop=e=>{
  if(g?.on){const fast=e.timeStamp-g.pt<80;end(g.data,g.px-g.x,g.py-g.y,fast?g.vx:0,fast?g.vy:0)}
  g=null;
 };
 target.addEventListener('touchend',stop);target.addEventListener('touchcancel',stop);
}
/* Feuille : tirer vers le haut pour agrandir, vers le bas pour réduire puis fermer. */
gesture(dialog,{
 start:e=>{
  if(!matchMedia('(max-width:599px)').matches||e.target.closest('input,select,textarea'))return null;
  const h=dialog.offsetHeight,min=+dialog.dataset.min||h,max=+dialog.dataset.max||h;
  return {h,min:Math.min(min,h),max,body:e.target.closest('.body'),now:h,y:0};
 },
 move:(d,dx,dy,first)=>{
  if(first){
   if(Math.abs(dx)>Math.abs(dy))return false;
   if(d.body){
    const top=d.body.scrollTop<=0;
    if(!(dy>0&&top)&&!(dy<0&&d.h<d.max-4))return false;
   }
   dialog.classList.add('dragging');return true;
  }
  let h=d.h-dy;
  if(h>d.max)h=d.max+(h-d.max)*.18;
  d.y=Math.max(0,d.min-h);d.now=Math.max(h,d.min);
  dialog.style.height=d.now+'px';dialog.style.translate='0 '+d.y+'px';
  dialog.style.setProperty('--veil',String(Math.max(0,1-d.y/d.min)));
 },
 end:(d,dx,dy,vx,vy)=>{
  dialog.classList.remove('dragging');
  if(d.y>d.min*.28||(d.y>12&&vy>.5)){buzz();closeSheet(true);return}
  const full=vy<-.4||(vy<=.4&&d.now>(d.min+d.max)/2);
  const target=full?d.max:d.min;
  if(Math.abs(target-d.h)>20)buzz();
  dialog.style.height=target+'px';dialog.style.translate='0 0';dialog.style.removeProperty('--veil');
 }
});
/* Menu : glisser vers la droite pour l'ouvrir, vers la gauche pour le fermer. */
const side=$('#side'),scrim=$('#scrim');
const sideMoves={
 start:e=>{
  if(matchMedia('(min-width:900px)').matches||dialog.open||e.target.closest('.chips,.filters,.themes,input,textarea,select,.full,.recbar,#tabs'))return null;
  return {open:document.body.classList.contains('side-open'),w:side.offsetWidth,x:0};
 },
 move:(d,dx,dy,first)=>{
  if(first){
   if(Math.abs(dx)<Math.abs(dy)*1.4||(d.open?dx>0:dx<0))return false;
   side.classList.add('dragging');scrim.classList.add('dragging');side.style.visibility='visible';return true;
  }
  d.x=Math.min(0,Math.max(-d.w,(d.open?0:-d.w)+dx));
  side.style.transform=`translateX(${d.x}px)`;scrim.style.opacity=1+d.x/d.w;
 },
 end:(d,dx,dy,vx)=>{
  const open=vx>.35||(vx>-.35&&d.x>-d.w/2);
  side.classList.remove('dragging');scrim.classList.remove('dragging');
  side.style.transform=side.style.visibility=scrim.style.opacity='';
  if(open!==d.open)buzz();
  drawer(open);
 }
};
gesture($('#main'),sideMoves);gesture(side,sideMoves);gesture(scrim,sideMoves);
/* Onglets : faire glisser la pastille. */
gesture($('#tabs'),{
 start:()=>{const nav=$('#tabs');return {nav,w:(nav.offsetWidth-16)/4,at:Math.max(0,TABS.findIndex(t=>t[0]===tabOf(S.page))),i:0}},
 move:(d,dx,dy,first)=>{
  if(first){if(Math.abs(dx)<Math.abs(dy))return false;d.nav.classList.add('dragging');return true}
  d.i=Math.min(3,Math.max(0,d.at+dx/d.w));d.nav.style.setProperty('--tab',d.i);
 },
 end:d=>{d.nav.classList.remove('dragging');const id=TABS[Math.round(d.i)][0];buzz();if(id!==S.page)go(id);else tabs()}
});
