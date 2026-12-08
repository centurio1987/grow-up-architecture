type Op = { readonly kind: string; readonly pos: number; readonly ch: string; readonly who: string; readonly cseq: number };
type Ev = { at: number; n: number; run: () => void };

class VirtualClock {
  private queue: Ev[] = [];
  private n = 0;
  now = 0;
  at(t: number, run: () => void): void { this.queue.push({ at: t, n: this.n++, run }); }
  runAll(): void {
    for (let e = this.poll(); e !== undefined; e = this.poll()) {
      this.now = e.at;
      e.run();
    }
  }
  private poll(): Ev | undefined {
    this.queue.sort((x, y) => x.at - y.at || x.n - y.n);
    return this.queue.shift();
  }
}

class Client {
  base = 0;
  cseq = 0;
  messages = 0;
  online = true;
  sent: Op[] = [];
  pending: Op[] = [];
  readonly typed = new Map<number, number>();
  constructor(readonly name: string, readonly delay: number, public doc: string) {}
}

class DocServer {
  seq = 0;
  stopFrom = -1;
  stopTo = -1;
  dropped = false;
  readonly hist: Op[] = [];
  clients: Client[] = [];
  constructor(readonly name: string, public doc: string) {}
}

const LOGW = 5;
const WRITE_AT = 0;
const ACK_AT = LOGW;
const SNAP = 3;
const out = (s: string): void => console.log(s);
const edits = (n: number): string => n + (n === 1 ? " edit" : " edits");
const moved = (o: Op, pos: number): Op => ({ ...o, pos });
// 위치가 문서 끝을 넘으면 끝으로 줄인다(틀어진 위치를 받아도 멈추지 않고 그 결과를 보이려고).
function apply(d: string, o: Op): string {
  const p = Math.min(o.pos, d.length);
  if (o.kind === "i") return d.slice(0, p) + o.ch + d.slice(p);
  if (o.kind === "d" && p < d.length) return d.slice(0, p) + d.slice(p + 1);
  return d;
}
// a 를, 먼저 적용된 b 뒤에 오도록 옮긴다. 같은 자리 넣기는 클라이언트 ID 가 작은 쪽이 왼쪽.
function transform(a: Op, b: Op): Op {
  if (a.kind === "n" || b.kind === "n") return a;
  if (a.kind === "i" && b.kind === "i") return b.pos < a.pos || (b.pos === a.pos && b.who < a.who) ? moved(a, a.pos + 1) : a;
  if (a.kind === "i") return b.pos < a.pos ? moved(a, a.pos - 1) : a;
  if (b.kind === "i") return b.pos <= a.pos ? moved(a, a.pos + 1) : a;
  if (b.pos < a.pos) return moved(a, a.pos - 1);
  return b.pos === a.pos ? { kind: "n", pos: 0, ch: " ", who: a.who, cseq: a.cseq } : a;
}

