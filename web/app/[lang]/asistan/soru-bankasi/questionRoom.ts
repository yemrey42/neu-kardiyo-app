// @ts-nocheck
/* eslint-disable */
// Teorik Soru Bankası "soru odası" (emre'nin 2026-12-19 tasarımı, NEU-Teorik-Soru-Odasi.html).
// Tasarım dosyasındaki uygulama mantığı aynen alındı; örnek veriler yerine gerçek sorular, bu tarayıcıdaki
// ilerleme (progress.ts) ve sunucudaki Seri liderleri tablosu (/api/seri) bağlandı. Görselli/videolu sorular eklendi.

export type RoomQuestion = {
  id: string; kind: string; category: string; text: string; options: string[]; correct: string;
  explanation: string; source: string; regions?: string[]; media?: { type: string; src: string };
};
export type RoomOptions = {
  lang: "tr" | "en";
  home: string;
  name?: string;
  board?: { name: string; streak: number }[];
  start?: "streak" | RoomQuestion | null;
  trNote?: string;
  history(): Record<string, 0 | 1>;
  best(): number;
  record(id: string, correct: boolean): void;
  saveBest(n: number): void;
  saveName(n: string): void;
  reset(): void;
  submit(name: string, answers: { id: string; a: string | null }[]): Promise<{ name: string; streak: number }[] | null>;
  share(q: RoomQuestion): void;
  scrollTop(): void;
};

