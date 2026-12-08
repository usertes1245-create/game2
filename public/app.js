const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = (k, v) => v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v);
const pid = store('pid') || Math.random().toString(36).slice(2) + Date.now().toString(36);
store('pid', pid);

// ---------- Персонаж (SVG) ----------
const COLORS = ['#ff3d81','#3df5d0','#ffd23f','#6c8cff','#ff8a3d','#9be15d','#c77dff','#f4f4f4'];
const PARTS = ['Тело', 'Цвет', 'Глаза', 'Рот', 'Шапка'];
const BODY = ['<circle cx="50" cy="58" r="36"/>','<rect x="16" y="24" width="68" height="70" rx="18"/>','<path d="M50 18 90 92H10Z"/>','<path d="M50 20 86 40V78L50 96 14 78V40Z"/>','<path d="M18 94V52a32 32 0 0 1 64 0v42l-11-9-10 9-11-9-11 9-10-9Z"/>','<ellipse cx="50" cy="60" rx="43" ry="30"/>','<ellipse cx="50" cy="57" rx="27" ry="40"/>','<path d="M50 22C95 10 95 70 80 85S20 105 14 72 20 30 50 22Z"/>'];
const eye = (x, r = 8) => `<circle cx="${x}" cy="52" r="${r}" fill="#fff"/><circle cx="${x}" cy="53" r="${r / 2}"/>`;
const line = d => `<path d="${d}" fill="none" stroke="#20104f" stroke-width="4" stroke-linecap="round"/>`;
const EYES = [eye(38)+eye(62), eye(50,13), eye(38,11)+eye(62,6), line('M32 54q6-9 12 0M56 54q6-9 12 0'), line('M32 48l12 6M68 48l-12 6'), eye(34,6)+eye(50,6)+eye(66,6), line('M32 46h14v12H32zM54 46h14v12H54zM46 50h8'), line('M33 47l10 10M43 47 33 57M57 47l10 10M67 47 57 57')];
const MOUTH = [line('M38 70q12 12 24 0'), '<path d="M36 68h28q-14 24-28 0Z"/>', line('M40 74h20'), '<circle cx="50" cy="74" r="7"/>', line('M38 78q12-12 24 0'), line('M36 71l7 7 7-7 7 7 7-7'), line('M38 70q12 10 24 0')+'<path d="M46 75h10v8q-5 7-10 0Z" fill="#ff5d73"/>', line('M40 72q6 8 10 0 4 8 10 0')];
const HAT = ['', '<path d="M30 28 34 6l10 12 6-16 6 16 10-12 4 22Z" fill="#ffd23f"/>', '<path d="M32 30 50 0l18 30Z" fill="#6c8cff"/>', '<path d="M30 28h40v-6H62V4H38v18h-8Z" fill="#222"/>', '<path d="M28 30a22 18 0 0 1 44 0h18v6H28Z" fill="#e5383b"/>', line('M50 26V8')+'<circle cx="50" cy="8" r="7" fill="#3df5d0"/>', '<path d="M50 24 24 10v28ZM50 24l26-14v28Z" fill="#ff3d81"/>', '<ellipse cx="50" cy="9" rx="24" ry="7" fill="none" stroke="#ffd23f" stroke-width="5"/>'];
const avatar = a => `<svg class="av" viewBox="0 0 100 100" fill="#20104f" aria-hidden="true"><g fill="${COLORS[a[1]]}">${BODY[a[0]]}</g>${EYES[a[2]]}${MOUTH[a[3]]}${HAT[a[4]]}</svg>`;

// ---------- Звук и музыка (без файлов) ----------
let ctx, muted = false, beat = 0, mode = 'lobby';
function tone(f, dur = .15, type = 'square', vol = .06, delay = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
const tune = notes => notes.forEach((f, i) => tone(f, .3, 'triangle', .12, i * .14));
setInterval(() => {
  const m = mode === 'question' ? [220,0,220,262,0,294,262,0] : [262,330,392,330,349,440,392,294];
  const f = m[beat++ % 8];
  if (f && mode !== 'end') tone(f, .2, 'triangle', .035);
  if (beat % 2) tone(mode === 'question' ? 55 : 98, .18, 'sine', .08);
}, 260);
addEventListener('pointerdown', () => { ctx ||= new AudioContext(); ctx.resume(); });
$('#mute').onclick = e => { muted = !muted; e.target.textContent = muted ? '🔇' : '🔊'; };

// ---------- Конфетти ----------
function confetti() {
  const c = $('#fx'), g = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const bits = Array.from({ length: 220 }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height, v: 2 + Math.random() * 4, c: COLORS[i % 7] }));
  let frame = 0;
  (function draw() {
    g.clearRect(0, 0, c.width, c.height);
    if (++frame > 500) return;
    for (const b of bits) { b.y += b.v; b.x += Math.sin((frame + b.v * 20) / 20); g.fillStyle = b.c; g.fillRect(b.x, b.y, 8, 5 + 8 * Math.abs(Math.sin(frame / 8 + b.v))); }
    requestAnimationFrame(draw);
  })();
}

