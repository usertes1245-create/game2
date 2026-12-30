// Население — в миллионах, приблизительно
const DATA={
"Европа":"al:Тирана:2.7|ad:Андорра-ла-Велья:0.08|at:Вена:9.1|by:Минск:9.1|be:Брюссель:11.8|ba:Сараево:3.2|bg:София:6.4|hr:Загреб:3.9|cz:Прага:10.9|dk:Копенгаген:6|ee:Таллин:1.4|fi:Хельсинки:5.6|fr:Париж:68|de:Берлин:84|gr:Афины:10.4|hu:Будапешт:9.6|is:Рейкьявик:0.39|ie:Дублин:5.3|it:Рим:59|lv:Рига:1.9|li:Вадуц:0.04|lt:Вильнюс:2.9|lu:Люксембург:0.67|mt:Валлетта:0.56|md:Кишинёв:2.4|mc:Монако:0.04|me:Подгорица:0.62|nl:Амстердам:18|mk:Скопье:1.8|no:Осло:5.6|pl:Варшава:37|pt:Лиссабон:10.6|ro:Бухарест:19|ru:Москва:146|sm:Сан-Марино:0.03|rs:Белград:6.6|sk:Братислава:5.4|si:Любляна:2.1|es:Мадрид:49|se:Стокгольм:10.6|ch:Берн:9|ua:Киев:38|gb:Лондон:69|va:Ватикан:0.001|xk:Приштина:1.6",
"Азия":"af:Кабул:42|am:Ереван:3|az:Баку:10.2|bh:Манама:1.6|bd:Дакка:173|bt:Тхимпху:0.79|bn:Бандар-Сери-Бегаван:0.46|kh:Пномпень:17.6|cn:Пекин:1409|cy:Никосия:1.3|ge:Тбилиси:3.7|in:Нью-Дели:1450|id:Джакарта:283|ir:Тегеран:91|iq:Багдад:46|il:Иерусалим:10|jp:Токио:124|jo:Амман:11.5|kz:Астана:20|kw:Эль-Кувейт:4.9|kg:Бишкек:7.2|la:Вьентьян:7.7|lb:Бейрут:5.8|my:Куала-Лумпур:34|mv:Мале:0.52|mn:Улан-Батор:3.5|mm:Нейпьидо:54|np:Катманду:30|kp:Пхеньян:26|om:Маскат:5.3|pk:Исламабад:251|ps:Рамалла:5.5|ph:Манила:116|qa:Доха:3|sa:Эр-Рияд:35|sg:Сингапур:6|kr:Сеул:52|lk:Шри-Джаяварденепура-Котте:22|sy:Дамаск:24|tw:Тайбэй:23|tj:Душанбе:10.3|th:Бангкок:72|tl:Дили:1.4|tr:Анкара:85|tm:Ашхабад:7.5|ae:Абу-Даби:11|uz:Ташкент:37|vn:Ханой:101|ye:Сана:40",
"Африка":"dz:Алжир:46|ao:Луанда:37|bj:Порто-Ново:14|bw:Габороне:2.5|bf:Уагадугу:23|bi:Гитега:14|cv:Прая:0.52|cm:Яунде:29|cf:Банги:5.3|td:Нджамена:20|km:Морони:0.87|cg:Браззавиль:6.3|cd:Киншаса:109|ci:Ямусукро:32|dj:Джибути:1.2|eg:Каир:116|gq:Малабо:1.9|er:Асмэра:3.5|sz:Мбабане:1.2|et:Аддис-Абеба:132|ga:Либревиль:2.5|gm:Банжул:2.8|gh:Аккра:34|gn:Конакри:15|gw:Бисау:2.2|ke:Найроби:56|ls:Масеру:2.3|lr:Монровия:5.6|ly:Триполи:7.4|mg:Антананариву:32|mw:Лилонгве:22|ml:Бамако:24|mr:Нуакшот:5.2|mu:Порт-Луи:1.3|ma:Рабат:38|mz:Мапуту:35|na:Виндхук:3|ne:Ниамей:27|ng:Абуджа:233|rw:Кигали:14|st:Сан-Томе:0.23|sn:Дакар:18|sc:Виктория:0.12|sl:Фритаун:8.6|so:Могадишо:19|za:Претория:63|ss:Джуба:12|sd:Хартум:50|tz:Додома:69|tg:Ломе:9.5|tn:Тунис:12|ug:Кампала:50|zm:Лусака:21|zw:Хараре:17",
"Северная Америка":"ag:Сент-Джонс:0.09|bs:Нассау:0.4|bb:Бриджтаун:0.28|bz:Бельмопан:0.42|ca:Оттава:41|cr:Сан-Хосе:5.1|cu:Гавана:11|dm:Розо:0.07|do:Санто-Доминго:11.4|sv:Сан-Сальвадор:6.3|gd:Сент-Джорджес:0.12|gt:Гватемала:18|ht:Порт-о-Пренс:11.8|hn:Тегусигальпа:10.8|jm:Кингстон:2.8|mx:Мехико:131|ni:Манагуа:6.9|pa:Панама:4.5|kn:Бастер:0.05|lc:Кастри:0.18|vc:Кингстаун:0.1|tt:Порт-оф-Спейн:1.4|us:Вашингтон:340",
"Южная Америка":"ar:Буэнос-Айрес:46|bo:Сукре:12.4|br:Бразилиа:212|cl:Сантьяго:19.8|co:Богота:53|ec:Кито:18|gy:Джорджтаун:0.83|py:Асунсьон:6.9|pe:Лима:34|sr:Парамарибо:0.63|uy:Монтевидео:3.4|ve:Каракас:28",
"Океания":"au:Канберра:27|fj:Сува:0.93|ki:Южная Тарава:0.13|mh:Маджуро:0.04|fm:Паликир:0.11|nr:Ярен:0.012|nz:Веллингтон:5.3|pw:Нгерулмуд:0.018|pg:Порт-Морсби:10.6|ws:Апиа:0.22|sb:Хониара:0.82|to:Нукуалофа:0.1|tv:Фунафути:0.01|vu:Порт-Вила:0.33"};
const C={};for(const k in DATA)for(const s of DATA[k].split("|")){const[c,cap,p]=s.split(":");C[c]={cap,p:+p,cont:k}}
const CODES=Object.keys(C),TYPES=["capital","continent","population","flag"],TIME=40000;
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,x)=>shuf([...new Set(a)].filter(v=>v!==x)).slice(0,3);
const fmt=m=>m>=1000?+(m/1000).toFixed(1)+" млрд":m>=1?+m.toFixed(m<10?1:0)+" млн":Math.round(m*1000)+" тыс.";
function make(code,type){
  const c=C[code];let right,wrong;
  if(type==="capital"){right=c.cap;let pool=CODES.filter(k=>C[k].cont===c.cont).map(k=>C[k].cap);wrong=pick(pool,right)}
  else if(type==="continent"){right=c.cont;wrong=pick(Object.keys(DATA),right)}
  else if(type==="population"){right="≈ "+fmt(c.p);wrong=pick([.2,.4,2.5,5].map(x=>"≈ "+fmt(c.p*x)),right)}
  else{right=code;const twin={id:"mc",mc:"id",td:"ro",ro:"td"}[code];wrong=pick(CODES.filter(k=>k!==twin),code)}
  const options=shuf([right,...wrong]);
  return{type,code,options,correct:options.indexOf(right)};
}
export default{
  fetch(req,env){
    const url=new URL(req.url),room=url.searchParams.get("room");
    if(url.pathname==="/data")return Response.json(C,{headers:{"access-control-allow-origin":"*"}});
    if(!/^\d{5}$/.test(room)||req.headers.get("Upgrade")!=="websocket")return new Response("Quiz server OK");
    return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(req);
  }
};
export class Room{
  constructor(){this.players=new Map();this.socks=new Map();this.host=null;this.phase="lobby";this.used=[];this.n=0}
  async fetch(req){
    const u=new URL(req.url).searchParams,id=u.get("id"),name=(u.get("name")||"").trim().slice(0,16);
    const[client,ws]=Object.values(new WebSocketPair());ws.accept();
    const fail=e=>{ws.send(JSON.stringify({error:e}));ws.close(1000);return new Response(null,{status:101,webSocket:client})};
    if(!id)return fail("Нет идентификатора");
    if(u.get("host")){if(this.host&&this.host!==id)return fail("busy");this.host=id}
    else{
      if(!this.host)return fail("Игра с таким кодом не найдена");
      if(!this.players.has(id)){
        if(!name)return fail("Введите имя");
        if(this.players.size>=60)return fail("Комната заполнена");
        this.players.set(id,{name,score:0,gain:0,prev:0});
      }
    }
    this.socks.set(id,ws);
    ws.addEventListener("message",e=>{try{this.on(id,JSON.parse(e.data))}catch{}});
    const bye=()=>{if(this.socks.get(id)===ws){this.socks.delete(id);this.check();this.send()}};
    ws.addEventListener("close",bye);ws.addEventListener("error",bye);
    this.send();
    return new Response(null,{status:101,webSocket:client});
  }
  on(id,m){
    if(m.a==="leave"){
      if(id===this.host){
        clearTimeout(this.timer);
        for(const[k,ws]of this.socks)if(k!==id){ws.send(JSON.stringify({error:"Ведущий закрыл игру"}));ws.close(1000)}
        this.players.clear();this.socks.clear();this.host=this.q=null;this.phase="lobby";this.used=[];
      }else{this.players.delete(id);this.socks.delete(id);this.check();this.send()}
      return;
    }
    if(id===this.host&&m.a==="cancel"&&this.phase==="q"){clearTimeout(this.timer);this.used.pop();this.phase="pick"}
    if(id===this.host){
      if(m.a==="start"&&this.players.size)this.phase="pick";
      if(m.a==="ask"&&this.phase==="pick"&&C[m.code]){
        const type=TYPES.includes(m.type)?m.type:TYPES[Math.random()*4|0];
        this.q=make(m.code,type);this.q.n=++this.n;this.q.end=Date.now()+TIME;
        this.used.push(m.code);this.phase="q";
        for(const p of this.players.values()){delete p.ans;p.gain=0}
        this.timer=setTimeout(()=>{this.reveal();this.send()},TIME);
      }
      if(m.a==="reveal")this.reveal();
      if(m.a==="next"&&this.phase==="reveal")this.phase="pick";
      if(m.a==="end")this.phase="end";
      if(m.a==="again"){this.phase="lobby";this.used=[];for(const p of this.players.values())p.score=p.gain=p.prev=0}
    }else{
      const p=this.players.get(id);
      if(m.a==="answer"&&this.phase==="q"&&p&&p.ans===undefined&&[0,1,2,3].includes(m.i)){
        p.ans=m.i;p.left=Math.max(0,this.q.end-Date.now());this.check();
      }
    }
    this.send();
  }
  check(){
    const on=[...this.players].filter(([id])=>this.socks.has(id));
    if(this.phase==="q"&&on.length&&on.every(([,p])=>p.ans!==undefined))this.reveal();
  }
  reveal(){
    if(this.phase!=="q")return;
    clearTimeout(this.timer);this.phase="reveal";
    for(const p of this.players.values()){
      p.prev=p.score;
      p.gain=p.ans===this.q.correct?100+Math.round(50*p.left/TIME):0;
      p.score+=p.gain;
    }
  }
  send(){
    const open=this.phase!=="q";
    for(const[id,ws]of this.socks){
      const host=id===this.host,q=this.q;
      const players=[...this.players].map(([pid,p])=>({id:pid,name:p.name,score:p.score,prev:p.prev,gain:p.gain,
        answered:p.ans!==undefined,online:this.socks.has(pid),ans:host||open||pid===id?p.ans:undefined}));
      try{ws.send(JSON.stringify({phase:this.phase,host,me:id,players,used:this.used,
        codes:host?CODES:undefined,
        q:q&&{n:q.n,type:q.type,code:q.code,options:q.options,left:Math.max(0,q.end-Date.now()),correct:open?q.correct:undefined}}))}catch{}
    }
  }
}