export function mountQuestionRoom(root: HTMLElement, bank: RoomQuestion[], opts: RoomOptions) {
const lang = opts.lang;
const ac = new AbortController(), on = { signal: ac.signal };
const $=id=>root.querySelector('#'+id);
const main=$('main'),modal=$('modal'),footer=$('footer');
const abc="ABCDE";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 share:'<path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 bolt:'<path d="M14.4 2 4.5 13.5h6.2L9.3 22l10.2-12h-6.3L14.4 2Z" fill="currentColor"/>',
 play:'<path d="M6.5 4.5a1.5 1.5 0 0 1 2.2-1.3L20 10.7a1.5 1.5 0 0 1 0 2.6L8.7 20.8a1.5 1.5 0 0 1-2.2-1.3Z" stroke="none" fill="currentColor"/>',
 pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="m12 14 3.5-4M10 2h4M12 6V3m6 4 1.6-1.5"/>',
 book:'<path d="M12 6c-2-2-6-3-10-2v14c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2Zm0 0v14"/>',
 right:'<path d="m9 5 7 7-7 7"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 user:'<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 correct:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
 trophy:'<path d="M6 3h12v5c0 5-2.4 8-6 8S6 13 6 8V3ZM6 5H2v2c0 3 2.3 5 5 5m11-7h4v2c0 3-2.3 5-5 5m-5 4v4m-4 1h8"/>',
 heart:'<path d="M12 21S2 15 2 8.6C2 3 8 1 12 6c4-5 10-3 10 2.6C22 15 12 21 12 21Z"/><path d="M5 12h4l1.6-3 2.8 6 1.6-3h4"/>',
 heartbreak:'<path d="M8 3.6C4 2.7 1 6.1 2.4 10.7 3.8 15 12 20.6 12 20.6S20.2 15 21.6 10.7C23 6.1 20 2.7 16 3.6L11 9l3 3-3 3"/>',
 sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
 muted:'<path d="m3 9 4 0 5-5v16l-5-5H3V9Zm13 1 5 5m0-5-5 5"/>',
 sound:'<path d="m3 9 4 0 5-5v16l-5-5H3V9Zm13-1c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
 flame:'<path d="M12.5 2c.8 6.5-7 7-7 13.2a6.7 6.7 0 0 0 13.4 0c0-2.8-1-5.2-2.4-7.1-.3 1.8-.8 2.4-1.7 3.3 1.2-3.5.7-6.9-2.3-9.4ZM12 21.5c-3.5-1-3.5-4.7-.2-8 .2 2.3 5 5 .2 8Z" stroke-width="1.7"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.2"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.65 2.65 0 1 1 4.2 2.1c-1.1.7-1.6 1-1.6 2.3m0 3v.1"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 chart:'<path d="M4 20v-6m5.3 6V8m5.4 12V4M20 20V10" stroke-width="2.3"/>',
 flag:'<path d="M5 21V4c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
 check:'<path d="m5 12 4 4 10-10"/>',
 reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
 key:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M8 15h8"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
};
const icon=(type,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[type]}</svg>`;
const mark=`<svg width="42" height="40" viewBox="0 0 46 42" fill="none" aria-hidden="true"><defs><linearGradient id="mark" x1="10%" y1="0%" x2="95%" y2="90%"><stop stop-color="#ff7468"/><stop offset=".5" stop-color="#ff376e"/><stop offset="1" stop-color="#bc5df5"/></linearGradient></defs><path fill="url(#mark)" d="M23 39C19 35 2 23 2 13.7 2 2.4 15-1 23 8.5 31-1 44 2.4 44 13.7c0 9.3-17 21.3-21 25.3Z"/><path d="M3.5 19H14l3.2-6.4 5.1 14 4.3-17.2 3.7 9.6h11.5" stroke="white" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
let sound=false,mode="streak",screen="home",name=opts.name||"",run=null,audioCtx;
let topics=[],wrongOnly=false,count=20,region="",draft={};
const t=(tr,en)=>lang==="tr"?tr:en, percent=n=>t("%"+n,n+"%");
const modeNames=()=>({streak:t("Seri","Streak"),practice:t("Pratik","Practice"),exam:t("Sınav","Exam")});
const modeIcon={streak:"bolt",practice:"book",exam:"timer"};
let historyMap=opts.history(),best=opts.best();
let board=opts.board||[];
const records=()=>board.map(({name:who,streak:n})=>({who,n,mine:!!name&&who===name}));
const subjects=[...new Set(bank.map(q=>q.category))].sort((a,b)=>a.localeCompare(b,'tr'));
const subject=s=>s;
const REGION_LABELS={lv:["Sol ventrikül","Left ventricle"],rv:["Sağ ventrikül","Right ventricle"],la:["Sol atriyum","Left atrium"],ra:["Sağ atriyum","Right atrium"],mitral:["Mitral kapak","Mitral valve"],aortic_valve:["Aort kapağı","Aortic valve"],tricuspid:["Triküspit kapak","Tricuspid valve"],pulmonary_valve:["Pulmoner kapak","Pulmonary valve"],aorta:["Aorta","Aorta"],pa:["Pulmoner arter","Pulmonary artery"],pv:["Pulmoner venler","Pulmonary veins"],svc:["Superior vena kava","Superior vena cava"],ivc:["İnferior vena kava","Inferior vena cava"],hepatic:["Hepatik venler","Hepatic veins"],laa:["Sol atriyal apendiks","Left atrial appendage"],apex:["Apeks","Apex"],prosthesis:["Protez kapak","Prosthetic valve"],valve_mass:["Kapak kitlesi / vejetasyon","Valve mass / vegetation"],cardiomyopathy:["Kardiyomiyopatiler","Cardiomyopathies"],myocardium:["Miyokard / perikard","Myocardium / pericardium"]};
const regionIds=[...new Set(bank.flatMap(q=>q.regions||[]))].sort((a,b)=>(Object.keys(REGION_LABELS).indexOf(a)+99)%999-(Object.keys(REGION_LABELS).indexOf(b)+99)%999);
const structures=()=>Object.fromEntries(regionIds.map(id=>[id,REGION_LABELS[id]?t(...REGION_LABELS[id]):id]));
const filter=(ts=topics,wr=wrongOnly,rg=region)=>mode==='streak'?bank:bank.filter(q=>(!ts.length||ts.includes(q.category))&&(!wr||historyMap[q.id]===0)&&(!rg||mode!=="practice"||q.regions?.includes(rg)));
const total=(pool=filter())=>mode==="exam"?Math.min(count,pool.length):pool.length;
const pad=v=>String(v).padStart(2,'0');
const duration=s=>pad(Math.floor(s/60))+":"+pad(s%60);
function speak(str){$('notice').textContent=str}
function chirp(kind='on'){
 if(!sound)return;
 try{
  const ctx=audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==="suspended")ctx.resume();
  const sequence=({ok:[554,830],no:[277,220],start:[415,622,830],win:[554,698,830,1108],tick:[350],on:[699,932]})[kind];
  sequence.forEach((n,i)=>{let at=ctx.currentTime+.09*i,g=ctx.createGain(),o=ctx.createOscillator();o.type='sine';o.frequency.value=n;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.07,at+.014);g.gain.exponentialRampToValueAtTime(.0001,at+.28);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.3)})
 }catch{}
}
const iconButton=(act,ico,desc,state)=>`<button class="iconbtn${state?' on':''}" data-act="${act}" title="${desc}" aria-label="${desc}" ${state===undefined?'':'aria-pressed="'+state+'"'}>${icon(ico,20)}</button>`;
function renderNav(){
 const title=t("Teorik Soru Bankası","Theory Question Bank");
 $('topbar').innerHTML=`<div class="crumb"><a href="${opts.home}">${t("Asistan Odası","Residents’ Room")}</a>${icon('right',15)}<b>${title}</b></div><div class="utility">${iconButton('help','help',t('Nasıl oynanır?','How to play'))}${iconButton('sound',sound?'sound':'muted',sound?t('Sesi kapat','Mute sounds'):t('Sesi aç','Enable sounds'),sound)}</div>`;
 footer.innerHTML=`${icon("info",16)}<span>${t(`${bank.length} soru · ${subjects.length} konu. İlerlemen yalnızca bu tarayıcıda tutulur.`,`${bank.length} questions · ${subjects.length} topics. Your progress is stored only in this browser.${opts.trNote?' '+opts.trNote:''}`)}</span>`;
}
function stars(){
 let seed=1301,r=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 return `<div class="stars" aria-hidden="true">${Array.from({length:88},()=>{const size=(r()*1.8+0.7).toFixed(1);return `<i style="left:${r()*113-12}%;top:${r()*89+4}%;width:${size}px;height:${size}px;animation-delay:-${r()*6}s"></i>`}).join("")}</div>`;
}
const ecg=`<svg class="ecg" aria-hidden="true" viewBox="0 0 1100 140" preserveAspectRatio="none"><defs><linearGradient id="trace"><stop stop-color="#c5539d"/><stop offset=".29" stop-color="#fc4079"/><stop offset=".65" stop-color="#8f78ff"/><stop offset=".94" stop-color="#448aff"/></linearGradient><path id="beat" d="M0 72H119q7 0 12-7t12 0q5 7 12 7h32l7 7 8-46 10 73 10-40 8 6h19q7 0 12-10t16 0q6 10 11 10h93M695 72h51q4 0 8-6t10 0q5 6 10 6h22l7 9 9-62 12 99 11-54 8 8h21q5 0 13-12t16 0q7 12 12 12h230" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></defs><use href="#beat" stroke="url(#trace)" opacity=".58"/><use href="#beat" class="pulsepath" stroke="url(#trace)" style="filter:drop-shadow(0 0 4px #ce8fff)"/></svg>`;
function heroArt(){return `<div class="visual" aria-hidden="true"><div class="aura"></div>${stars()}${ecg}<div class="organ"></div></div>`}
function filterText(){
 return [topics.length===1?subject(topics[0]):topics.length?t(topics.length+" konu",topics.length+" topics"):"",wrongOnly?t('Yanlışlarım','Mistakes'):""].filter(Boolean).join(' · ')||t('Tüm konular','All topics');
}
function renderHome(){
 let exam=mode==='exam',practice=mode==='practice',n=total(),ts=filterText();
 const h=exam?t(["Süreyle","yarış."],["Beat","the clock."]):practice?t(["Kalbi","keşfet."],["Explore","the heart."]):t(["Ritmi","yakala."],["Find","your rhythm."]);
 const subtitle=exam?t('Soruları işaretle, sonuçlarını sınav sonunda gör.','Flag questions and review your answers at the end.'):practice?t('Bir kalp yapısı seç ya da karışık sorularla çalış.','Choose a cardiac structure or practise with a mixed set.'):t('Kaç soruyu üst üste doğru yanıtlayabilirsin?','How many correct answers can you get in a row?');
 const info1=exam?t(n+" dk",n+" min"):practice?t('Süresiz','Untimed'):t('30 sn / soru','30 s per question');
 const info2=exam?t(n+" soru",n+(n===1?" question":" questions")):practice?t('Anında açıklama','Instant feedback'):t('İlk yanlışta biter','First miss ends it');
 const cta=exam?t('Sınavı başlat','Start exam'):practice?t('Pratiğe başla','Start practising'):t('Seriye başla','Start streak');
 const alias=t("İsim veya rumuz","Name or nickname");
 main.innerHTML=`<section class="hero">${heroArt()}<div class="intro">
 <div class="mobileCrumb">${t("Teorik Soru Bankası","Theory Question Bank")}</div>
 <nav class="switches" aria-label="${t('Çalışma modu','Study mode')}">${Object.entries(modeNames()).map(([v,txt])=>`<button data-act="mode" data-val="${v}" aria-pressed="${mode===v}">${icon(modeIcon[v])}${txt}</button>`).join("")}</nav>
 <div class="copy"><h1 class="display">${h[0]} <span class="tint">${h[1]}</span></h1><p class="subline">${subtitle}</p></div>
 <div class="optionsline"><span>${icon('clock',18)}${info1}</span><i></i><span>${icon(exam?'layers':practice?'correct':'heartbreak',19)}${info2}</span><i></i>${mode==='streak'?`<span>${icon('layers',18)}${t('Karışık','Mixed')}</span>`:`<button class="filterbutton ${topics.length||wrongOnly?'filtered':''}" data-act="filters" title="${ts}" aria-label="${t("Soru filtreleri","Question filters")} · ${ts}">${icon('sliders',18)}<span class="filtertext">${ts}</span>${icon("down",15)}</button>`}</div>
 <form id="launch" class="launch ${mode!=='streak'?'noname':''}">
 ${mode==='streak'?`<label class="identity">${icon('user',21)}<input name="player" id="alias" value="${esc(name)}" placeholder="${alias}" aria-label="${alias}" maxlength="24" autocomplete="off" spellcheck="false" required></label>`:practice?`<button type="button" class="secondary ${region?'chosen':''}" data-act="atlas">${icon('heart',20)}${region?structures()[region]:t("Kalp atlası","Heart atlas")}${icon('down',16)}</button>`:`<button type="button" class="secondary" data-act="filters">${icon('sliders',19)}${t("Sınav ayarları","Exam settings")}</button>`}
 <button class="primary" type="submit" ${n?'':'disabled'}>${icon("play",21)}${cta}</button></form>
 ${!n?`<p class="warn">${t('Bu filtrelerle soru kalmadı. Konuları veya yapıyı değiştir.','No questions match. Change your topic or structure.')}</p>`:""}</div></section>
 <section class="bottom"><article class="panel stats">${heading('pulse',t('Performansım','My progress'),'stats',t('Ayrıntılar','Details'))}${performanceHTML()}</article>
 <article class="panel leaders">${heading('trophy',t('Seri liderleri','Streak leaders'),'leaders',t('Tümünü gör','View all'))}${boardHTML(3)}</article></section>`;
}
function heading(i,title,action,label){return `<div class="heading"><h2>${icon(i,24)}${title}</h2><button class="sub" data-act="${action}">${label}${icon('right')}</button></div>`}
function ring(n,label,value=percent(n)){
 return `<div class="dial"><svg viewBox="0 0 164 164" aria-hidden="true"><defs><linearGradient id="arc" x1="0" y1=".82" x2="1" y2=".14"><stop stop-color="#4cc5ff"/><stop offset=".35" stop-color="#6e8aff"/><stop offset=".7" stop-color="#ad75ff"/><stop offset="1" stop-color="#ef7fe5"/></linearGradient></defs><circle cx="82" cy="82" r="78" stroke="#7380bb" opacity=".65" stroke-width="4.5" pathLength="120" stroke-dasharray=".32 1.68" fill="none"/><circle cx="82" cy="82" r="65" stroke="#272d4c" stroke-width="10" fill="none"/><circle class="gauge" cx="82" cy="82" r="65" transform="rotate(-90 82 82)" pathLength="400" stroke="url(#arc)" stroke-width="10" stroke-dasharray="${4*n} 400" stroke-linecap="round" fill="none" style="filter:drop-shadow(0 0 7px #9364ff52);opacity:${n?1:0}"/></svg><div><b>${value}</b><span>${label}</span></div></div>`;
}
function performanceHTML(){
 const solved=Object.keys(historyMap).length,good=Object.values(historyMap).filter(Boolean).length;
 return `<div class="metrics">${ring(solved?Math.round(100*good/solved):0,t('Başarı','Accuracy'))}<div class="readings">${[['layers',solved+'<small>/'+bank.length+'</small>',t('Çözülen','Answered')],['correct',good,t('Doğru','Correct')],['flame',best,t('En iyi seri','Best streak')]].map(([i,v,txt])=>`<div class="metric">${icon(i)}<b>${v}</b><span>${txt}</span></div>`).join('')}</div></div>`;
}
function boardHTML(limit){
 if(!board.length)return `<p class="boardempty">${t('Henüz kayıt yok. İlk seriyi sen başlat.','No entries yet. Start the first streak.')}</p>`;
 let tones=['#c5a4ff','#7adcf8','#ffa4c6','#96deba','#ffd681','#9caffa','#ff9a92'];
 let medals=[['#ffe898','#ffb63d','#6e3900'],['#f3f8ff','#9faecd','#35405a'],['#ffca91','#dd7b47','#642e15']];
 return `<ol class="board">${records().slice(0,limit).map(({who,n,mine},i)=>{
 let m=medals[i],initials=Array.from(who.split(/\s+/).map(p=>Array.from(p)[0]).join('')).slice(0,2).join('').toLocaleUpperCase(lang);
 return `<li><span class="medal ${m?'top':''}" ${m?`style="--med:linear-gradient(130deg,${m[0]},${m[1]});--medtext:${m[2]}"`:''}><i>${i+1}</i></span><span class="name"><span class="avatar" style="--av:${tones[i%tones.length]}" aria-hidden="true">${esc(initials)}</span><bdi class="nick">${esc(who)}</bdi>${mine?`<small class="you">${t('Sen','You')}</small>`:''}</span><span class="score">${icon('flame',18)}<b class="rankscore">${n}</b></span></li>`
 }).join("")}</ol>`
}

