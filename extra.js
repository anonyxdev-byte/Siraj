/* ---------- Données : mots des versets ---------- */
const GLOSS={
'1:5':'C’est Toi (que)|nous adorons|et c’est à Toi (que)|nous demandons de l’aide',
'2:37':'Alors reçut|Adam|de|son Seigneur|des paroles|et Il accueillit son repentir|envers lui|certes, Il est|Lui|Celui qui accueille le repentir|le Très Miséricordieux',
'2:127':'Et quand|élevait|Ibrahim|les fondations|de|la Maison (la Kaaba)|ainsi qu’Ismaïl|« Ô notre Seigneur|accepte|de notre part|certes, Tu es|Toi|Celui qui entend tout|l’Omniscient »',
'2:153':'Ô|vous qui|avez cru|cherchez secours|dans la patience|et la prière|certes|Allah (est)|avec|ceux qui patientent',
'2:183':'Ô|vous qui|avez cru|a été prescrit|à vous|le jeûne|comme|il a été prescrit|à|ceux qui|d’entre|ceux d’avant vous|afin que vous|soyez pieux',
'2:256':'Nulle|contrainte|en matière de|religion|certes|s’est distingué|le bon chemin|de|l’égarement|ainsi, quiconque|rejette|les fausses divinités|et croit|en Allah|a vraiment|saisi|l’anse|la plus solide|sans|rupture|pour elle|et Allah|entend tout|sait tout',
'3:134':'Ceux qui|dépensent (pour les autres)|dans|l’aisance|et l’adversité|ceux qui contiennent|leur colère|et qui pardonnent|à|les gens|et Allah|aime|les bienfaisants',
'12:92':'Il dit :|« Aucun|reproche|contre vous|aujourd’hui|que pardonne|Allah|à vous|et Il est|le plus Miséricordieux|des miséricordieux »',
'13:28':'Ceux qui|ont cru|et s’apaisent|leurs cœurs|par le rappel|d’Allah|n’est-ce pas|par le rappel|d’Allah|que s’apaisent|les cœurs ?',
'17:23':'Et a ordonné|ton Seigneur|que|vous n’adoriez|que|Lui|et envers les parents|la bonté|si jamais|atteignent|auprès de toi|la vieillesse|l’un d’eux|ou|tous les deux|alors ne|dis pas|à eux deux|« Fi ! »|et ne|les repousse pas|mais dis|à eux deux|une parole|respectueuse',
'19:30':'Il dit :|« Je suis|le serviteur|d’Allah|Il m’a donné|le Livre|et Il a fait de moi|un prophète »',
'20:25':'Il dit :|« Seigneur|ouvre|pour moi|ma poitrine',
'20:26':'Et facilite|pour moi|ma tâche',
'20:27':'Et dénoue|un nœud|de|ma langue',
'20:28':'afin qu’ils comprennent|mes paroles',
'20:114':'Exalté soit|Allah|le Souverain|le Véritable|et ne|te hâte pas|avec le Coran|de|avant|que|soit achevée|envers toi|sa révélation|et dis :|« Seigneur|augmente-moi|en savoir »',
'21:87':'Et l’homme|au poisson (Younous)|quand|il partit|irrité|et il pensa|que|Nous n’allions pas|le restreindre|sur lui|puis il appela|dans|les ténèbres|« Qu’|il n’y a pas|de divinité|sauf|Toi|gloire à Toi|certes moi|j’étais|parmi|les injustes »',
'21:107':'Et ne… pas|Nous t’avons envoyé|sinon comme|une miséricorde|pour les mondes',
'25:63':'Et les serviteurs|du Tout Miséricordieux|sont ceux qui|marchent|sur|la terre|avec humilité|et quand|s’adressent à eux|les ignorants|ils disent :|« Paix ! »',
'39:53':'Dis :|« Ô Mes serviteurs|qui|avez commis des excès|contre|vous-mêmes|ne|désespérez pas|de|la miséricorde|d’Allah|certes|Allah|pardonne|les péchés|tous|certes, Il est|Lui|le Pardonneur|le Très Miséricordieux »',
'49:13':'Ô|les hommes|certes Nous|vous avons créés|d’|un homme|et d’une femme|et Nous avons fait de vous|des peuples|et des tribus|pour que vous vous connaissiez|certes|le plus noble d’entre vous|auprès d’|Allah|est le plus pieux d’entre vous|certes|Allah|sait tout|et connaît tout',
'71:5':'Il dit :|« Seigneur|certes, j’ai|appelé|mon peuple|nuit|et jour »',
'94:5':'Car certes|avec|la difficulté|vient une facilité',
'94:6':'Certes|avec|la difficulté|vient une facilité',
'112:1':'Dis :|« Il est|Allah|Unique »'
};
const isWord=w=>w.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640]/g,'').trim()!=='';
function arabicWords(id,ar){
 const gloss=GLOSS[id]?.split('|');if(!gloss)return ar;
 let i=0;
 return ar.split(' ').map(w=>isWord(w)?`<span class="w" role="button" tabindex="0" data-a="word" data-v="${id}:${i++}">${w}</span>`:w).join(' ');
}
function wordSheet(v){
 const [s,a,n]=v.split(':'),id=s+':'+a,r=verse(id);
 const word=r.ar.split(' ').filter(isWord)[+n],meaning=GLOSS[id].split('|')[+n];
 sheet('Ce mot',`<p class="bigword" lang="ar" dir="rtl">${word}</p><p class="meaning">${esc(meaning)}</p><p class="note center">${esc(refText(r))}</p>${online()?`<button class="cta" data-a="explain" data-v="${v}">Demander à Siraj AI de l’expliquer</button>`:''}<p class="note center">Sens dans ce verset. Ce n’est pas une traduction mot à mot complète.</p>`,'word');
}