// ---------- Сеть ----------
let ws, S, seen = '', code, av, seconds = 20;
try { av = JSON.parse(store('av')); } catch {}
av ||= Array.from({ length: 5 }, () => Math.random() * 8 | 0);
const send = m => ws?.readyState === 1 && ws.send(JSON.stringify(m));

function connect(create) {
  const name = store('name');
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?code=${code}`);
  ws.onopen = () => send({ t: 'hello', pid, name, avatar: av, create });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'react') return float(m.e);
    if (m.t === 'error') { ws.onclose = null; store('code', ''); return home(m.text); }
    S = m; store('code', code); render();
  };
  ws.onclose = () => { app.innerHTML = '<h2>Связь потеряна. Переподключаемся…</h2>'; seen = ''; setTimeout(() => connect(false), 1500); };
}

function float(e) {
  const d = document.createElement('div');
  d.className = 'float'; d.textContent = e; d.style.left = Math.random() * 85 + '%';
  document.body.append(d); setTimeout(() => d.remove(), 2000);
}

// ---------- Экраны ----------
function home(error = '') {
  mode = 'lobby';
  app.innerHTML = `<h1>Квиз-арена</h1><div class="big" id="me">${avatar(av)}</div>
    <div class="row">${PARTS.map((p, i) => `<button data-part="${i}">${p} ⟳</button>`).join('')}<button id="rnd">🎲</button></div>
    <input id="name" maxlength="16" placeholder="Ваш ник" value="${esc(store('name') || '')}">
    <input id="code" maxlength="6" inputmode="numeric" placeholder="Код комнаты (6 цифр)" value="${esc(new URLSearchParams(location.search).get('code') || '')}">
    <button id="join">Войти в игру</button><button id="create">Создать комнату (ведущий)</button><h2 role="alert">${esc(error)}</h2>`;
  const redraw = () => { $('#me').innerHTML = avatar(av); store('av', JSON.stringify(av)); tone(500 + Math.random() * 300); };
  app.querySelectorAll('[data-part]').forEach(b => b.onclick = () => { const i = +b.dataset.part; av[i] = (av[i] + 1) % 8; redraw(); });
  $('#rnd').onclick = () => { av = av.map(() => Math.random() * 8 | 0); redraw(); };
  const go = create => {
    const name = $('#name').value.trim();
    code = create ? String(100000 + Math.random() * 900000 | 0) : $('#code').value.trim();
    if ((!create && !name) || !/^\d{6}$/.test(code)) return $('[role=alert]').textContent = !name ? 'Введите ник' : 'Введите 6 цифр кода';
    store('name', name); store('av', JSON.stringify(av)); app.innerHTML = '<h2>Подключаемся…</h2>'; connect(create);
  };
  $('#join').onclick = () => go(false);
  $('#create').onclick = () => go(true);
}

const card = p => `<div class="p">${avatar(p.av)}<div>${esc(p.name)}</div></div>`;
const place = (list, id) => list.findIndex(p => p.id === id);
const table = () => S.players.map((p, i) => `<div class="score ${p.id === S.you ? 'me' : ''}"><span>${i + 1}. ${esc(p.name)}</span><b>${p.score}</b></div>`).join('');

function count(el, from, to) {
  const start = performance.now();
  (function step(now) {
    const k = Math.min(1, Math.max(0, (now - start) / 1200));
    el.textContent = Math.round(from + (to - from) * k);
    if (k < 1) requestAnimationFrame(step);
  })(start);
}

// Сначала старые места, потом счёт растёт и строки переезжают на новые
function board(box) {
  const old = [...S.players].sort((a, b) => (b.score - b.gain) - (a.score - a.gain));
  box.innerHTML = `<div class="board" style="height:${S.players.length * 56}px">${old.map((p, i) => `<div class="rank ${p.id === S.you ? 'me' : ''}" data-id="${p.id}" style="transform:translateY(${i * 56}px)">${avatar(p.av)}<span>${esc(p.name)}</span><em></em><b>${p.score - p.gain}</b></div>`).join('')}</div>`;
  const rows = [...box.querySelectorAll('.rank')];
  setTimeout(() => rows.forEach(row => {
    const p = S.players.find(x => x.id === +row.dataset.id);
    if (!p) return;
    if (p.gain) { row.querySelector('em').textContent = `+${p.gain}`; count(row.querySelector('b'), p.score - p.gain, p.score); tone(880, .1); }
  }), 700);
  setTimeout(() => rows.forEach(row => {
    const id = +row.dataset.id, now = place(S.players, id), up = place(old, id) - now;
    if (now < 0) return;
    row.style.transform = `translateY(${now * 56}px)`;
    if (up > 0) { row.classList.add('up'); row.querySelector('em').textContent += ` ▲${up}`; tune([660, 880]); }
  }), 2200);
}

function render() {
  mode = S.phase;
  const key = S.phase + (S.n || ''), fresh = key !== seen;
  seen = key;
  if (S.phase === 'lobby') {
    app.innerHTML = `<h2>Код комнаты</h2><div class="code">${code}</div><button id="copy">Скопировать ссылку</button>
      <h2>Игроков: ${S.players.length}</h2><div class="row">${S.players.map(card).join('')}</div>
      <p>${['👍','🔥','😂','😱'].map(e => `<button data-e="${e}">${e}</button>`).join('')}</p>
      ${S.host ? `<h2>Вы ведущий и наблюдаете за игрой</h2><button id="time">⏱ ${seconds} секунд</button><button id="start" ${S.players.length ? '' : 'disabled'}>Начать игру</button>` : '<h2>Ждём, когда ведущий начнёт…</h2>'}`;
    $('#copy').onclick = e => { navigator.clipboard.writeText(`${location.origin}/?code=${code}`); e.target.textContent = 'Скопировано'; };
    app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => send({ t: 'react', e: b.dataset.e }));
    if (S.host) {
      $('#time').onclick = () => { seconds = seconds === 20 ? 15 : 20; render(); };
      $('#start').onclick = () => send({ t: 'start', seconds });
    }
  } else if (S.phase === 'question' || S.phase === 'reveal') {
    const reveal = S.phase === 'reveal';
    if (fresh) {
      if (reveal) tune(S.host || S.gain ? [523, 659, 784] : [220, 165]); else tone(660, .3);
      app.innerHTML = `<p>Вопрос ${S.n} из ${S.total} ${S.double ? '<b>🔥 Двойные очки</b>' : ''}</p>
        ${reveal ? '' : `<div class="bar"><i style="animation-duration:${S.ms}ms;width:${S.ms / S.seconds / 10}%"></i></div>`}
        <h2>${esc(S.q)}</h2>${S.o.map((o, i) => `<button class="opt" data-i="${i}">${'ABCDE'[i]}. ${esc(o)}</button>`).join('')}
        <div id="foot"></div>`;
      app.querySelectorAll('.opt').forEach(b => b.onclick = () => send({ t: 'answer', i: +b.dataset.i }));
    }
    app.querySelectorAll('.opt').forEach((b, i) => {
      b.disabled = S.host || reveal || S.answer != null;
      if (reveal && fresh) b.insertAdjacentHTML('beforeend', `<span class="picks">👤 ${S.picks[i]}</span>`);
      b.classList.toggle('mine', S.answer === i);
      b.classList.toggle('right', reveal && S.correct === i);
      b.classList.toggle('gone', !reveal && !!S.hidden?.includes(i));
    });
    if (reveal) {
      if (!fresh) return;
      app.querySelector('.bar')?.remove();
      const rank = place(S.players, S.you) + 1;
      $('#foot').innerHTML = (S.host ? '<h2>Таблица лидеров</h2>' : `<h2 class="gain">${S.gain ? `Верно! +<span id="plus">0</span>${S.streak > 1 ? `, серия ${S.streak} 🔥` : ''}` : S.answer == null ? 'Время вышло' : 'Неверно'}</h2><p>Ваше место: ${rank}</p>`) + '<div id="board"></div>';
      if ($('#plus')) count($('#plus'), 0, S.gain);
      board($('#board'));
      setTimeout(() => $('#foot')?.scrollIntoView({ behavior: 'smooth' }), 500);
    } else {
      if (fresh) scrollTo(0, 0);
      const done = `<p>Ответили: ${S.players.filter(p => p.done).length} из ${S.players.filter(p => p.online).length}</p>`;
      $('#foot').innerHTML = S.host ? `<div class="row">${S.players.map(p => `<div class="p" style="opacity:${p.done ? 1 : .35}">${avatar(p.av)}<div>${esc(p.name)} ${p.done ? '✅' : ''}</div></div>`).join('')}</div>${done}`
        : `<button id="half" ${S.half || S.answer != null ? 'disabled' : ''}>50/50 (один раз за игру)</button>${done}`;
      if ($('#half')) $('#half').onclick = () => send({ t: 'half' });
    }
  } else if (fresh) {
    app.innerHTML = `<h2>Победители</h2><div class="podium">${[1, 0, 2].map(i => { const p = S.players[i]; return p ? `<div class="step s${i + 1}">${avatar(p.av)}<b>${esc(p.name)}</b><p>${p.score}</p><div>${i + 1}</div></div>` : ''; }).join('')}</div>
      ${table()}${S.host ? '<button id="again">Играть ещё раз</button>' : ''}<button id="exit">Выйти</button>`;
    tune([392, 392, 392, 523, 659, 523, 659, 784, 1047]);
    setTimeout(confetti, 2000);
    if (S.host) $('#again').onclick = () => send({ t: 'again' });
    $('#exit').onclick = () => { store('code', ''); ws.onclose = null; ws.close(); seen = ''; home(); };
  }
}

code = store('code');
if (code) connect(false); else home();