function openDialog(title,html,cls=''){
 modal.className=cls;
 modal.innerHTML=`<div class="modalhead"><h2 id="modalTitle">${title}</h2>${iconButton('close','close',t('Kapat','Close'))}</div>${html}`;
 if(!modal.open)modal.showModal()
}
function howTo(){
 const details=[
 ['bolt',t('Her soru için 30 saniyen var. Süre dolarsa soru atlanır ve serin korunur. İlk yanlış yanıt seriyi bitirir.','Each question lasts 30 seconds. If time runs out, the question is skipped and your streak stays intact. A wrong answer ends the streak.')],
 ['book',t('Bir konu veya kalp yapısı seç. Kendi hızında ilerle, yanıtından hemen sonra açıklamayı oku.','Choose a topic or cardiac structure. Work at your own pace and see explanations after each answer.')],
 ['timer',t('Her soru toplam süreye bir dakika ekler. Kararsız kaldıklarını işaretle ve sınav bitmeden tekrar bak. Yanıtlar sınav sonunda açılır.','You get one minute per question in a shared time limit. Flag questions and revisit them before the exam ends. Answers appear at the end.')]
 ];
 openDialog(t('Nasıl oynanır?','How to play'),`<div class="helptext">${details.map(([ic,d],i)=>`<div>${icon(ic,22)}<section><h3>${Object.values(modeNames())[i]}</h3><p>${d}</p></section></div>`).join("")}</div>
 <p class="muted">${t('Klavye ile A–E veya 1–5 tuşlarıyla yanıt ver. Enter ile ilerle.','Use A–E or 1–5 to answer, then press Enter to continue.')}</p>
 <p class="note">${screen==='play'?t("Bu pencere açıkken süre işlemeye devam eder.","The clock continues while this window is open."):t("Seriye başlamak için isim veya rumuz yaz. Serin bittiğinde sunucuda yeniden puanlanır ve Seri liderleri tablosuna yazılır.","Enter a name or nickname to start a streak. When it ends, it is re-scored on the server and added to the streak leaderboard.")}</p>`);
}
function details(){
 let wrong=Object.values(historyMap).filter(v=>v===0).length;
 openDialog(t('Konu bazında performans','Progress by topic'),`<p class="muted">${t("Her soru için son yanıtın sayılır. Çubuklar, konudaki tüm soruların kaçını doğru yanıtladığını gösterir.","Only your latest answer to each question counts. Bars show correct answers out of all questions in each topic.")}</p>
 <div class="topicstats">${subjects.map(s=>{
 const qs=bank.filter(q=>q.category===s),good=qs.filter(q=>historyMap[q.id]===1).length,misses=qs.filter(q=>historyMap[q.id]===0).length;
 return `<div><p>${subject(s)}<b>${good} / ${qs.length}</b></p><div class="thinbar"><i style="width:${100*good/qs.length}%"></i><i class="miss" style="width:${100*misses/qs.length}%"></i></div></div>`}).join('')}</div>
 <div class="legend"><span>${t("Doğru","Correct")}</span><span>${t("Yanlış","Incorrect")}</span><span>${t("Boş","Unanswered")}</span></div>
 <div class="dialogactions"><button class="secondary" data-act="reset">${t('Sıfırla','Reset')}</button><button class="primary" data-act="mistakes" ${wrong?'':'disabled'}>${t('Yanlışlarımı çöz','Retry mistakes')} (${wrong})</button></div>`)
}
function showBoard(){openDialog(t('Seri liderleri','Streak leaders'),`<p class="muted">${t('Seri modunda üst üste en çok doğru yanıt verenler.','Most correct answers in a row in streak mode.')}</p>${boardHTML(Infinity)}`)}
function chooseFilters(focusKey){
 const qs=filter(draft.ts,draft.w,draft.reg),n=mode==='exam'?Math.min(qs.length,draft.n):qs.length;
 const chip=(action,label,v,on,amt='')=>`<button class="chip" aria-pressed="${on}" data-act="${action}" data-val="${v}">${label}${amt!==''?`<span>${amt}</span>`:''}</button>`;
 openDialog(mode==='exam'?t("Sınav ayarları","Exam settings"):t("Soru filtreleri","Question filters"),`<div class="filters">
 <h3>${t("Konu","Topic")}</h3><div class="chips">${chip('subject',t("Tümü","All"),-1,!draft.ts.length,bank.length)}${subjects.map((s,i)=>chip('subject',subject(s),i,draft.ts.includes(s),bank.filter(q=>q.category===s).length)).join('')}</div>
 ${mode==='exam'?`<h3>${t("Soru sayısı","Questions")}</h3><div class="chips">${[10,20,40,9999].map(c=>chip("count",c===9999?t('Tümü','All'):c,c,draft.n===c)).join('')}</div>`:""}
 ${mode==='practice'&&draft.reg?`<h3>${t('Kalp yapısı','Cardiac structure')}</h3>${chip('clearRegion',structures()[draft.reg]+' ×','',true)}`:''}
 <button class="wrong-switch" data-act="wrong" role="switch" aria-checked="${draft.w}"><i></i>${t("Yalnızca yanlışlarım","Only my mistakes")} (${Object.values(historyMap).filter(n=>n===0).length})</button></div>
 <p class="note">${n?t(`${n} soru seçildi.${mode==="exam"?' Sınav süresi '+n+' dk.':''}`,`${n} question${n===1?'':'s'} selected.${mode==="exam"?' Exam time '+n+' min.':''}`):t('Bu seçimle soru yok. Filtreleri değiştir.','No questions match. Change the filters.')}</p>
 <div class="dialogactions"><button class="secondary" data-act="clearFilters">${t('Sıfırla','Reset')}</button><button class="primary" data-act="apply" ${!n?'disabled':''}>${t('Uygula','Apply')}</button></div>`);
 if(focusKey)modal.querySelector(focusKey)?.focus({preventScroll:true})
}
function atlas(){
 openDialog(t('Kalp atlası','Heart atlas'),`<p class="muted">${t("Çalışacağın yapıyı seç. O yapıya ait sorularla pratik yapabilirsin.","Select a structure to practise with its questions.")}</p><div class="atlas"><div class="atlasart" aria-hidden="true"><div class="organ"></div></div><div class="regionlist">${Object.entries({'':t('Tüm yapılar','All structures'),...structures()}).map(([id,label])=>`<button class="chip" data-act="region" data-val="${id}" aria-pressed="${id===region}">${label}<span>${filter([],false,id).length}</span></button>`).join("")}</div></div><p class="note">${t("Yapı seçtiğinde konu ve yanlış filtreleri temizlenir.","Choosing a structure clears topic and mistake filters.")}</p>`,'atlasmodal')
}
function confirmAction(title,desc,yes,action){
 openDialog(title,`<p class="muted">${desc}</p><div class="dialogactions"><button class="secondary" data-act="close">${t("Vazgeç","Cancel")}</button><button class="primary" data-act="${action}">${yes}</button></div>`)
}
const mix=items=>{
 const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
};
const isExam=()=>run?.mode==='exam',isStreak=()=>run?.mode==='streak';
const active=()=>run.qs[run.i];
const revealed=()=>!isExam()&&!!run.ans[run.i];
const isEnd=()=>run.i===run.qs.length-1||(isStreak()&&revealed()&&run.ans[run.i]!==active().correct);
const remaining=()=>run.deadline?Math.max(0,Math.ceil((run.deadline-Date.now())/1000)):null;
const score=r=>r.qs.reduce((n,q,i)=>n+Number(r.ans[i]===q.correct),0);
const wrongQuestions=r=>r.qs.filter((q,i)=>!!r.ans[i]&&r.ans[i]!==q.correct);
function startSession(m=mode,list=filter(),n=total(list)){
 if(!n||!list.length)return;
 const qs=mix(list).slice(0,n),startTime=Date.now();
 run={mode:m,qs,ans:qs.map(()=>null),flags:new Set(),timeouts:new Set(),i:0,startTime,previous:best,streak:0,peak:0,deadline:m==='exam'?startTime+qs.length*60000:m==='streak'?startTime+30000:null};
 screen='play';chirp('start');renderPlay();opts.scrollTop()
}
function record(q,ans){
 if(ans!==null){historyMap[q.id]=Number(ans===q.correct);opts.record(q.id,ans===q.correct)}
}
function pick(key){
 if(screen!=='play'||revealed()||modal.open)return;
 if(remaining()===0)return tick();
 const q=active(),i=run.i;
 if(!q.options[abc.indexOf(key)])return;
 if(isExam()){run.ans[i]=run.ans[i]===key?null:key;renderPlay();return}
 run.ans[i]=key;run.deadline=null;record(q,key);
 if(key===q.correct){
  run.streak++;run.peak=Math.max(run.peak,run.streak);
  best=Math.max(best,run.peak);opts.saveBest(best);
  chirp('ok')
 }else{run.streak=0;chirp('no')}
 renderPlay();
 speak(key===q.correct?t("Doğru yanıt","Correct answer"):t("Doğru yanıt "+q.correct,"Correct answer "+q.correct));
 requestAnimationFrame(()=>{if($('feedback')&&$('feedback').getBoundingClientRect().bottom>window.innerHeight-10)$('feedback').scrollIntoView({block:"nearest",behavior:motion()})});
}
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
function moveTo(i){
 if(screen!=='play'||i<0||i>=run.qs.length)return;
 run.i=i;if(isStreak())run.deadline=Date.now()+30000;
 renderPlay();opts.scrollTop();speak(t('Soru ','Question ')+(i+1))
}
function advance(){
 if(screen!=='play'||(!isExam()&&!revealed()))return;
 if(isEnd())return isExam()?askEnd():finish();
 moveTo(run.i+1)
}
function askEnd(){
 const blank=run.ans.filter(a=>!a).length;
 confirmAction(isExam()?t('Sınavı bitir?','Finish the exam?'):t('Oturumu bitir?','End session?'),isExam()?t(`${blank} soru boş. Bitirdiğinde cevap anahtarı açılır.`,`Unanswered questions: ${blank}. Finishing reveals the answers.`):t('Şimdiye kadarki yanıtlarını sonuç ekranında görebilirsin.','You can review your answers so far in the results.'),t('Bitir','Finish'),'finish')
}
function finish(timedOut=false){
 if(screen!=='play')return;
 if(modal.open)modal.close();
 run.stop=Date.now();run.endedByTimer=timedOut;
 if(isExam())run.qs.forEach((q,i)=>record(q,run.ans[i]));
 if(isStreak()&&name.trim()){
 const played=run.qs.map((q,i)=>run.ans[i]?{id:q.id,a:run.ans[i]}:run.timeouts.has(i)?{id:q.id,a:null}:null).filter(Boolean);
 if(played.length)opts.submit(name.trim(),played).then(top=>{if(top){board=top;if(screen==='result')renderResult();else if(screen==='home')renderHome()}});
 }
 screen="result";if(score(run)>0)chirp("win");renderResult();opts.scrollTop()
}
function tick(){
 if(screen!=='play'||!run.deadline)return;
 const left=remaining();
 if(left<=0){
  if(isExam())return finish(true);
  run.timeouts.add(run.i);
  if(modal.open)modal.close();
  if(run.i===run.qs.length-1)return finish(true);
  moveTo(run.i+1);speak(t('Süre doldu, serin devam ediyor.','Time is up. Your streak continues.'));return
 }
 if(left<=3&&run.lastLeft!==left)chirp('tick');
 run.lastLeft=left;
 const clock=$("countdown");
 if(clock){
 const val=duration(left);if(clock.textContent!==val)clock.textContent=val;
 clock.classList.toggle('urgent',left<=10);
 $('fillTime').style.width=100*Math.max(0,Math.min(1,(run.deadline-Date.now())/(isExam()?run.qs.length*60000:30000)))+'%';
 }
}
function mediaHTML(q){
 const m=q.media;if(!m)return '';
 if(m.type==='image')return `<button class="qmedia" data-act="zoom" aria-label="${t('Görseli büyüt','Enlarge image')}"><img src="${esc(m.src)}" alt="${t('Soru görseli','Question image')}" draggable="false"></button>`;
 if(m.type==='video')return `<div class="qmedia"><video src="${esc(m.src)}" controls loop playsinline preload="metadata" controlslist="nodownload" disablepictureinpicture></video></div>`;
 return `<div class="qmedia frame"><iframe src="${esc(m.src)}" title="${t('Soru videosu','Question video')}" allow="autoplay"></iframe></div>`;
}
function explanation(q){
 return `${q.explanation?`<p>${esc(q.explanation)}</p>`:''}${q.source?`<small>${t('Kaynak','Source')} · ${esc(q.source)}</small>`:''}`
}
function renderPlay(){
 const {i,mode:m,qs,ans,flags}=run,q=active(),a=ans[i],show=revealed(),ok=a===q.correct,exam=isExam(),timed=isStreak(),n=qs.length;
 const seq=`${t("Soru","Question")} ${pad(i+1)} <small>/ ${pad(n)}</small>`;
 const nextLabel=isEnd()?exam?t('Sınavı bitir','Finish exam'):t("Sonucu gör","See results"):t("Sonraki soru","Next question");
 const next=`<button class="primary" data-act="next">${nextLabel}</button>`;
 const cols=qs.map((qq,j)=>j===i?'current':ans[j]?exam?'chosen':ans[j]===qq.correct?'correct':'incorrect':run.timeouts.has(j)?'missed':'');
 const streakTag=timed?t('Doğru serisi','Current streak'):exam?t('Yanıtlanan','Answered'):t('Doğru yanıt','Correct');
 const flag=flags.has(i),timer=remaining(),progress=ans.filter(Boolean).length;
 main.innerHTML=`<section class="playzone">
 <div class="ph"><div class="modepill">${icon(modeIcon[m],18)}${modeNames()[m]}</div><div class="sequence">${seq}</div>
 <div class="progressrow" aria-hidden="true">${cols.slice(Math.floor(i/40)*40,Math.floor(i/40)*40+40).map(s=>'<i class="'+s+'"></i>').join("")}</div>
 ${run.deadline?`<div class="timeleft">${icon('clock',19)}<b id="countdown" role="timer">${duration(timer)}</b></div>`:`<div class="goodCount">${icon(timed?"flame":"correct",18)} ${score(run)}</div>`}
 <button class="end" data-act="end">${t('Bitir','Finish')}</button></div>
 <div class="field"><article class="panel question">
 <div class="thinbar timing" aria-hidden="true"><i id="fillTime" style="width:${run.deadline?100*timer/(exam?60*n:30):100}%"></i></div>
 <div class="qtitle"><span class="category">${subject(q.category)}</span>
 ${exam?`<button class="flag ${flag?'set':''}" data-act="flag" aria-pressed="${flag}">${icon('flag',17)}${flag?t('İşaretlendi','Flagged'):t('Sonra bak','Review later')}</button>`:""}
 ${!exam&&!timed?`<button class="flag" data-act="share">${icon('share',17)}${t('Paylaş','Share')}</button>`:''}${timed?`<span class="mobileBest">${icon('flame',17)} ${score(run)} · ${t("Rekor","Best")} ${best}</span>`:''}</div>
 ${timed&&run.timeouts.has(i-1)&&!show?`<p class="timeout">${t("Önceki sorunun süresi doldu. Serin devam ediyor.","Time ran out on the last question. Your streak continues.")}</p>`:''}
 ${mediaHTML(q)}<h1>${esc(q.text)}</h1>
 <div class="answers" role="group" aria-label="${t('Seçenekler','Options')}">${q.options.map((option,j)=>{
 let letter=abc[j],selected=a===letter,isRight=letter===q.correct;
 let state=show?isRight?'correct':selected?'incorrect':'dim':selected?'chosen':'';
 return `<button class="answer ${state}" data-act="answer" data-val="${letter}" aria-pressed="${selected}" ${show?'disabled':''}><span class="letter">${letter}</span><span>${esc(option)}</span>${show&&(isRight||selected)?icon(isRight?'correct':'close',21):exam&&selected?icon('check',20):''}</button>`
 }).join("")}</div>
 ${show?`<section id="feedback" class="feedback ${ok?'correct':'incorrect'}"><div class="answerhead">${icon(ok?'correct':'info')}<h2>${ok?(timed&&run.peak>run.previous?t("Yeni rekor! "+run.peak+" doğru","New best! "+run.peak+" in a row"):timed&&run.peak>1?t("Üst üste "+run.peak+" doğru!",run.peak+" in a row!"):t("Doğru yanıt!","Correct!")):t("Doğru yanıt "+q.correct,"Correct answer "+q.correct)}</h2></div>${explanation(q)}<div class="feedbackfoot">${next}</div></section>`:""}
 ${exam?`<div class="examnav"><button class="secondary" data-act="prev" ${i===0?'disabled':''}>${t('Önceki','Previous')}</button>${next}</div>`:""}
 </article>
 <aside class="side">
 <div class="panel console"><div class="miniorgan"><div class="organ"></div></div><div class="liveScore">${timed?`<span class="playername">${icon("user",16)} <bdi>${esc(name||t("Misafir","Guest"))}</bdi></span>`:""}<span>${streakTag}</span><strong>${timed?score(run):exam?progress+' / '+n:score(run)}</strong></div><div class="consolebottom">${timed?`${icon("flame",19)}${t("En iyi seri","Best streak")} <b>${best}</b>`:exam?`${icon("flag",19)}${t("İşaretli","Flagged")} <b>${flags.size}</b>`:`${icon("book",19)}${t('Çözülen','Answered')}<b>${progress} / ${n}</b>`}</div></div>
 ${exam?`<div class="panel map"><h2>${t('Soru haritası','Question map')}</h2><div>${qs.map((qq,j)=>`<button data-act="jump" data-val="${j}" aria-label="${t("Soru","Question")} ${j+1} ${flags.has(j)?t('işaretli','flagged'):''}" class="${cols[j]} ${flags.has(j)?'starred':''}">${j+1}</button>`).join('')}</div></div>`:""}
 <div class="keys"><div>${icon("key",20)}${t("Klavye kısayolları","Keyboard shortcuts")}</div><p>${t("Yanıtla","Answer")}<kbd>A – E</kbd></p><p>${t("İlerle","Continue")}<kbd>Enter</kbd></p></div>
 </aside></div></section>`;
 if(run.deadline)tick()
}
function renderResult(){
 const n=run.qs.length,correct=score(run),wrong=wrongQuestions(run),answered=run.ans.filter(Boolean).length;
 const viewed=run.qs.map((q,i)=>({q,i,a:run.ans[i]})).filter(({i,a})=>isExam()||a||run.timeouts.has(i));
 const blank=viewed.length-answered,rate=viewed.length?Math.round(correct*100/viewed.length):0,perfect=correct===n;
 const title=isStreak()&&run.peak>run.previous?t('Yeni rekor!','New record!'):perfect?t('Kusursuz tur!','Perfect round!'):isStreak()?t('Seri sona erdi.','Streak over.'):isExam()?t('Sınav tamamlandı.','Exam complete.'):t('Pratik tamamlandı.','Practice complete.');
 const caption=t("Başarı","Accuracy");
 const streakStory=perfect?t('Tüm soruları doğru yanıtladın.','You answered every question correctly.'):run.peak>run.previous?t(`${run.peak} doğruyla kendi rekorunu kırdın.`,`You set a personal best with ${run.peak} correct answers.`):run.peak?t(`Bu turda ${run.peak} doğru yanıt verdin.`,`You got ${run.peak} right this round.`):t("Yeni bir seri için tekrar deneyebilirsin.","Try again to start a new streak.");
 main.innerHTML=`<div class="results"><section class="panel summary"><div class="introResult"><div class="modepill">${icon(modeIcon[run.mode],18)}${modeNames()[run.mode]}</div>
 <h1>${title}</h1><p>${run.endedByTimer?t("Süre doldu. ","Time is up. "):''}${isStreak()?streakStory:t(`${n} sorudan ${answered} tanesini yanıtladın.`,`You answered ${answered} out of ${n} questions.`)}</p>
 <div class="summaryline"><span>${icon('correct',19)}${correct} ${t('doğru','correct')}</span><span>${icon('close',19)}${wrong.length} ${t('yanlış','incorrect')}</span><span>${icon('clock',17)}${blank} ${t('boş','skipped')}</span></div></div>
 ${ring(rate,caption)}</section>
 <div class="resultacts"><button class="primary" data-act="again">${icon('reset',19)}${t('Tekrar dene','Try again')}</button>${wrong.length?`<button class="secondary" data-act="retry">${t('Yanlışları çöz','Retry mistakes')} (${wrong.length})</button>`:""}<button class="secondary" data-act="home">${t("Soru odasına dön","Back to room")}</button></div>
 ${viewed.length?`<article class="review"><h2>${t('Yanıtları incele','Review answers')}</h2>${viewed.map(({q,i,a})=>{
 const right=a===q.correct;
 return `<details class="panel reviewitem"><summary><span class="labelnum ${right?'green':a?'red':''}">${pad(i+1)}</span><span>${esc(q.text)}</span>${icon("down",17)}</summary><div class="explain">${!right?`<p class="red">${a?t("Yanıtın","Your answer")+" · "+a+" — "+esc(q.options[abc.indexOf(a)]):t('Boş bırakıldı','Unanswered')}</p>`:''}<p class="green">${t("Doğru yanıt","Correct answer")} · ${q.correct} — ${esc(q.options[abc.indexOf(q.correct)])}</p>${explanation(q)}</div></details>`;
 }).join('')}</article>`:''}</div>`;
}


