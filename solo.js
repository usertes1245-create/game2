// Одиночный режим «Кругосветка» и озвучка
let SOLO=null,DB=null;
function say(text){
  if(mute||!window.speechSynthesis)return;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang="ru-RU";u.rate=.95;speechSynthesis.speak(u);
}
addEventListener("pointerdown",()=>window.speechSynthesis&&speechSynthesis.speak(new SpeechSynthesisUtterance("")),{once:true});

const stamps=()=>JSON.parse(localStorage.qpass||"[]");
const mix=a=>[...a].sort(()=>Math.random()-.5),one=a=>a[Math.random()*a.length|0];
const BOTH=["ru","tr","kz","ge","am","az","cy","eg"],TWINS={id:"mc",mc:"id",td:"ro",ro:"td"};

async function solo(){
  $("#back").hidden=false;SOLO={};
  app.innerHTML="<h2>Собираем чемодан…</h2>";
  try{DB=DB||await(await fetch(SERVER.replace("wss:","https:")+"/data")).json()}
  catch{app.innerHTML="<h2>Нет связи с сервером</h2>";return}
  if(!SOLO)return;
  const got=stamps().length;
  app.innerHTML=`<h1>🧳 Кругосветка</h1><p>3 жизни, 40 секунд на вопрос. Серия верных ответов умножает очки до ×5. За каждый верный ответ — штамп в паспорт.</p>
  <h2>Рекорд: ${+localStorage.qbest||0}</h2><button id="go">Отправиться в путь</button><button class="alt" id="pass">📘 Мой паспорт: ${got} из 197</button>`;
  $("#go").onclick=()=>{SOLO={score:0,lives:3,streak:0,n:0,half:2,time:2,skip:1,seen:new Set};nextQ()};
  $("#pass").onclick=()=>{app.innerHTML=`<h2>Паспорт: ${got} из 197</h2><div class="grid">${stamps().map(c=>`<button>${flag(c,"")}${name(c)}</button>`).join("")}</div><button id="ret">← Назад</button>`;$("#ret").onclick=solo};
}
function makeQ(){
  const all=Object.keys(DB),have=new Set(stamps());
  let pool=all.filter(c=>!have.has(c)&&!SOLO.seen.has(c));
  if(!pool.length)pool=all;
  const c=one(pool),d=DB[c],n=name(c);
  const others=f=>mix(all.filter(k=>k!==c&&k!==TWINS[c]&&(!f||f(DB[k])))).slice(0,3);
  const near=others(x=>x.cont===d.cont);
  const types=["cap","rev","flag","who","more"];
  if(!BOTH.includes(c))types.push("cont","odd");
  const type=one(types);
  let q={c,text:"",right:c,opts:[c,...near],label:name,pic:""};
  if(type==="cap")Object.assign(q,{text:`Какая столица у страны ${n}?`,right:d.cap,opts:[d.cap,...near.map(k=>DB[k].cap)],label:x=>x,pic:flag(c)});
  if(type==="rev")q.text=`Столица ${d.cap}. Что это за страна?`;
  if(type==="flag")Object.assign(q,{text:`Найдите флаг страны ${n}`,label:x=>flag(x,"")});
  if(type==="who")Object.assign(q,{text:"Чей это флаг?",pic:flag(c)});
  if(type==="cont")Object.assign(q,{text:`Где находится страна ${n}?`,right:d.cont,opts:[d.cont,...mix([...new Set(all.map(k=>DB[k].cont))].filter(x=>x!==d.cont)).slice(0,3)],label:x=>x,pic:flag(c)});
  if(type==="more"){const o=one(all.filter(k=>DB[k].p>d.p*1.7||DB[k].p<d.p/1.7)),win=DB[o].p>d.p?o:c;Object.assign(q,{c:win,text:"В какой стране больше жителей?",right:win,opts:[c,o]})}
  if(type==="odd"){const same=mix(all.filter(k=>DB[k].cont===d.cont&&!BOTH.includes(k))).slice(0,3),odd=one(all.filter(k=>DB[k].cont!==d.cont&&!BOTH.includes(k)));Object.assign(q,{c:odd,text:`Какая страна не из этой части света: ${d.cont}?`,right:odd,opts:[odd,...same]})}
  q.opts=mix(q.opts);return q;
}
function nextQ(){
  const s=SOLO,q=s.q=makeQ();s.n++;s.seen.add(q.c);s.left=40;s.done=false;
  app.innerHTML=`<p>${"❤️".repeat(s.lives)} · ⭐ ${s.score} · 🔥 ${s.streak} · вопрос ${s.n}</p>${q.pic}<h2>${q.text}</h2><h2 id="sec">⏱ 40</h2>
  <div class="opts">${q.opts.map((o,i)=>`<button class="alt" data-o="${i}">${q.label(o)}</button>`).join("")}</div>
  <div class="opts"><button id="half">✂️ 50:50 (${s.half})</button><button id="more">⏳ +20 сек (${s.time})</button><button id="skip">✈️ Пропустить (${s.skip})</button><button id="again">🗣 Повторить</button></div>`;
  say(q.text);
  document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>answer(+b.dataset.o));
  for(const k of["half","time","skip"])$(k==="time"?"#more":"#"+k).disabled=!s[k]||(k==="half"&&q.opts.length<4);
  $("#half").onclick=e=>{s.half--;e.currentTarget.disabled=true;mix(q.opts.map((o,i)=>i).filter(i=>q.opts[i]!==q.right)).slice(0,2).forEach(i=>$(`[data-o="${i}"]`).style.visibility="hidden")};
  $("#more").onclick=e=>{s.time--;s.left+=20;e.currentTarget.disabled=true};
  $("#skip").onclick=()=>{s.skip--;stopSolo(true);nextQ()};
  $("#again").onclick=()=>say(q.text);
  clearInterval(s.timer);
  s.timer=setInterval(()=>{s.left--;$("#sec").textContent="⏱ "+s.left;if(s.left<=5)play([1000],.06,"square");if(s.left<=0)answer(-1)},1000);
}
function answer(i){
  const s=SOLO,q=s.q;if(s.done)return;s.done=true;stopSolo(true);
  const ok=q.opts[i]===q.right,d=DB[q.c];let gain=0;
  if(ok){s.streak++;gain=100*Math.min(s.streak,5);s.score+=gain;localStorage.qpass=JSON.stringify([...new Set([...stamps(),q.c])]);play([523,659,784,1047]);window.confetti&&confetti({particleCount:60,spread:70})}
  else{s.lives--;s.streak=0;play([300,200],.25,"sawtooth")}
  document.querySelectorAll("[data-o]").forEach((b,j)=>{b.disabled=true;b.style.visibility="visible";if(q.opts[j]===q.right)b.classList.add("ok");else if(j===i)b.classList.add("no")});
  ["#half","#more","#skip"].forEach(x=>$(x).disabled=true);
  app.insertAdjacentHTML("beforeend",`<div role="status"><h2>${ok?"Верно! +"+gain:i<0?"Время вышло":"Мимо!"}</h2><p>${name(q.c)}: столица ${d.cap}, ${d.cont}, около ${d.p>=1?d.p+" млн":Math.round(d.p*1000)+" тыс."} жителей</p></div><button id="next">${s.lives?"Дальше →":"Итоги"}</button>`);
  $("#next").onclick=()=>s.lives?nextQ():finish();
  $("#next").scrollIntoView({behavior:"smooth"});
}
function finish(){
  const s=SOLO,best=Math.max(+localStorage.qbest||0,s.score);localStorage.qbest=best;
  const rank=["Турист","Путешественник","Штурман","Капитан","Магеллан"][Math.min(4,s.score/1500|0)];
  app.innerHTML=`<h1>🏆 ${rank}</h1><div class="big">${s.score}</div><p>Рекорд: ${best}</p><button id="ret">Ещё раз</button>`;
  $("#ret").onclick=solo;play([523,523,698,880,1047],.16);
}
function stopSolo(keep){
  if(SOLO)clearInterval(SOLO.timer);
  if(window.speechSynthesis)speechSynthesis.cancel();
  if(!keep)SOLO=null;
}