class CollaborativeEditing {
  readonly clock = new VirtualClock();
  readonly log = new Map<number, Op>();
  snapSeq = 0;
  transforms = 0;
  slowest = 0;
  seen = 0;
  snapDoc: string;
  readonly cs: Client[] = [];
  owner: DocServer;
  constructor(readonly ot: boolean, readonly loud: number, readonly init: string, delays: number[]) {
    this.snapDoc = init;
    this.owner = new DocServer("S1", init);
    delays.forEach((d, i) => this.cs.push(new Client(String.fromCharCode(65 + i), d, init)));
    this.owner.clients.push(...this.cs);
  }
  say(level: number, s: string): void { if (this.loud >= level) out(`t=${this.clock.now}ms ${s}`); }
  // 목록 l 의 편집을 h 에 맞춰 옮기고, h 를 목록 전체 뒤로 옮겨 돌려준다.
  pass(l: Op[], h: Op): Op {
    for (let i = 0; this.ot && i < l.length; i++) {
      const m = l[i]!;
      l[i] = transform(m, h);
      h = transform(h, m);
    }
    return h;
  }
  // 멈춘 문서 서버에 온 일은 다시 움직일 때까지 미룬다.
  later(s: DocServer, r: () => void): boolean {
    if (this.clock.now < s.stopFrom || this.clock.now >= s.stopTo) return false;
    this.clock.at(s.stopTo, r);
    return true;
  }
  edit(c: Client, kind: string, pos: number, ch: string): void {
    const o: Op = { kind, pos: Math.min(pos, c.doc.length - (kind === "d" ? 1 : 0)), ch, who: c.name, cseq: ++c.cseq };
    c.doc = apply(c.doc, o);
    c.pending.push(o);
    c.typed.set(o.cseq, this.clock.now);
    const k = this.flush(c);
    const then = !c.online ? "offline" : k > 0 ? `sends it (base ${c.base})` : "keeps it, an edit is not confirmed yet";
    this.say(2, `${c.name}: ${kind === "i" ? "types " + ch : "deletes"} at ${o.pos}, screen '${c.doc}', ${then}`);
  }
  // 확정 알림을 기다리는 편집이 없을 때만, 쌓아 둔 편집을 모두 한 메시지로 보낸다.
  flush(c: Client): number {
    if (!c.online || c.sent.length > 0 || c.pending.length === 0) return 0;
    const k = c.pending.length;
    const batch = c.pending.slice(0, k);
    c.sent.push(...batch);
    c.pending = c.pending.slice(k);
    this.send(c, batch, false);
    return k;
  }
  // 다시 맞춘다: 보낸 편집과 쌓아 둔 편집을 클라이언트 순번 그대로 한 메시지로 보낸다.
  resync(c: Client): void {
    c.sent.push(...c.pending);
    c.pending = [];
    this.say(1, `${c.name}: connects to ${this.owner.name}, sends ${edits(c.sent.length)} not confirmed yet in 1 message (base ${c.base})`);
    this.send(c, [...c.sent], true);
  }
  send(c: Client, ops: Op[], resync: boolean): void {
    const base = c.base;
    c.messages++;
    this.clock.at(this.clock.now + c.delay, () => this.arrive(this.owner, c, base, ops, resync));
  }
  arrive(s: DocServer, c: Client, base: number, ops: Op[], resync: boolean): void {
    if (this.later(s, () => this.arrive(s, c, base, ops, resync)) || s.dropped) return;
    if (resync) s.clients = s.clients.filter((d) => d !== c);
    const list = [...ops];
    let dup = 0;
    let behind = 0;
    for (let q = base + 1; q <= s.seq; q++) {
      const h = s.hist[q - 1]!;
      if (list.length > 0 && h.who === c.name && h.cseq === list[0]!.cseq) {
        list.shift();
        dup++;
        continue;
      }
      this.transforms += this.ot ? list.length : 0;
      behind++;
      this.pass(list, h);
    }
    const first = s.seq + 1;
    for (const o of list) {
      s.doc = apply(s.doc, o);
      s.hist.push(o);
      s.seq++;
    }
    const last = s.seq;
    const after = s.doc;
    const note = dup > 0 ? `, ${edits(dup)} already in the edit log as (${c.name}, ${ops[0]!.cseq}), not applied again` : "";
    const past = behind > 0 && list.length > 0 ? `, moved past ${edits(behind)} confirmed after the base` : "";
    this.say(1, `${s.name}: ${edits(ops.length)} from ${c.name} (base ${base})${note}${past}${list.length === 0 ? "" : `, server seq ${first}${last > first ? "-" + last : ""}`}`);
    this.clock.at(this.clock.now + WRITE_AT, () => this.write(s, first, list, after));
    this.clock.at(this.clock.now + ACK_AT, () => this.confirm(s, c, base, first, last, resync));
  }
  // 편집 기록 저장소: (문서 ID, 서버 순번) 고유 키. 이미 있는 키가 하나라도 있으면 그 쓰기 전체를 거절한다.
  write(s: DocServer, first: number, list: Op[], after: string): void {
    if (this.later(s, () => this.write(s, first, list, after))) return;
    if (list.some((_, i) => this.log.has(first + i))) {
      s.dropped = true;
      this.say(0, `${s.name}: writing server seq ${first} is refused, the key is already in the edit log, ${s.name} drops the document`);
      return;
    }
    list.forEach((o, i) => this.log.set(first + i, o));
    const last = first + list.length - 1;
    if (Math.floor(last / SNAP) > Math.floor(this.snapSeq / SNAP)) {
      this.snapSeq = last;
      this.snapDoc = after;
    }
  }
  // 기록에 적은 뒤에: 보낸 쪽에 확정 알림, 나머지에 방송. 다시 맞추는 쪽에는 놓친 편집을 먼저 차례대로 보낸 뒤 방송 대상에 넣는다.
  confirm(s: DocServer, c: Client, base: number, first: number, last: number, resync: boolean): void {
    if (this.later(s, () => this.confirm(s, c, base, first, last, resync)) || s.dropped || this.owner !== s) return;
    for (let q = resync ? base + 1 : first; q < first; q++) this.deliver(c, q, 1, s.hist[q - 1]!);
    if (last >= first) this.deliver(c, first, last - first + 1, s.hist[first - 1]!);
    for (const d of s.clients) {
      for (let q = first; d !== c && q <= last; q++) this.deliver(d, q, 1, s.hist[q - 1]!);
    }
    if (resync) s.clients.push(c);
  }
  // 서버 순번 q 부터 n 건을 보낸다. 클라이언트는 기준 순번 바로 다음 편집만 넣고 이미 받은 편집은 버린다.
  deliver(c: Client, q: number, n: number, h: Op): void {
    this.clock.at(this.clock.now + c.delay, () => {
      if (!c.online || q !== c.base + 1) return;
      if (h.who === c.name) this.ack(c, n);
      else this.remote(c, h);
    });
  }
  ack(c: Client, n: number): void {
    c.base += n;
    let took = 0;
    for (let i = 0; i < n && c.sent.length > 0; i++) took = Math.max(took, this.clock.now - c.typed.get(c.sent.shift()!.cseq)!);
    this.slowest = Math.max(this.slowest, took);
    const k = this.flush(c);
    this.say(1, `${c.name}: ${edits(n)} confirmed ${took}ms after typing${k > 0 ? `, sends ${edits(k)} kept meanwhile in 1 message (base ${c.base})` : ""}`);
  }
  remote(c: Client, h: Op): void {
    h = this.pass(c.sent, h);
    h = this.pass(c.pending, h);
    c.doc = apply(c.doc, h);
    c.base++;
    this.seen = Math.max(this.seen, this.clock.now - this.cs[h.who.charCodeAt(0) - 65]!.typed.get(h.cseq)!);
    this.say(2, `${c.name}: screen '${c.doc}'`);
  }
  takeover(name: string): void {
    const s = new DocServer(name, this.snapDoc);
    s.hist.push(...[...this.log.keys()].sort((x, y) => x - y).map((q) => this.log.get(q)!));
    s.seq = this.log.size;
    for (let q = this.snapSeq + 1; q <= s.seq; q++) s.doc = apply(s.doc, this.log.get(q)!);
    this.say(0, `assignment: the document moves to ${name}, which loads the snapshot at server seq ${this.snapSeq} and replays ${edits(s.seq - this.snapSeq)} from the edit log`);
    this.owner = s;
    for (const c of this.cs) if (c.online) this.resync(c);
  }
  script(s: string): void {
    for (const e of s.split(", ")) {
      const f = e.split(" ");
      const c = this.cs[f[1]!.charCodeAt(0) - 65]!;
      this.clock.at(Number(f[0]), () => this.edit(c, f[2]!, Number(f[3]), f[4]!));
    }
  }
  report(label: string): void {
    let replay = this.init;
    for (let q = 1; q <= this.log.size; q++) replay = apply(replay, this.log.get(q)!);
    const kinds = new Set([this.owner.doc, replay]);
    let each = `${label}: server '${this.owner.doc}'`;
    for (const c of this.cs) kinds.add(c.doc);
    for (const c of this.cs) each += `, ${c.name} '${c.doc}'`;
    const same = `${label}: server, ${this.cs.length} copies and the edit log replay (${this.log.size} records) are '${replay}' (1 distinct document)`;
    out(kinds.size === 1 ? same : `${each}, edit log replay '${replay}' (${kinds.size} distinct documents)`);
  }
}