/* ---------- Données : douas ---------- */
const DUAS=[
 ['manger','quotidien','Avant de manger','بِسْمِ اللَّهِ','Bismi-llāh','Au nom d’Allah.','Al-Bukhārī et Muslim'],
 ['apres-repas','quotidien','Après le repas','الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ','Al-ḥamdu li-llāhi-lladhī aṭʿamanī hādhā wa razaqanīhi min ghayri ḥawlin minnī wa lā quwwah','Louange à Allah qui m’a nourri de ceci et me l’a accordé sans force ni puissance de ma part.','At-Tirmidhī'],
 ['dormir','quotidien','Avant de dormir','بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا','Bismika-llāhumma amūtu wa aḥyā','C’est en Ton nom, ô Allah, que je meurs et que je vis.','Al-Bukhārī'],
 ['reveil','quotidien','Au réveil','الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ','Al-ḥamdu li-llāhi-lladhī aḥyānā baʿda mā amātanā wa ilayhi-n-nushūr','Louange à Allah qui nous a rendu la vie après nous avoir fait mourir. C’est vers Lui qu’est la résurrection.','Al-Bukhārī'],
 ['sortir','quotidien','En sortant de chez soi','بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','Bismi-llāh, tawakkaltu ʿalā-llāh, wa lā ḥawla wa lā quwwata illā bi-llāh','Au nom d’Allah, je place ma confiance en Allah. Il n’y a de force ni de puissance que par Allah.','Abū Dāwūd et At-Tirmidhī'],
 ['souci','quotidien','Contre le souci et la tristesse','اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ','Allāhumma innī aʿūdhu bika mina-l-hammi wa-l-ḥazan, wa-l-ʿajzi wa-l-kasal, wa-l-bukhli wa-l-jubn, wa ḍalaʿi-d-dayn, wa ghalabati-r-rijāl','Ô Allah, je cherche refuge auprès de Toi contre le souci et la tristesse, l’impuissance et la paresse, l’avarice et la lâcheté, le poids des dettes et la domination des hommes.','Al-Bukhārī'],
 ['entrer-mosquee','mosquee','En entrant à la mosquée','اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ','Allāhumma-ftaḥ lī abwāba raḥmatik','Ô Allah, ouvre-moi les portes de Ta miséricorde.','Muslim'],
 ['sortir-mosquee','mosquee','En sortant de la mosquée','اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ','Allāhumma innī asʾaluka min faḍlik','Ô Allah, je Te demande de Ta grâce.','Muslim'],
 ['ablutions','mosquee','Après les ablutions','أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ','Ashhadu an lā ilāha illā-llāhu waḥdahu lā sharīka lah, wa ashhadu anna Muḥammadan ʿabduhu wa rasūluh','J’atteste qu’il n’y a de divinité qu’Allah, seul et sans associé, et que Muhammad est Son serviteur et Son messager.','Muslim'],
 ['savoir','coran','Pour apprendre','رَبِّ زِدْنِي عِلْمًا','Rabbi zidnī ʿilmā','Seigneur, augmente mon savoir.','Coran 20:114'],
 ['examen','coran','Avant de parler ou d’un examen','رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي','Rabbi-shraḥ lī ṣadrī wa yassir lī amrī','Seigneur, ouvre-moi la poitrine et facilite-moi ma tâche.','Coran 20:25-26'],
 ['parents','coran','Pour ses parents','رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا','Rabbi-rḥamhumā kamā rabbayānī ṣaghīrā','Seigneur, fais-leur miséricorde comme ils m’ont élevé quand j’étais petit.','Coran 17:24'],
 ['deux-mondes','coran','Le bien ici-bas et dans l’au-delà','رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ','Rabbanā ātinā fi-d-dunyā ḥasanatan wa fi-l-ākhirati ḥasanatan wa qinā ʿadhāba-n-nār','Notre Seigneur, accorde-nous le bien ici-bas et le bien dans l’au-delà, et préserve-nous du châtiment du Feu.','Coran 2:201'],
 ['voyage','coran','En voyage','سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ','Subḥāna-lladhī sakhkhara lanā hādhā wa mā kunnā lahu muqrinīn, wa innā ilā rabbinā la-munqalibūn','Gloire à Celui qui a mis ceci à notre service, alors que nous n’en étions pas capables. C’est vers notre Seigneur que nous retournerons.','Coran 43:13-14'],
 ['maries','occasion','Pour les mariés','بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ','Bāraka-llāhu laka wa bāraka ʿalayka wa jamaʿa baynakumā fī khayr','Qu’Allah te bénisse, répande Sa bénédiction sur toi et vous unisse dans le bien.','Abū Dāwūd et At-Tirmidhī']
].map(([id,cat,title,ar,tr,fr,src])=>({id,cat,title,ar,tr,fr,src}));
const dua=id=>DUAS.find(d=>d.id===id)||DUAS[0];
let duaCat='all';
function duaList(){
 return DUAS.filter(d=>duaCat==='all'||d.cat===duaCat).map(d=>`<article class="verse dua"><header><b>${d.title}</b></header><div class="ar" lang="ar" dir="rtl">${d.ar}</div><p class="tr">${d.tr}</p><p class="fr">${d.fr}</p><footer><small>${d.src}</small>${b('duacopy','copy','Copier','ic-btn',d.id,17)}${b('duacard','card','En faire une carte','ic-btn',d.id,18)}</footer></article>`).join('');
}