function render(){
 renderNav();
 if(screen==='home')renderHome();else if(screen==='play')renderPlay();else renderResult()
}
function goHome(){
 screen='home';run=null;
 if(wrongOnly&&!filter().length)wrongOnly=false;
 renderHome();opts.scrollTop()
}
root.addEventListener("input",e=>{if(e.target.id==="alias")name=e.target.value},on);
root.addEventListener("submit",e=>{
 e.preventDefault();if(screen!=='home'||e.target.id!=="launch"||modal.open)return;
 if($('alias')){name=$('alias').value.replace(/\s+/g,' ').trim().slice(0,24);if(!name){$('alias').focus();speak(t('İsim veya rumuz yaz.','Enter a name or nickname.'));return}opts.saveName(name)}
 startSession()
},on);
root.addEventListener("click",e=>{
 if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();return}
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 const {act,val}=b.dataset, focus=`[data-act="${act}"]${val===undefined?'':'[data-val="'+val+'"]'}`;
 switch(act){
  case "sound":sound=!sound;chirp();renderNav();root.querySelector(focus)?.focus({preventScroll:true});break;
 case "help":howTo();break;
 case "mode":if(mode===val)return;mode=val;region="";renderHome();root.querySelector(focus)?.focus({preventScroll:true});break;
 case "filters":if(mode==="streak")return;draft={ts:topics.slice(),w:wrongOnly,n:count,reg:region};chooseFilters();break;
 case "subject":{let key=subjects[Number(val)];draft.ts=!key?[]:draft.ts.includes(key)?draft.ts.filter(s=>s!==key):[...draft.ts,key];if(draft.ts.length===subjects.length)draft.ts=[];chooseFilters(focus);break}
 case "count":draft.n=Number(val);chooseFilters(focus);break;
 case "clearRegion":draft.reg="";chooseFilters();break;
 case "wrong":draft.w=!draft.w;chooseFilters(focus);break;
 case "clearFilters":draft={ts:[],w:false,n:20,reg:""};chooseFilters(focus);break;
 case "apply":topics=draft.ts;wrongOnly=draft.w;count=draft.n;region=draft.reg;modal.close();renderHome();break;
 case "leaders":showBoard();break;
 case "stats":details();break;
 case "mistakes":modal.close();startSession("practice",bank.filter(q=>historyMap[q.id]===0),bank.length);break;
 case "reset":confirmAction(t("Performansı sıfırla?","Reset progress?"),t("Bu tarayıcıdaki yanıtların ve kişisel rekorun silinir. Seri liderleri tablosu etkilenmez.","This clears your answers and personal best in this browser. The streak leaderboard is unaffected."),t('Sıfırla','Reset'),'resetConfirmed');break;
 case "resetConfirmed":historyMap={};best=0;wrongOnly=false;opts.reset();modal.close();renderHome();break;
 case "close":modal.close();break;
 case "atlas":atlas();break;
 case "region":region=val;topics=[];wrongOnly=false;modal.close();renderHome();break;
 case "answer":pick(val);break;
 case "zoom":{const img=b.querySelector('img');if(img)openDialog(t('Soru görseli','Question image'),`<img class="zoomimg" src="${img.getAttribute('src')}" alt="" draggable="false">`,'zoommodal');break}
 case "share":opts.share(active());break;
 case "next":advance();break;
 case "prev":moveTo(run.i-1);break;
 case "jump":moveTo(Number(val));break;
 case "flag":if(run.flags.has(run.i))run.flags.delete(run.i);else run.flags.add(run.i);renderPlay();root.querySelector(focus)?.focus({preventScroll:true});break;
 case "end":askEnd();break;
 case "finish":modal.close();finish();break;
 case "home":goHome();break;
 case "again":if(isStreak())startSession("streak",bank,bank.length);else startSession(run.mode,run.qs,run.qs.length);break;
 case "retry":startSession('practice',wrongQuestions(run),run.qs.length);break;
 }
},on);
const onKey=e=>{
 if(e.defaultPrevented||modal.open||screen!=="play"||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 const k=e.key.toUpperCase();
 if(/^[1-5A-E]$/.test(k)){e.preventDefault();pick(/^[1-5]$/.test(k)?abc[Number(k)-1]:k)}
 else if(k==='ENTER'&&e.target.tagName!=='BUTTON'){e.preventDefault();advance()}
 else if(isExam()&&['ARROWRIGHT','ARROWLEFT'].includes(k)){e.preventDefault();moveTo(run.i+(k==='ARROWRIGHT'?1:-1))}
};
document.addEventListener('keydown',onKey,on);
const timer=setInterval(tick,175);
const onVis=()=>{if(!document.hidden)tick()};
document.addEventListener("visibilitychange",onVis,on);
render();
if(opts.start==='streak'){mode='streak';renderHome();$('alias')?.focus()}
else if(opts.start&&opts.start.id){startSession('practice',[opts.start],1)}
return {setBoard(top){board=top;if(screen==='home')renderHome()},destroy(){clearInterval(timer);ac.abort();if(modal.open)modal.close();try{audioCtx?.close()}catch{}}};


}
