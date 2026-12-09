import QUESTIONS from './server/questions.json';

const TOTAL = 30, REVEAL_MS = 4500, BOARD_MS = 8000, INTRO_MS = 3000, MAX_PLAYERS = 50;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default {
  fetch(req, env) {
    const url = new URL(req.url);
    const code = url.searchParams.get('code') || '';
    if (url.pathname !== '/ws' || !/^\d{6}$/.test(code)) return new Response('Not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected websocket', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
  }
};

export class Room {
  constructor() { this.reset(); }
  reset() { clearTimeout(this.timer); clearTimeout(this.hostTimer); this.players = new Map(); this.phase = 'lobby'; this.host = null; this.seconds = 20; this.nextId = 1; }

  fetch() {
    const [client, ws] = Object.values(new WebSocketPair());
    ws.accept();
    this.connect(ws);
    return new Response(null, { status: 101, webSocket: client });
  }

  connect(ws) {
    let p = null;
    ws.addEventListener('message', e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (!m) return;
      if (m.t === 'hello') { if (!p) p = this.join(ws, m); }
      else if (p && p.ws === ws) this.action(p, m);
    });
    const gone = () => { if (p && p.ws === ws) this.leave(p); };
    ws.addEventListener('close', gone);
    ws.addEventListener('error', gone);
  }

  send(ws, m) { try { ws?.send(JSON.stringify(m)); } catch {} }

  join(ws, m) {
    const fail = text => { this.send(ws, { t: 'error', text }); ws.close(1000); return null; };
    const pid = String(m.pid || '').slice(0, 40);
    if (!pid) return fail('Ошибка входа, обновите страницу');
    let p = this.host?.pid === pid ? this.host : this.players.get(pid);
    if (!p) {
      if (m.create) {
        if (this.host) return fail('Этот код занят, создайте комнату ещё раз');
        p = this.host = { pid, isHost: true };
      } else {
        if (!this.host) return fail('Комната не найдена. Проверьте код');
        if (this.phase !== 'lobby') return fail('Игра уже началась');
        if (this.players.size >= MAX_PLAYERS) return fail('Комната заполнена');
        const av = Array.from({ length: 5 }, (_, i) => Math.abs(parseInt(m.avatar?.[i]) || 0) % 8);
        p = { pid, id: this.nextId++, name: String(m.name || '').trim().slice(0, 16) || 'Игрок', av, score: 0, streak: 0 };
        this.players.set(pid, p);
      }
    } else if (p.ws && p.ws !== ws) p.ws.close(1000);
    if (p.isHost) clearTimeout(this.hostTimer);
    p.ws = ws;
    this.broadcast();
    return p;
  }

  online() { return [...this.players.values()].filter(x => x.ws); }

  allAnswered() { const on = this.online(); return on.length > 0 && on.every(x => x.answer != null); }

  leave(p) {
    p.ws = null;
    if (p.isHost) {
      // 30 секунд на переподключение ведущего, затем комната закрывается
      this.hostTimer = setTimeout(() => {
        for (const x of this.online()) { this.send(x.ws, { t: 'error', text: 'Ведущий вышел, комната закрыта' }); x.ws.close(1000); }
        this.reset();
      }, 30000);
      return;
    }
    if (this.phase === 'lobby' || this.phase === 'end') this.players.delete(p.pid);
    if (this.phase === 'question' && this.allAnswered()) return this.reveal();
    this.broadcast();
  }

  action(p, m) {
    const host = !!p.isHost;
    if (!host && ['start', 'again', 'skip'].includes(m.t)) return;
    if (host && ['answer', 'half'].includes(m.t)) return;
    if (m.t === 'skip' && ['reveal', 'board'].includes(this.phase)) this.next();
    else if (m.t === 'start' && host && this.phase === 'lobby' && this.players.size) {
      this.seconds = m.seconds === 15 ? 15 : 20;
      this.deck = shuffle([...QUESTIONS]).slice(0, TOTAL).map(q => {
        const o = shuffle(q.o.map((text, i) => ({ text, ok: i === q.c })));
        return { q: q.q, o: o.map(x => x.text), c: o.findIndex(x => x.ok) };
      });
      for (const x of this.players.values()) Object.assign(x, { score: 0, streak: 0, half: false });
      this.index = -1;
      this.next();
    } else if (m.t === 'answer' && this.phase === 'question' && p.answer == null && Number.isInteger(m.i) && m.i >= 0 && m.i < 5) {
      p.answer = m.i;
      p.left = Math.max(0, this.deadline - Date.now());
      if (this.allAnswered()) this.reveal();
      else this.broadcast();
    } else if (m.t === 'half' && this.phase === 'question' && !p.half && p.answer == null) {
      p.half = true;
      p.hidden = shuffle([0, 1, 2, 3, 4].filter(i => i !== this.deck[this.index].c)).slice(0, 2);
      this.broadcast();
    } else if (m.t === 'react' && ['👍', '🔥', '😂', '😱'].includes(m.e) && Date.now() - (p.last || 0) > 800) {
      p.last = Date.now();
      for (const x of [this.host, ...this.players.values()]) this.send(x?.ws, { t: 'react', e: m.e });
    } else if (m.t === 'again' && host && this.phase === 'end') {
      this.phase = 'lobby';
      for (const x of this.players.values()) { x.score = 0; x.gain = 0; if (!x.ws) this.players.delete(x.pid); }
      this.broadcast();
    }
  }

  next() {
    clearTimeout(this.timer);
    if (++this.index >= this.deck.length) {
      this.phase = 'end';
      return this.broadcast();
    }
    const n = this.index + 1;
    this.kind = n % 7 === 0 ? 'bolt' : n % 5 === 0 ? 'double' : '';
    this.dur = this.kind === 'bolt' ? 10 : this.seconds;
    this.fastest = null;
    for (const x of this.players.values()) Object.assign(x, { answer: null, hidden: null, gain: 0 });
    this.phase = 'intro';
    this.timer = setTimeout(() => this.ask(), INTRO_MS);
    this.broadcast();
  }

  ask() {
    this.phase = 'question';
    this.deadline = Date.now() + this.dur * 1000;
    this.timer = setTimeout(() => this.reveal(), this.dur * 1000);
    this.broadcast();
  }

  // Очки: 500 + до 500 за скорость + бонус за серию. Особые раунды — x2.
  reveal() {
    if (this.phase !== 'question') return;
    clearTimeout(this.timer);
    this.phase = 'reveal';
    const q = this.deck[this.index], mult = this.kind ? 2 : 1;
    let best = -1;
    for (const p of this.players.values()) {
      if (p.answer === q.c) {
        p.streak++;
        p.gain = (500 + Math.round(500 * p.left / (this.dur * 1000)) + Math.min(p.streak - 1, 5) * 100) * mult;
        p.score += p.gain;
        if (p.left > best) { best = p.left; this.fastest = p.name; }
      } else p.streak = 0;
    }
    this.timer = setTimeout(() => this.showBoard(), REVEAL_MS);
    this.broadcast();
  }

  showBoard() {
    this.phase = 'board';
    this.timer = setTimeout(() => this.next(), BOARD_MS);
    this.broadcast();
  }

  broadcast() {
    const list = [...this.players.values()].sort((a, b) => b.score - a.score);
    const players = list.map(p => ({ id: p.id, name: p.name, av: p.av, score: p.score, gain: p.gain || 0, done: p.answer != null, online: !!p.ws }));
    const q = this.deck?.[this.index];
    for (const p of [this.host, ...list]) {
      if (!p?.ws) continue;
      const m = { t: 'state', phase: this.phase, players, you: p.id, host: !!p.isHost };
      if (!['lobby', 'end'].includes(this.phase)) Object.assign(m, {
        n: this.index + 1, total: this.deck.length, q: q.q, o: q.o, kind: this.kind,
        ms: Math.max(0, this.deadline - Date.now()), seconds: this.dur,
        answer: p.answer, hidden: p.hidden, half: p.half
      });
      if (this.phase === 'reveal' || this.phase === 'board') Object.assign(m, { correct: q.c, fastest: this.fastest, gain: p.gain, streak: p.streak, picks: q.o.map((_, i) => list.filter(x => x.answer === i).length) });
      this.send(p.ws, m);
    }
  }
}