out("-- scenario 1: A types Hi, B sees it and adds !, then A and B type at position 0 at the same moment --");
const w1 = new CollaborativeEditing(true, 2, "", [40, 60]);
w1.script("0 A i 0 H, 50 A i 1 i, 300 B i 2 !, 500 A i 0 >, 500 B i 0 #");
w1.clock.runAll();
w1.report("result");
out("-- scenario 2: five people change one sentence at the same time, 8 edits each 120ms apart, 40 edits --");
for (const ot of [true, false]) {
  const w = new CollaborativeEditing(ot, 0, "hello world", [40, 80, 120, 160, 200]);
  let s = 7;
  for (let k = 0; k < 40; k++) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    const r = s >> 16;
    const c = w.cs[k % 5]!;
    w.clock.at(Math.floor(k / 5) * 120, () => w.edit(c, r % 3 === 0 ? "d" : "i", r % 12, c.name));
  }
  w.clock.runAll();
  let sent = 0;
  for (const c of w.cs) sent += c.messages;
  if (ot) out(`ot: 40 edits went in ${sent} messages, the server transformed ${w.transforms} times, each edit was confirmed at most ${w.slowest}ms and on every other screen at most ${w.seen}ms after typing`);
  w.report(ot ? "ot" : "no transform");
}
out("-- scenario 3: C goes offline, doc server S1 stops after writing A's edit and before confirming it, S2 takes over --");
const w = new CollaborativeEditing(true, 1, "draft", [40, 50, 70]);
const c = w.cs[2]!;
w.owner.stopFrom = 2_042;
w.owner.stopTo = 15_000;
w.script("100 A i 0 >, 200 B d 1 -, 600 C i 0 #, 800 C d 1 -, 1000 C i 5 !, 1500 B i 1 c, 2000 A i 6 e, 2030 A i 7 d, 2100 B i 6 ?");
w.clock.at(400, () => (c.online = false));
w.clock.at(2_042, () => w.say(0, "S1: stops before the confirmation of server seq 4 goes out"));
w.clock.at(12_000, () => w.takeover("S2"));
w.clock.at(20_000, () => {
  c.online = true;
  w.resync(c);
});
w.clock.runAll();
w.report("result");