/* ---------- Prières et qibla ---------- */
const CITIES=[['Ouagadougou',12.3714,-1.5197],['Bobo-Dioulasso',11.1771,-4.2979],['Koudougou',12.2526,-2.3627],['Ouahigouya',13.5828,-2.4216],['Banfora',10.6333,-4.7667],['Kaya',13.0917,-1.0844],['Fada N’Gourma',12.0616,0.3579],['Dédougou',12.4634,-3.4607],['Tenkodogo',11.78,-0.3697],['Dori',14.0354,-0.0345]];
const METHODS={mwl:['Ligue islamique mondiale',18,17],egypt:['Autorité égyptienne',19.5,17.5],makkah:['Umm al-Qura (La Mecque)',18.5,0],isna:['Amérique du Nord',15,15]};
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const PR=Object.assign({city:'Ouagadougou',pos:null,method:'mwl'},lsGet('siraj-priere',{}));
const place=()=>{if(PR.city==='pos'&&PR.pos)return {name:'Ma position',lat:PR.pos[0],lng:PR.pos[1],tz:-new Date().getTimezoneOffset()/60};const c=CITIES.find(c=>c[0]===PR.city)||CITIES[0];return {name:c[0],lat:c[1],lng:c[2],tz:0}};
function prayerTimes(date,{lat,lng,tz},method){
 const rad=Math.PI/180,sin=x=>Math.sin(x*rad),cos=x=>Math.cos(x*rad),norm360=x=>(x%360+360)%360;
 const d=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),12)/864e5+2440587.5-lng/360-2451545;
 const g=norm360(357.529+.98560028*d),q=norm360(280.459+.98564736*d),L=norm360(q+1.915*sin(g)+.020*sin(2*g)),e=23.439-.00000036*d;
 const ra=norm360(Math.atan2(cos(e)*sin(L),cos(L))/rad)/15,decl=Math.asin(sin(e)*sin(L))/rad;
 let eq=q/15-ra;eq=((eq+12)%24+24)%24-12;
 const noon=12+tz-lng/15-eq;
 const span=alt=>Math.acos(Math.max(-1,Math.min(1,(sin(alt)-sin(decl)*sin(lat))/(cos(decl)*cos(lat)))))/rad/15;
 const [,fajr,isha]=METHODS[method]||METHODS.mwl;
 const asrAlt=Math.atan(1/(1+Math.tan(Math.abs(lat-decl)*rad)))/rad;
 const maghrib=noon+span(-.833);
 return [['Fajr',noon-span(-fajr)],['Chourouk',noon-span(-.833)],['Dhuhr',noon+1/60],['Asr',noon+span(asrAlt)],['Maghrib',maghrib+1/60],['Isha',isha?noon+span(-isha):maghrib+1.5]].map(([name,h])=>{const m=Math.round(h*60);return {name,min:m,label:String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}});
}
function nextPrayer(){
 const p=place(),now=new Date(),local=new Date(now.getTime()+(p.tz*60+now.getTimezoneOffset())*6e4),min=local.getHours()*60+local.getMinutes();
 const today=prayerTimes(local,p,PR.method).filter(x=>x.name!=='Chourouk');
 let next=today.find(x=>x.min>min),left,tomorrow=null;
 if(next)left=next.min-min;
 else{const t=new Date(local);t.setDate(t.getDate()+1);tomorrow=t;next=prayerTimes(t,p,PR.method)[0];left=1440-min+next.min}
 return {...next,left,date:local,tomorrow};
}
const inText=m=>m>=60?Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'):m+' min';
function qibla(lat,lng){
 const r=Math.PI/180,dl=(39.8262-lng)*r;
 return (Math.atan2(Math.sin(dl),Math.cos(lat*r)*Math.tan(21.4225*r)-Math.sin(lat*r)*Math.cos(dl))/r+360)%360;
}
const hijri=date=>{try{return new Intl.DateTimeFormat('fr-FR-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(date)}catch{return ''}};
let heading=null;
function compass(){
 const el=$('#dial');if(!el)return;
 const p=place(),q=qibla(p.lat,p.lng),h=heading??0;
 el.style.setProperty('--rose',-h+'deg');el.style.setProperty('--qibla',(q-h)+'deg');
 const off=((q-h+540)%360)-180;
 el.classList.toggle('aligned',heading!=null&&Math.abs(off)<6);
 $('#qtext').textContent=heading==null?`La qibla est à ${Math.round(q)}° depuis le nord.`:Math.abs(off)<6?'Tu fais face à la qibla.':`Tourne vers la ${off>0?'droite':'gauche'} (${Math.round(Math.abs(off))}°).`;
}
let compassOn=false;
async function startCompass(){
 /* Certains navigateurs demandent une autorisation ; on écoute de toute façon. */
 try{await window.DeviceOrientationEvent?.requestPermission?.()}catch{}
 if(!compassOn){
  compassOn=true;
  const read=e=>{
   const h=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);
   if(h==null)return;
   heading=(h+(screen.orientation?.angle||0))%360;compass();
  };
  addEventListener('deviceorientationabsolute',read);addEventListener('deviceorientation',read);
 }
 setTimeout(()=>{if(heading==null)toast('Pas de boussole détectée sur cet appareil.')},1500);
}
function locate(){
 if(!navigator.geolocation)return toast('Position indisponible.');
 toast('Recherche de ta position…');
 navigator.geolocation.getCurrentPosition(p=>{PR.pos=[p.coords.latitude,p.coords.longitude];PR.city='pos';lsSet('siraj-priere',PR);draw(true)},()=>toast('Position refusée ou indisponible.'),{timeout:12000});
}
function prayerPage(){
 const p=place(),n=nextPrayer(),list=prayerTimes(n.tomorrow||n.date,p,PR.method);
 return `<div class="col in"><div class="next"><small>${esc(p.name)} · ${esc(hijri(n.date))}</small><h2>${n.name}<span>${n.label}</span></h2><p id="countdown">dans ${inText(n.left)}</p></div>${n.tomorrow?'<h3 class="sect">Horaires de demain</h3>':''}
 <ul class="times">${list.map(x=>`<li class="${x.name===n.name?'on':''}${x.name==='Chourouk'?' sun':''}"><span>${x.name==='Chourouk'?'Lever du soleil':x.name}</span><b>${x.label}</b></li>`).join('')}</ul>
 <h3 class="sect">Qibla</h3><div id="dial"><div class="rose">${['N','E','S','O'].map((c,i)=>`<i style="--a:${i*90}deg">${c}</i>`).join('')}</div><div class="needle"><em>${ico('mosque',24)}</em></div><div class="hub"></div></div><p class="center" id="qtext" role="status"></p>
 <button class="cta" data-a="compass">Activer la boussole</button>
 <h3 class="sect">Réglages</h3><select class="field" id="city" aria-label="Ville">${CITIES.map(c=>`<option ${PR.city===c[0]?'selected':''}>${c[0]}</option>`).join('')}${PR.pos?`<option value="pos" ${PR.city==='pos'?'selected':''}>Ma position</option>`:''}</select>
 <select class="field" id="method" aria-label="Méthode de calcul">${Object.entries(METHODS).map(([k,v])=>`<option value="${k}" ${PR.method===k?'selected':''}>${v[0]}</option>`).join('')}</select>
 <button class="chip" data-a="locate">Utiliser ma position</button>
 <p class="note">Horaires calculés sur l’appareil, sans Internet. Ceux de ta mosquée peuvent différer de quelques minutes : suis-la en priorité. La date hégirienne est indicative.</p></div>`;
}
setInterval(()=>{const el=document.getElementById('countdown');if(el){const n=nextPrayer();if(el.parentElement.querySelector('h2').firstChild.textContent!==n.name)draw(true);else el.textContent='dans '+inText(n.left)}},20000);

/* ---------- Quiz ---------- */
const QUIZ=[
 ['Combien y a-t-il de piliers de l’islam ?','5','3|4|6','La shahada, la prière, la zakat, le jeûne et le pèlerinage.'],
 ['Quel est le premier pilier de l’islam ?','La shahada','La prière|Le jeûne|La zakat','L’attestation de foi ouvre les quatre autres.'],
 ['Pendant quel mois les musulmans jeûnent-ils ?','Ramadan','Chaabane|Mouharram|Chawwal','Le Coran mentionne ce mois en 2:185.'],
 ['Vers quoi se tourne-t-on pour prier ?','La Kaaba','Médine|Le mont Sinaï|Le soleil levant','La Kaaba se trouve à La Mecque : c’est la qibla.'],
 ['Combien de prières obligatoires par jour ?','5','3|4|7','Fajr, Dhuhr, Asr, Maghrib et Isha.'],
 ['Quelle est la première sourate du Coran ?','Al-Fātiḥa','Al-Baqara|Al-Ikhlāṣ|An-Nās','Son nom signifie « l’ouverture ».'],
 ['Combien de sourates contient le Coran ?','114','99|120|100','De la Fātiḥa à la sourate An-Nās.'],
 ['Quelle est la plus longue sourate ?','Al-Baqara','Āl ʿImrān|An-Nisāʾ|Yā-Sīn','Elle compte 286 versets.'],
 ['Quelle est la sourate la plus courte ?','Al-Kawthar','Al-Ikhlāṣ|Al-ʿAsr|An-Naṣr','Elle compte trois versets très brefs.'],
 ['Quel prophète a construit l’arche ?','Nouh','Ibrahim|Moussa|Houd','Son récit figure notamment dans la sourate Hūd.'],
 ['Quel prophète a été avalé par un grand poisson ?','Younous','Ayyoub|Youssouf|Salih','Il a invoqué Allah depuis les ténèbres (21:87).'],
 ['Quel prophète est cité en exemple pour sa patience dans la maladie ?','Ayyoub','Younous|Zakariya|Ismaïl','Voir la sourate Ṣād, versets 41 à 44.'],
 ['Qui a interprété le rêve du roi d’Égypte ?','Youssouf','Moussa|Yaqoub|Haroun','C’est raconté dans la sourate Yūsuf.'],
 ['Qui a aidé Ibrahim à élever les fondations de la Kaaba ?','Ismaïl','Ishaq|Loth|Yaqoub','Voir le verset 2:127.'],
 ['Quel ange a transmis la révélation ?','Jibril','Mikaïl|Israfil|Malik','Jibril est nommé en 2:97.'],
 ['Qui est le dernier des prophètes ?','Muhammad ﷺ','Issa|Moussa|Ibrahim','Le Coran le nomme « sceau des prophètes » (33:40).'],
 ['Comment s’appelle la nuit de la révélation du Coran ?','Laylat al-Qadr','Laylat al-Miraj|La nuit d’Arafat|La nuit de l’Aïd','La sourate 97 lui est consacrée.'],
 ['Quelle fête marque la fin du Ramadan ?','Aïd al-Fitr','Aïd al-Adha|Achoura|Le Mawlid','On y donne aussi la zakat al-fitr.'],
 ['Pendant quel mois a lieu le Hajj ?','Dhoul-Hijja','Rajab|Ramadan|Safar','C’est le douzième mois du calendrier hégirien.'],
 ['Dans quelle grotte la révélation a-t-elle commencé ?','Hira','Thawr|Uhud|Al-Kahf','La grotte de Hira se trouve près de La Mecque.'],
 ['Qui est la mère de Issa ?','Maryam','Assia|Hajar|Khadija','La sourate 19 porte son nom.'],
 ['Quelle sourate ne commence pas par la basmala ?','At-Tawba','Al-Anfāl|An-Naml|Al-Mulk','C’est la neuvième sourate.'],
 ['Combien de rakʿas compte la prière du Fajr ?','2','3|4|1','Deux rakʿas obligatoires.'],
 ['Combien de rakʿas compte la prière du Maghrib ?','3','2|4|5','Trois rakʿas obligatoires.']
];
let QZ=null;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function quizStart(){
 QZ={i:0,score:0,pick:null,list:shuffle([...QUIZ]).slice(0,10).map(([q,good,bad,why])=>({q,good,why,opts:shuffle([good,...bad.split('|')])}))};
 draw();
}
function quizPage(){
 const best=lsGet('siraj-quiz',0);
 if(!QZ)return `<div class="col home in"><span class="bigicon">${ico('bulb',34)}</span><h1>Teste tes connaissances</h1><p class="note">10 questions sur la foi, le Coran et les prophètes.${best?' Meilleur score : '+best+'/10.':''}</p><button class="cta" data-a="quizstart">Commencer</button></div>`;
 if(QZ.i>=QZ.list.length){const s=QZ.score;return `<div class="col home in"><div class="score">${s}<small>/10</small></div><h1>${s>=8?'Ma sha Allah, bravo !':s>=5?'Bien joué, continue.':'Chaque essai t’apprend quelque chose.'}</h1><button class="cta" data-a="quizstart">Rejouer</button><button class="link" data-a="go" data-v="explore">Retour</button></div>`}
 const c=QZ.list[QZ.i],done=QZ.pick!=null;
 return `<div class="col quiz${done?'':' in'}"><div class="bar"><i style="width:${(QZ.i+(done?1:0))*10}%"></i></div><small class="note">Question ${QZ.i+1} sur 10</small><h2>${c.q}</h2>${c.opts.map((o,i)=>`<button class="answer ${done&&o===c.good?'good':done&&i===QZ.pick?'bad':''}" data-a="quizpick" data-v="${i}" ${done?'disabled':''}><span>${o}</span>${done&&o===c.good?ico('check',20):done&&i===QZ.pick?ico('close',20):''}</button>`).join('')}${done?`<div class="why"><p><b>${c.opts[QZ.pick]===c.good?'Exact.':'La bonne réponse : '+c.good+'.'}</b> ${c.why}</p></div><button class="cta" data-a="quiznext">${QZ.i===9?'Voir mon score':'Suivant'}</button>`:''}</div>`;
}
function quizPick(v){
 const c=QZ.list[QZ.i];if(QZ.pick!=null)return;
 QZ.pick=+v;if(c.opts[QZ.pick]===c.good)QZ.score++;
 draw(true);$('#view').scrollTo({top:$('#view').scrollHeight,behavior:'smooth'});
}
function quizNext(){QZ.i++;QZ.pick=null;if(QZ.i===10&&QZ.score>lsGet('siraj-quiz',0))lsSet('siraj-quiz',QZ.score);draw()}

/* ---------- Explorer ---------- */
function explorePage(){
 const n=nextPrayer();
 const tile=(page,icon,title,sub)=>`<button class="tile" data-a="go" data-v="${page}"><i>${ico(icon,23)}</i><b>${title}</b><small>${sub}</small></button>`;
 return `<div class="col in"><h2 class="page">Explorer</h2><button class="banner" data-a="go" data-v="prayer"><i>${ico('mosque',26)}</i><span><small>Prochaine prière · ${esc(place().name)}</small><b>${n.name} à ${n.label}</b><small>dans ${inText(n.left)}</small></span>${ico('next',18)}</button>
 <div class="tiles">${tile('prayer','compass','Prières et qibla','Horaires et boussole')}${tile('duas','hands','Douas','Arabe et phonétique')}${tile('quiz','bulb','Quiz','Apprendre en jouant')}${tile('circle','group','Cercle','Récits de prophètes')}${tile('read','book','Lectures','Versets expliqués')}${tile('saved','save','Favoris','Tes versets gardés')}</div></div>`;
}
const PAGES={explore:explorePage,prayer:prayerPage,quiz:quizPage,
 duas:()=>`<div class="col in"><h2 class="page">Douas</h2><div class="filters">${[['all','Tout'],['quotidien','Quotidien'],['mosquee','Mosquée'],['coran','Du Coran'],['occasion','Occasions']].map(([k,l])=>`<button class="chip" data-a="duacat" data-v="${k}" aria-pressed="${duaCat===k}">${l}</button>`).join('')}</div>${duaList()}<p class="note">Fais vérifier une formule par une personne qualifiée en cas de doute. La phonétique aide à lire, elle ne remplace pas l’arabe.</p></div>`,
 studio:()=>studioPage()};
const AFTER={prayer:compass,studio:()=>renderCard()};

/* ---------- Studio de cartes ---------- */
const TYPES=[['verse','Verset'],['dua','Doua'],['quote','Citation'],['wish','Vœux'],['shahada','Shahada']];
const THEMES={
 nuit:{name:'Nuit',bg:['#0e1433','#24326b'],ink:'#f7f1e3',gold:'#e7c27d',motif:'sky'},
 emeraude:{name:'Émeraude',bg:['#05342a','#0f5e48'],ink:'#f6f3e7',gold:'#e3c382',motif:'stars'},
 ivoire:{name:'Ivoire',bg:['#fdfaf2','#f4ecd8'],ink:'#231e14',gold:'#a67c24',motif:'stars'},
 sable:{name:'Sable',bg:['#f6e6c6','#dfb97f'],ink:'#3b2710',gold:'#8a541b',motif:'dunes'},
 prune:{name:'Prune',bg:['#24103a','#632f68'],ink:'#fbf1f5',gold:'#f0c98e',motif:'lanterns'}
};
const RATIOS={post:['Portrait',1080,1350],square:['Carré',1080,1080],story:['Statut',1080,1920]};
const WISHES={
 'fitr':['Aïd al-Fitr','عِيدٌ مُبَارَكٌ','Aïd Moubarak','Qu’Allah accepte nos jeûnes et nos prières, et remplisse ta maison de joie.'],
 'adha':['Aïd al-Adha','عِيدُ أَضْحَى مُبَارَكٌ','Aïd al-Adha Moubarak','Qu’Allah accepte nos œuvres et réunisse nos familles dans la paix.'],
 'ramadan':['Ramadan','رَمَضَانُ مُبَارَكٌ','Ramadan Moubarak','Que ce mois t’apporte la paix du cœur, la santé et la proximité d’Allah.'],
 'jumua':['Vendredi','جُمُعَةٌ مُبَارَكَةٌ','Joumou’a Moubarak','Qu’Allah éclaire ta journée et exauce tes invocations.'],
 'mariage':['Mariage','بَارَكَ اللَّهُ لَكُمَا','Félicitations aux mariés','Qu’Allah vous bénisse et vous unisse dans le bien.'],
 'naissance':['Naissance','مَا شَاءَ اللَّهُ','Bienvenue au monde','Qu’Allah protège cet enfant et comble sa famille de bonheur.']
};
const RAPPELS=['La patience, ce n’est pas attendre sans rien faire : c’est avancer sans perdre confiance.','Remercie pour ce que tu as avant de demander ce qui te manque.','Un mot doux à tes parents vaut mieux que mille promesses.','Apprends un peu chaque jour : la constance bâtit ce que la hâte abandonne.','Pardonner, c’est aussi libérer son propre cœur.','Ta prière n’a pas besoin de grands mots, elle a besoin de ta présence.','Une difficulté peut devenir une porte quand on garde le cœur ouvert.','Fais le bien discrètement : Allah voit ce que personne ne remarque.'];
const ST=Object.assign({type:'verse',theme:'emeraude',ratio:'post',verse:'94:5',dua:'savoir',wish:'fitr',text:RAPPELS[0],sign:'Rappel · Siraj AI',to:'',from:'',msg:'',name:'',date:'',city:'',w1:'',w2:''},lsGet('siraj-studio',{}));
const saveStudio=()=>lsSet('siraj-studio',ST);
const clip=(t,n)=>{if(t.length<=n)return t;const cut=t.slice(0,n),dot=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('! '),cut.lastIndexOf('? '));return dot>n*.45?cut.slice(0,dot+1):cut.slice(0,cut.lastIndexOf(' '))+'…'};
function studioPage(){
 const field=(k,label,max=60,type='text')=>`<input class="field" id="st-${k}" data-k="${k}" type="${type}" maxlength="${max}" value="${esc(ST[k])}" placeholder="${label}" aria-label="${label}">`;
 let fields='';
 if(ST.type==='verse'){const r=verse(ST.verse)||READINGS[0];fields=`<button class="picker" data-a="stverses"><span><b>${r.title}</b><small>${esc(refText(r))}</small></span>${ico('down',17)}</button>`}
 else if(ST.type==='dua'){const d=dua(ST.dua);fields=`<button class="picker" data-a="stduas"><span><b>${d.title}</b><small>${d.src}</small></span>${ico('down',17)}</button>`}
 else if(ST.type==='quote')fields=`<textarea class="field area" id="st-text" data-k="text" maxlength="420" aria-label="Texte de la carte" placeholder="Écris ton message">${esc(ST.text)}</textarea>${field('sign','Signature',40)}<div class="row2"><button class="chip" data-a="stidea">Autre idée</button>${online()?'<button class="chip solid" data-a="stai" id="stai">Écrire avec Siraj AI</button>':''}</div>`;
 else if(ST.type==='wish')fields=`<div class="filters">${Object.entries(WISHES).map(([k,w])=>`<button class="chip" data-a="stwish" data-v="${k}" aria-pressed="${ST.wish===k}">${w[0]}</button>`).join('')}</div>${field('to','Pour qui ?',40)}${field('from','De la part de',40)}<textarea class="field area" id="st-msg" data-k="msg" maxlength="220" aria-label="Message" placeholder="${esc(WISHES[ST.wish][3])}">${esc(ST.msg)}</textarea>`;
 else fields=`${field('name','Nom et prénom',44)}${field('date','Date (ex. 23 décembre 2026)',30)}${field('city','Lieu',40)}${field('w1','Premier témoin (facultatif)',40)}${field('w2','Second témoin (facultatif)',40)}<p class="note">Carte souvenir seulement. Pour une démarche officielle (Hajj, mariage), demande l’attestation à une mosquée.</p>`;
 return `<div class="col studio"><div class="preview"><canvas id="card" role="img" aria-label="Aperçu de la carte"></canvas></div>
 <div class="filters">${TYPES.map(([k,l])=>`<button class="chip" data-a="sttype" data-v="${k}" aria-pressed="${ST.type===k}">${l}</button>`).join('')}</div>
 <div class="themes">${Object.entries(THEMES).map(([k,t])=>`<button data-a="sttheme" data-v="${k}" aria-pressed="${ST.theme===k}" style="--a:${t.bg[0]};--b:${t.bg[1]};--g:${t.gold}"><i></i><span>${t.name}</span></button>`).join('')}</div>
 <div class="seg">${Object.entries(RATIOS).map(([k,r])=>`<button data-a="stratio" data-v="${k}" aria-pressed="${ST.ratio===k}">${r[0]}</button>`).join('')}</div>
 <div class="fields">${fields}</div></div>`;
}
const exportBar=()=>`<div class="export">${navigator.canShare?`<button class="cta" data-a="stshare">${ico('share',19)}Partager</button>`:''}<button class="cta ${navigator.canShare?'ghost':''}" data-a="stsave" data-v="png">${ico('download',19)}PNG</button><button class="cta ghost" data-a="stsave" data-v="jpg">${ico('download',19)}JPG</button></div>`;
function cardBlocks(t){
 const ar=(text,size=66)=>({text,size,font:'NaskhSiraj',rtl:true,lh:1.85,color:t.ink});
 const tx=(text,size=44,o={})=>({text,size,font:'SerifSiraj',lh:1.45,color:t.ink,...o});
 const sm=(text,size=30,o={})=>({text,size,font:'SansSiraj',lh:1.4,color:t.gold,...o});
 if(ST.type==='verse'){const r=verse(ST.verse)||READINGS[0];return [ar(r.ar,70),{rule:true},tx(r.fr,46),sm('Sourate '+r.sura+' · '+r.id)]}
 if(ST.type==='dua'){const d=dua(ST.dua);return [sm(d.title.toUpperCase(),29),ar(d.ar,62),tx(d.tr,32,{italic:true,color:t.gold}),{rule:true},tx(d.fr,42),sm(d.src,26)]}
 if(ST.type==='quote')return [tx('“',150,{color:t.gold,lh:.7}),tx(ST.text.trim()||'Écris ton message',62),{rule:true},sm(ST.sign.trim(),32)];
 if(ST.type==='wish'){const w=WISHES[ST.wish];return [ar(w[1],96),tx(w[2],76,{lh:1.2}),ST.to.trim()&&sm('Pour '+ST.to.trim(),40),{rule:true},tx(ST.msg.trim()||w[3],42),ST.from.trim()&&sm('De la part de '+ST.from.trim(),32)]}
 const when=[ST.date.trim()&&'le '+ST.date.trim(),ST.city.trim()&&'à '+ST.city.trim()].filter(Boolean).join(' '),wit=[ST.w1,ST.w2].map(s=>s.trim()).filter(Boolean).join(' · ');
 return [sm('MA SHAHADA',34),ar('أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',58),tx('J’atteste qu’il n’y a de divinité qu’Allah et que Muhammad est Son Messager.',36),{rule:true},tx(ST.name.trim()||'Nom et prénom',68,{color:t.gold,lh:1.25}),when&&tx(when,34),wit&&sm('Témoins : '+wit,28,{color:t.ink}),sm('Carte souvenir : ne remplace pas l’attestation d’une mosquée.',22,{color:t.ink,alpha:.6})];
}
const fontOf=(k,s)=>`${k.italic?'italic ':''}400 ${Math.round(k.size*s)}px ${k.font}, serif`;
function wrap(c,text,width){
 const out=[];
 for(const part of String(text).split('\n')){
  let line='';
  for(let word of part.split(/\s+/)){
   const next=line?line+' '+word:word;
   if(c.measureText(next).width<=width){line=next;continue}
   if(line)out.push(line);
   while(c.measureText(word).width>width&&word.length>1){let n=word.length-1;while(n>1&&c.measureText(word.slice(0,n)).width>width)n--;out.push(word.slice(0,n));word=word.slice(n)}
   line=word;
  }
  out.push(line);
 }
 return out;
}
function star(c,x,y,r,inner=.54){c.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*inner:r;c[i?'lineTo':'moveTo'](x+q*Math.cos(a),y+q*Math.sin(a))}c.closePath()}
function background(c,t,W,H){
 const g=c.createLinearGradient(0,0,W*.35,H);g.addColorStop(0,t.bg[0]);g.addColorStop(1,t.bg[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 c.save();c.strokeStyle=c.fillStyle=t.gold;
 if(t.motif==='stars'){c.globalAlpha=.09;c.lineWidth=2;for(let y=0,row=0;y<H+90;y+=135,row++)for(let x=row%2?67:0;x<W+90;x+=135){star(c,x,y,46);c.stroke()}}
 else if(t.motif==='sky'){for(let i=0;i<90;i++){const x=(i*397+53)%W,y=(i*i*71+i*233+29)%(H*.62);c.globalAlpha=.18+(i%5)*.11;c.beginPath();c.arc(x,y,1.4+(i%3),0,7);c.fill()}
  c.globalAlpha=.9;const x=W-190,y=190;c.beginPath();c.arc(x,y,62,0,Math.PI*2);c.fill();c.fillStyle=t.bg[0];c.beginPath();c.arc(x+28,y-16,55,0,Math.PI*2);c.fill()}
 else if(t.motif==='dunes'){[[.86,.16],[.91,.24],[.955,.4]].forEach(([k,a],i)=>{c.globalAlpha=a;c.beginPath();c.moveTo(0,H*k);c.bezierCurveTo(W*.3,H*(k-.08+i*.02),W*.55,H*(k+.05),W,H*(k-.04));c.lineTo(W,H);c.lineTo(0,H);c.fill()});c.globalAlpha=.22;c.beginPath();c.arc(W-170,170,88,0,7);c.fill()}
 else{c.lineWidth=3;[[120,190,34],[210,120,24],[W-120,150,30],[W-215,235,22]].forEach(([x,y,r])=>{c.globalAlpha=.5;c.beginPath();c.moveTo(x,0);c.lineTo(x,y-r*1.6);c.stroke();c.beginPath();c.moveTo(x,y-r*1.6);c.quadraticCurveTo(x+r*1.3,y,x,y+r*1.6);c.quadraticCurveTo(x-r*1.3,y,x,y-r*1.6);c.stroke();c.globalAlpha=.25;c.fill()})}
 c.restore();
}
function arch(c,t,W,H){
 c.save();c.strokeStyle=t.gold;
 for(const [m,a,w] of [[46,.85,3],[62,.35,1.5]]){
  const top=m+10,side=W-m,spring=Math.min(H*.2,230)+m*.3;
  c.globalAlpha=a;c.lineWidth=w;c.beginPath();c.moveTo(m,H-m);c.lineTo(m,spring);c.bezierCurveTo(m,spring*.42,W*.36,spring*.42,W/2,top);c.bezierCurveTo(W*.64,spring*.42,side,spring*.42,side,spring);c.lineTo(side,H-m);c.closePath();c.stroke();
 }
 c.restore();
}
function paint(canvas){
 const t=THEMES[ST.theme]||THEMES.emeraude,[,W,H]=RATIOS[ST.ratio]||RATIOS.post;
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const c=canvas.getContext('2d');
 background(c,t,W,H);arch(c,t,W,H);
 const top=Math.min(H*.17,250),bottom=H-150,width=W-220,blocks=cardBlocks(t).filter(k=>k&&(k.rule||k.text));
 let scale=1,layout,total;
 for(;;){
  layout=blocks.map(k=>{
   if(k.rule)return {k,h:58*scale};
   c.font=fontOf(k,scale);c.direction=k.rtl?'rtl':'ltr';
   const lines=wrap(c,k.text,width);return {k,lines,h:lines.length*k.size*scale*k.lh};
  });
  total=layout.reduce((s,x)=>s+x.h,0)+(layout.length-1)*24*scale;
  if(total<=bottom-top||scale<.42)break;
  scale-=.04;
 }
 c.fillStyle=t.gold;star(c,W/2,top-62,28);c.fill();c.fillStyle=t.bg[0];c.beginPath();c.arc(W/2,top-62,8,0,7);c.fill();
 let y=top+Math.max(0,(bottom-top-total)/2);
 c.textAlign='center';c.textBaseline='middle';
 for(const {k,lines,h} of layout){
  if(k.rule){c.fillStyle=t.gold;c.globalAlpha=.7;c.fillRect(W/2-90,y+h/2-1,70,2);c.fillRect(W/2+20,y+h/2-1,70,2);star(c,W/2,y+h/2,9);c.fill();c.globalAlpha=1}
  else{
   c.font=fontOf(k,scale);c.direction=k.rtl?'rtl':'ltr';c.fillStyle=k.color;c.globalAlpha=k.alpha??1;
   lines.forEach((line,i)=>c.fillText(line,W/2,y+(i+.5)*k.size*scale*k.lh));c.globalAlpha=1;
  }
  y+=h+24*scale;
 }
 c.direction='ltr';c.fillStyle=t.gold;c.globalAlpha=.85;c.font='400 34px SerifSiraj, serif';c.fillText('Siraj AI',W/2,H-100);c.globalAlpha=1;
}
let fontsReady;
async function renderCard(){
 fontsReady||=Promise.all([document.fonts.load('400 40px SerifSiraj','Siraj éàç'),document.fonts.load('400 40px SansSiraj','Siraj éàç'),document.fonts.load('400 40px NaskhSiraj','بسم الله')]).catch(()=>{});
 const first=document.getElementById('card');if(first)paint(first);
 await fontsReady;
 const canvas=document.getElementById('card');if(canvas)paint(canvas);
}
let pending=0;
const repaint=()=>{pending||=requestAnimationFrame(()=>{pending=0;renderCard()})};
const studioSet=(k,v)=>{ST[k]=v;saveStudio();draw(true)};
async function cardBlob(kind){
 await renderCard();
 const canvas=$('#card');
 return new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(new Error('blob')),kind==='jpg'?'image/jpeg':'image/png',.94));
}
async function saveCard(kind){
 try{
  const url=URL.createObjectURL(await cardBlob(kind)),a=document.createElement('a');
  a.href=url;a.download=`siraj-carte-${Date.now().toString(36)}.${kind}`;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);toast('Image enregistrée dans tes téléchargements');
 }catch{toast('Export impossible sur ce navigateur.')}
}
async function shareCard(){
 try{
  const file=new File([await cardBlob('png')],'siraj-carte.png',{type:'image/png'});
  if(!navigator.canShare?.({files:[file]}))return saveCard('png');
  await navigator.share({files:[file]});
 }catch(e){if(e.name!=='AbortError')saveCard('png')}
}
async function writeCard(el){
 if(adult()==null){ageGate(()=>{const n=$('#stai');if(n)writeCard(n)});return}
 const label=el.textContent;el.disabled=true;el.textContent='Siraj AI écrit…';
 const theme=ST.text.trim()&&!RAPPELS.includes(ST.text)?'à partir de cette idée : '+ST.text.slice(0,200):'sur '+shuffle(['la patience','la gratitude','l’espoir','les parents','le savoir','le pardon','la générosité','la paix du cœur'])[0];
 try{ST.text=clip(plainText(await AI.write('Écris un rappel bienveillant '+theme+'.')),420);ST.sign='Rappel · Siraj AI';saveStudio();if(S.page==='studio')draw(true)}
 catch(e){el.disabled=false;el.textContent=label;toast(e.message)}
}
function toCard(patch){Object.assign(ST,patch);saveStudio();closeSheet();go('studio')}
const plainText=t=>String(t).replace(/\*\*?|^#{1,6}\s+/gm,'').replace(/^\s*[-•]\s+/gm,'• ').replace(/\n{2,}/g,'\n').trim();

/* ---------- Accueil ---------- */
const IDEAS={coran:'book',prophetes:'group',coeur:'stars'};
function homePage(){
 const now=new Date(),hour=now.getHours(),next=nextPrayer(),r=todayVerse(),name=(lsGet('siraj-prenom','')||'').trim();
 const wish=hour<5?'Que ta nuit soit paisible.':hour<12?'Que ta matinée soit bénie.':hour<18?'Que ton après-midi soit serein.':'Que ta soirée soit paisible.';
 const item=(i,icon,act,v,title)=>`<button class="idea" data-a="${act}" data-v="${esc(v)}" style="--i:${i}"><i>${ico(icon,19)}</i><span>${title}</span></button>`;
 if(S.private)return `<div class="col home in"><span class="bigicon">${ico('ghost',36)}</span><h1>Discussion privée</h1><p class="note">Elle ne sera pas gardée dans ton historique sur cet appareil.</p></div>`;
 return `<div class="col home in">${mark}<h1>As-salāmu ʿalaykum${name?'<br>'+esc(name):''}</h1><p class="wish">${wish}</p>
 <button class="pill" data-a="go" data-v="prayer">${next.name} à ${next.label}<span>·</span><b>dans ${inText(next.left)}</b></button>
 <div class="ideas">${options[S.batch].map((o,i)=>item(i,['book','group','stars'][i],'sample',i,esc(o[1]))).join('')}${item(3,'bulb','verse',r.id,'Verset du jour · '+esc(r.sura))}</div>
 <button class="more" data-a="refresh">${ico('shuffle',15)}Autres idées</button>${canInstall()&&installEvent?`<button class="more install" data-a="install">${ico('download',15)}Installer l’application</button>`:''}</div>`;
}
function foundRows(q){
 const n=norm(q||'');
 const list=S.hist.filter(t=>!n||norm(t.title+' '+t.messages.map(m=>m.text).join(' ')).includes(n));
 return list.map(t=>`<button class="opt" data-a="resume" data-v="${esc(t.id)}">${ico('chat',19)}<span>${esc(t.title)}</span></button>`).join('')||`<p class="empty">${S.hist.length?'Aucun résultat.':'Aucune discussion pour l’instant.'}</p>`;
}

/* ---------- Contact du créateur ---------- */
const PHONE='+226 03 99 64 69';
const contactButtons=()=>`<div class="contact"><a class="chip" href="tel:+22603996469">${ico('phone',18)}Appeler</a><a class="chip solid" href="https://wa.me/22603996469" target="_blank" rel="noopener noreferrer">${ico('wa',18)}WhatsApp</a></div>`;

/* ---------- Icônes ajoutées ---------- */
Object.assign(paths,{
 card:'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3M3.5 17l4.8-4.8 4.2 4.2 2.7-2.7 5.3 5.3M15.5 8.6h.01',
 grid:'M5 3.5h3.5A1.5 1.5 0 0 1 10 5v3.5A1.5 1.5 0 0 1 8.500 10H5a1.500 1.500 0 0 1-1.500-1.500V5A1.500 1.500 0 0 1 5 3.500M15.500 3.500H19A1.500 1.500 0 0 1 20.500 5v3.500A1.500 1.500 0 0 1 19 10h-3.500A1.500 1.500 0 0 1 14 8.500V5a1.500 1.500 0 0 1 1.500-1.500M5 14h3.500a1.500 1.500 0 0 1 1.500 1.500V19a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 19v-3.500A1.500 1.500 0 0 1 5 14M15.500 14H19a1.500 1.500 0 0 1 1.500 1.500V19a1.500 1.500 0 0 1-1.500 1.500h-3.500A1.500 1.500 0 0 1 14 19v-3.500a1.500 1.500 0 0 1 1.500-1.500',
 mosque:'M12 2.5V5M12 5c3.6 1.9 5.5 4 5.5 7h-11c0-3 1.9-5.1 5.5-7M5 12h14v9H5zM10 21v-3a2 2 0 0 1 4 0v3',
 compass:'M21.500 12a9.500 9.500 0 1 1-19 0 9.500 9.500 0 0 1 19 0M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z',
 hands:'M11 14V5.500a1.500 1.500 0 0 0-3 0V12l-1.8-1.8a1.600 1.600 0 0 0-2.300 2.200L8 17.500V21M13 14V5.500a1.500 1.500 0 0 1 3 0V12l1.8-1.8a1.600 1.600 0 0 1 2.300 2.200L16 17.500V21',
 bulb:'M9 17.500h6M10 21h4M12 3a6 6 0 0 0-3.6 10.800c.7.6 1.1 1.3 1.1 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3',
 phone:'M5 4h3.500l1.800 4.500-2.300 1.400a11 11 0 0 0 6.100 6.100l1.400-2.300L20 15.500V19a2 2 0 0 1-2 2C10.300 21 3 13.700 3 6a2 2 0 0 1 2-2',
 wa:'M3.500 20.500l1.3-4.3a8.800 8.800 0 1 1 3.2 3.100zM8.800 8.200c-.6 3 3.9 7.4 6.8 6.900l1-1.600-2.300-1.100-.9 1c-1.3-.5-2.5-1.700-3-3l1-.9-1-2.300z',
 ghost:'M5 21V11a7 7 0 0 1 14 0v10l-2.300-1.800L14.300 21 12 19.200 9.700 21l-2.400-1.800zM9.500 10.500h.01M14.500 10.500h.01',
 wave:'M4 10.500v3M8 7v10M12 4v16M16 8v8M20 10.500v3',
 stop:'M7 7h10v10H7z',
 share:'M12 3v12M8 6.500 12 3l4 3.500M7.500 10.500H6a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6.500a2 2 0 0 0-2-2h-1.500',
 download:'M12 3.500v11m-4.500-4.500 4.500 4.500 4.500-4.500M4.500 20h15'
});
