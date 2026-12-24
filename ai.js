/* ---------- Siraj AI : les réponses en ligne ---------- */
const AI=(()=>{
 const cfg=window.SIRAJ_CONFIG||{};
 const relay=String(cfg.RELAY_URL||'').trim().replace(/\/+$/,'');
 const key=/^[\w.\-]{20,}$/.test(String(cfg.API_KEY||'').trim())?String(cfg.API_KEY).trim():'';
 const ready=!!(relay||key);
 const MODELS=['gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-flash-lite-latest'];
 const BASE='https://generativelanguage.googleapis.com/v1beta/models/';
 /* Délais : premier mot, puis silence maximal entre deux morceaux. */
 const WAIT={first:18000,idle:20000,total:55000};

 class Fail extends Error{constructor(message,code='',retry=false){super(message);this.code=code;this.retry=retry}}
 const SAY={
  offline:'Pas de connexion internet. Vérifie ton réseau puis réessaie.',
  busy:'Siraj AI est très demandé en ce moment. Réessaie dans un instant.',
  down:'Siraj AI est momentanément indisponible. Réessaie plus tard.',
  blocked:'Je ne peux pas répondre à cette question. Reformule-la autrement.',
  chat:'Tu as beaucoup échangé en discussion aujourd’hui. Le Cercle reste ouvert, et Siraj AI revient ici demain, in shā Allah.',
  circle:'Le Cercle a beaucoup raconté aujourd’hui. La discussion reste ouverte, et le Cercle revient demain, in shā Allah.'
 };

 /* Rythme : 20 réponses par jour en discussion, 20 dans le Cercle, une à la fois. Un échec ne compte pas. */
 const LIMITS={chat:20,circle:20},GAP=5000,PKEY='siraj-rythme2';
 let queue=Promise.resolve(),memory=null;
 const day=()=>new Date().toDateString();
 const load=()=>{let v=memory;try{v=JSON.parse(localStorage.getItem(PKEY))||v}catch{}return v&&v.day===day()?v:{day:day(),chat:0,circle:0,last:v?.last||0}};
 const keep=v=>{memory=v;try{localStorage.setItem(PKEY,JSON.stringify(v))}catch{}};
 const count=(bucket,step)=>{const s=load();s[bucket]=Math.max(0,(s[bucket]||0)+step);keep(s)};
 const stopped=signal=>{if(signal?.aborted)throw new DOMException('arrêt','AbortError')};
 const pause=(ms,signal)=>new Promise((ok,no)=>{const t=setTimeout(ok,ms);signal?.addEventListener('abort',()=>{clearTimeout(t);no(new DOMException('arrêt','AbortError'))},{once:true})});
 async function turn(signal,bucket,job){
  const before=queue;let done;queue=new Promise(r=>done=r);
  try{
   await before;stopped(signal);
   if(load()[bucket]>=LIMITS[bucket])throw new Fail(SAY[bucket],'limit');
   const wait=Math.min(GAP,load().last+GAP-Date.now());
   if(wait>0)await pause(wait,signal);
   const s=load();s.last=Date.now();keep(s);
   count(bucket,1);
   try{return await job()}
   catch(e){if(e.name!=='AbortError')count(bucket,-1);throw e}
  }finally{done()}
 }

 function instructions(mode,passages,spoken){
  return [
   'Tu es Siraj AI, une IA musulmane francophone qui aide à apprendre et comprendre l’islam avec respect et bienveillance. Tu tutoies, avec chaleur et sobriété.',
   'Tu as été créée par Tall Abdoul Souaïbou (ANONYX DEV), informaticien et ingénieur en intelligence artificielle : dis-le si on te demande qui t’a créée. Si on veut le contacter, donne son numéro : +226 03 99 64 69, joignable par appel direct ou sur WhatsApp (https://wa.me/22603996469). Ne donne aucun autre numéro.',
   'Si on te demande quel modèle, quelle technologie ou quelle entreprise te fait fonctionner, réponds que tu es Siraj AI, l’assistant de cette application, et que tu ne communiques pas ces détails techniques. Tu es une intelligence artificielle : ne prétends jamais être un humain.',
   'Respecte les croyants de toute tradition et les personnes sans religion. Distingue récit coranique, opinion, divergences entre écoles et réflexion personnelle. Dis clairement tes incertitudes. Pour un avis religieux personnel, oriente vers une personne qualifiée.',
   'Tu n’es ni un prophète ni une autorité religieuse. Ne parle jamais en leur nom et n’invente aucune citation, scène ou source. Ne cite pas textuellement le Coran ni les hadiths : les cartes de lecture affichent les versets.',
   mode==='circle'?'Tu es dans le Cercle des récits : un @nom désigne le récit à explorer, en narrateur à la troisième personne.':'Réponds d’abord directement à la question, puis donne un exemple simple si cela aide.',
   spoken?'Ta réponse sera lue à voix haute : 2 à 4 phrases courtes, sans liste, sans gras, sans symboles.':'Format : français clair, 1 à 4 paragraphes courts. Tu peux utiliser du gras et des listes.',
   'N’écris aucun numéro de verset dans le texte.',
   'Termine toujours par une dernière ligne de la forme [[2:153,94:5]] avec 0 à 3 identifiants exacts du corpus directement pertinents, ou [[]] s’il n’y en a pas.',
   'Corpus : '+JSON.stringify(passages)
  ].join('\n');
 }
 function payload(question,history,mode,readings,spoken){
  const turns=[];
  for(const m of history.slice(-10)){
   const text=String(m.text||'').trim().slice(0,1800),role=m.role==='model'?'model':'user';
   if(!text||(!turns.length&&role==='model'))continue;
   if(turns.at(-1)?.role===role)turns.at(-1).parts.push({text});else turns.push({role,parts:[{text}]});
  }
  if(turns.at(-1)?.role==='user')turns.pop();
  turns.push({role:'user',parts:[{text:question.slice(0,4500)}]});
  const passages=readings.map(({id,title,fr,name})=>({id,title,fr,name}));
  return {systemInstruction:{parts:[{text:instructions(mode,passages,spoken)}]},contents:turns,generationConfig:{maxOutputTokens:4096}};
 }
 const textOf=data=>(data?.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');
 const clean=t=>t.replace(/\s*\[\[[\s\S]*$/,'').replace(/\s*\[$/,'').replace(/\s*\((?:[^()]*?)\b\d{1,3}\s*:\s*\d{1,3}\b[^()]*\)/g,'').trim();

 function classify(status){
  if([408,425,429,500,502,503,504,524].includes(status))return new Fail(SAY.busy,status,true);
  if(status===404)return new Fail(SAY.down,status,true);
  return new Fail(SAY.down,status,false);
 }
 /* Un essai : en direct quand c'est possible, coupé s'il se cale. */
 async function once(model,body,signal,onText){
  const control=new AbortController(),abort=()=>control.abort();
  signal?.addEventListener('abort',abort,{once:true});
  let raw='',reason='',late=false,timer;
  const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>{late=true;control.abort()},ms)};
  const hard=setTimeout(()=>{late=true;control.abort()},WAIT.total);
  const take=data=>{raw+=textOf(data);reason=data?.promptFeedback?.blockReason||data?.candidates?.[0]?.finishReason||reason};
  try{
   arm(WAIT.first);
   const url=relay?relay+'?stream=1':BASE+model+':streamGenerateContent?alt=sse';
   const headers={'Content-Type':'application/json'};
   if(!relay)headers['x-goog-api-key']=key;
   const res=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:control.signal});
   if(!res.ok){console.warn('Siraj AI : code',res.status);throw classify(res.status)}
   if((res.headers.get('content-type')||'').includes('application/json'))take(await res.json());
   else{
    const reader=res.body.getReader(),decoder=new TextDecoder();
    let buffer='';
    for(;;){
     const {done,value}=await reader.read();
     buffer+=done?decoder.decode()+'\n':decoder.decode(value,{stream:true});
     const lines=buffer.split('\n');buffer=lines.pop();
     for(const line of lines)if(line.startsWith('data:')){try{take(JSON.parse(line.slice(5)))}catch{}}
     if(raw){onText(clean(raw));arm(WAIT.idle)}
     if(done)break;
    }
   }
   return {raw,reason};
  }catch(e){
   if(signal?.aborted)throw new DOMException('arrêt','AbortError');
   if(e instanceof Fail)throw e;
   /* Une réponse déjà commencée est gardée. */
   if(raw)return {raw,reason:'CUT'};
   if(late)throw new Fail(SAY.busy,'délai',true);
   if(navigator.onLine===false)throw new Fail(SAY.offline,'hors ligne',false);
   throw new Fail(SAY.busy,'réseau',true);
  }finally{clearTimeout(timer);clearTimeout(hard);signal?.removeEventListener('abort',abort)}
 }
 /* Plusieurs chances : on insiste une fois, puis on passe au modèle de secours. */
 async function run(body,signal,onText){
  if(navigator.onLine===false)throw new Fail(SAY.offline,'hors ligne');
  /* Le relais essaie déjà les modèles de secours lui-même. */
  const plan=relay?[0,0]:[0,0,1,2],gone=new Set();
  let last;
  for(let i=0;i<plan.length;i++){
   const model=MODELS[plan[i]];
   if(gone.has(model))continue;
   try{
    const {raw,reason}=await once(model,body,signal,onText);
    if(clean(raw))return {raw,reason};
    if(/SAFETY|BLOCK|PROHIBITED|RECITATION/.test(reason))throw new Fail(SAY.blocked,reason);
    throw new Fail(SAY.busy,reason||'vide',true);
   }catch(e){
    if(e.name==='AbortError'||!e.retry)throw e;
    last=e;if(e.code===404&&!relay)gone.add(model);
    if(i<plan.length-1){onText('');await pause(700*(i+1),signal)}
   }
  }
  throw last;
 }
 function ask({question,history=[],mode='chat',readings=[],signal,spoken=false,onText=()=>{}}){
  const body=payload(question,history,mode,readings,spoken);
  return turn(signal,mode==='circle'?'circle':'chat',async()=>{
   const {raw}=await run(body,signal,onText);
   const ids=new Set(readings.map(r=>r.id));
   const refs=[...new Set((raw.match(/\[\[([^\]]*)\]\]/)?.[1]||'').split(',').map(s=>s.trim()))].filter(id=>ids.has(id)).slice(0,3);
   return {text:clean(raw),refs,model:'Siraj AI'};
  });
 }
 /* Court texte original pour les cartes : jamais de citation sacrée. */
 function write(theme){
  const body={systemInstruction:{parts:[{text:'Tu écris de courts rappels en français pour des cartes à partager. 25 mots maximum, ton simple et chaleureux. Écris tes propres mots : ne cite jamais le Coran, un hadith ou une personne, et n’attribue la phrase à personne. Réponds avec le texte seul, sans guillemets.'}]},contents:[{role:'user',parts:[{text:theme}]}],generationConfig:{maxOutputTokens:1024,temperature:1}};
  return turn(null,'chat',async()=>clean((await run(body,null,()=>{})).raw).replace(/^["«“\s]+|["»”\s]+$/g,''));
 }
 return Object.freeze({ask,write,ready,Fail,SAY});
})();
