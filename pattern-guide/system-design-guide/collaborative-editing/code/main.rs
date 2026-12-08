use std::collections::{BTreeMap, HashMap, HashSet};

#[derive(Clone, Copy)] struct Op { kind: char, pos: usize, ch: char, who: char, cseq: i64 }
type Job = Box<dyn FnOnce(&mut CollaborativeEditing)>;
struct VirtualClock { queue: Vec<(i64, i64, Job)>, n: i64, now: i64 }
impl VirtualClock {
    fn at(&mut self, t: i64, job: Job) {
        self.queue.push((t, self.n, job));
        self.n += 1;
    }
    fn poll(&mut self) -> Option<(i64, Job)> {
        let i = (0..self.queue.len()).min_by_key(|&i| (self.queue[i].0, self.queue[i].1))?;
        let (t, _, job) = self.queue.swap_remove(i);
        Some((t, job))
    }
}
struct Client { name: char, delay: i64, doc: String, base: usize, cseq: i64, messages: usize, online: bool, sent: Vec<Op>, pending: Vec<Op>, typed: HashMap<i64, i64> }
struct DocServer { name: &'static str, doc: String, seq: usize, stop_from: i64, stop_to: i64, dropped: bool, hist: Vec<Op>, clients: Vec<usize> }

const LOGW: i64 = 5;
const WRITE_AT: i64 = 0;
const ACK_AT: i64 = LOGW;
const SNAP: usize = 3;

fn edits(n: usize) -> String { format!("{} {}", n, if n == 1 { "edit" } else { "edits" }) }
fn moved(o: Op, pos: usize) -> Op { Op { pos, ..o } }
// 위치가 문서 끝을 넘으면 끝으로 줄인다(틀어진 위치를 받아도 멈추지 않고 그 결과를 보이려고).
fn apply(d: &str, o: Op) -> String {
    let p = o.pos.min(d.len());
    match o.kind {
        'i' => format!("{}{}{}", &d[..p], o.ch, &d[p..]),
        'd' if p < d.len() => format!("{}{}", &d[..p], &d[p + 1..]),
        _ => d.to_string(),
    }
}
// a 를, 먼저 적용된 b 뒤에 오도록 옮긴다. 같은 자리 넣기는 클라이언트 ID 가 작은 쪽이 왼쪽.
fn transform(a: Op, b: Op) -> Op {
    if a.kind == 'n' || b.kind == 'n' { return a; }
    if a.kind == 'i' && b.kind == 'i' { return if b.pos < a.pos || (b.pos == a.pos && b.who < a.who) { moved(a, a.pos + 1) } else { a }; }
    if a.kind == 'i' { return if b.pos < a.pos { moved(a, a.pos - 1) } else { a }; }
    if b.kind == 'i' { return if b.pos <= a.pos { moved(a, a.pos + 1) } else { a }; }
    if b.pos < a.pos { return moved(a, a.pos - 1); }
    if b.pos == a.pos { Op { kind: 'n', pos: 0, ch: ' ', ..a } } else { a }
}
// 목록 l 의 편집을 h 에 맞춰 옮기고, h 를 목록 전체 뒤로 옮겨 돌려준다.
fn pass(ot: bool, l: &mut [Op], mut h: Op) -> Op {
    for i in 0..if ot { l.len() } else { 0 } {
        let m = l[i];
        l[i] = transform(m, h);
        h = transform(h, m);
    }
    h
}

struct CollaborativeEditing { clock: VirtualClock, ot: bool, loud: i32, init: String, log: BTreeMap<usize, Op>, snap_seq: usize, transforms: usize,
    slowest: i64, seen: i64, snap_doc: String, cs: Vec<Client>, servers: Vec<DocServer>, owner: usize }
impl CollaborativeEditing {
    fn new(ot: bool, loud: i32, init: &str, delays: &[i64]) -> Self {
        let cs: Vec<Client> = delays.iter().enumerate().map(|(i, &delay)| Client { name: (b'A' + i as u8) as char, delay, doc: init.to_string(), base: 0, cseq: 0,
            messages: 0, online: true, sent: vec![], pending: vec![], typed: HashMap::new() }).collect();
        let s1 = DocServer { name: "S1", doc: init.to_string(), seq: 0, stop_from: -1, stop_to: -1, dropped: false, hist: vec![], clients: (0..cs.len()).collect() };
        CollaborativeEditing { clock: VirtualClock { queue: vec![], n: 0, now: 0 }, ot, loud, init: init.to_string(), log: BTreeMap::new(), snap_seq: 0, transforms: 0,
            slowest: 0, seen: 0, snap_doc: init.to_string(), cs, servers: vec![s1], owner: 0 }
    }
    fn at(&mut self, t: i64, job: impl FnOnce(&mut CollaborativeEditing) + 'static) { self.clock.at(t, Box::new(job)); }
    fn run_all(&mut self) {
        while let Some((t, job)) = self.clock.poll() {
            self.clock.now = t;
            job(self);
        }
    }
    fn say(&self, level: i32, s: String) { if self.loud >= level { println!("t={}ms {}", self.clock.now, s); } }
    // 멈춘 문서 서버에 온 일은 다시 움직일 때까지 미룬다.
    fn later(&mut self, s: usize, job: impl FnOnce(&mut CollaborativeEditing) + 'static) -> bool {
        let (from, to) = (self.servers[s].stop_from, self.servers[s].stop_to);
        if self.clock.now < from || self.clock.now >= to { return false; }
        self.at(to, job);
        true
    }
    fn edit(&mut self, c: usize, kind: char, pos: usize, ch: char) {
        let now = self.clock.now;
        let cl = &mut self.cs[c];
        cl.cseq += 1;
        let o = Op { kind, pos: pos.min(cl.doc.len() - if kind == 'd' { 1 } else { 0 }), ch, who: cl.name, cseq: cl.cseq };
        cl.doc = apply(&cl.doc, o);
        cl.pending.push(o);
        cl.typed.insert(o.cseq, now);
        let k = self.flush(c);
        let cl = &self.cs[c];
        let then = if !cl.online { "offline".to_string() } else if k > 0 { format!("sends it (base {})", cl.base) } else { "keeps it, an edit is not confirmed yet".to_string() };
        let what = if kind == 'i' { format!("types {}", ch) } else { "deletes".to_string() };
        self.say(2, format!("{}: {} at {}, screen '{}', {}", cl.name, what, o.pos, cl.doc, then));
    }
    // 확정 알림을 기다리는 편집이 없을 때만, 쌓아 둔 편집을 모두 한 메시지로 보낸다.
    fn flush(&mut self, c: usize) -> usize {
        let cl = &mut self.cs[c];
        if !cl.online || !cl.sent.is_empty() || cl.pending.is_empty() { return 0; }
        let k = cl.pending.len();
        let batch: Vec<Op> = cl.pending.drain(..k).collect();
        cl.sent.extend(batch.iter().copied());
        self.send(c, batch, false);
        k
    }
    // 다시 맞춘다: 보낸 편집과 쌓아 둔 편집을 클라이언트 순번 그대로 한 메시지로 보낸다.
    fn resync(&mut self, c: usize) {
        let cl = &mut self.cs[c];
        let rest = std::mem::take(&mut cl.pending);
        cl.sent.extend(rest);
        let ops = cl.sent.clone();
        self.say(1, format!("{}: connects to {}, sends {} not confirmed yet in 1 message (base {})", self.cs[c].name, self.servers[self.owner].name, edits(ops.len()), self.cs[c].base));
        self.send(c, ops, true);
    }
    fn send(&mut self, c: usize, ops: Vec<Op>, resync: bool) {
        let base = self.cs[c].base;
        self.cs[c].messages += 1;
        let t = self.clock.now + self.cs[c].delay;
        self.at(t, move |w| w.arrive(w.owner, c, base, ops, resync));
    }
    fn arrive(&mut self, s: usize, c: usize, base: usize, ops: Vec<Op>, resync: bool) {
        let again = ops.clone();
        if self.later(s, move |w| w.arrive(s, c, base, again, resync)) || self.servers[s].dropped { return; }
        if resync { self.servers[s].clients.retain(|&d| d != c); }
        let (name, me) = (self.servers[s].name, self.cs[c].name);
        let mut list = ops.clone();
        let (mut dup, mut behind) = (0, 0);
        for q in base + 1..=self.servers[s].seq {
            let h = self.servers[s].hist[q - 1];
            if !list.is_empty() && h.who == me && h.cseq == list[0].cseq {
                list.remove(0);
                dup += 1;
                continue;
            }
            self.transforms += if self.ot { list.len() } else { 0 };
            behind += 1;
            pass(self.ot, &mut list, h);
        }
        let sv = &mut self.servers[s];
        let first = sv.seq + 1;
        for &o in &list {
            sv.doc = apply(&sv.doc, o);
            sv.hist.push(o);
            sv.seq += 1;
        }
        let (last, after) = (sv.seq, sv.doc.clone());
        let note = if dup > 0 { format!(", {} already in the edit log as ({}, {}), not applied again", edits(dup), me, ops[0].cseq) } else { String::new() };
        let past = if behind > 0 && !list.is_empty() { format!(", moved past {} confirmed after the base", edits(behind)) } else { String::new() };
        let seqs = if list.is_empty() { String::new() } else if last > first { format!(", server seq {}-{}", first, last) } else { format!(", server seq {}", first) };
        self.say(1, format!("{}: {} from {} (base {}){}{}{}", name, edits(ops.len()), me, base, note, past, seqs));
        let now = self.clock.now;
        self.at(now + WRITE_AT, move |w| w.write(s, first, list, after));
        self.at(now + ACK_AT, move |w| w.confirm(s, c, base, first, last, resync));
    }
    // 편집 기록 저장소: (문서 ID, 서버 순번) 고유 키. 이미 있는 키가 하나라도 있으면 그 쓰기 전체를 거절한다.
    fn write(&mut self, s: usize, first: usize, list: Vec<Op>, after: String) {
        let (again, after2) = (list.clone(), after.clone());
        if self.later(s, move |w| w.write(s, first, again, after2)) { return; }
        if (first..first + list.len()).any(|q| self.log.contains_key(&q)) {
            self.servers[s].dropped = true;
            let name = self.servers[s].name;
            self.say(0, format!("{}: writing server seq {} is refused, the key is already in the edit log, {} drops the document", name, first, name));
            return;
        }
        for (i, &o) in list.iter().enumerate() { self.log.insert(first + i, o); }
        let last = first + list.len() - 1;
        if last / SNAP > self.snap_seq / SNAP {
            self.snap_seq = last;
            self.snap_doc = after;
        }
    }
    // 기록에 적은 뒤에: 보낸 쪽에 확정 알림, 나머지에 방송. 다시 맞추는 쪽에는 놓친 편집을 먼저 차례대로 보낸 뒤 방송 대상에 넣는다.
    fn confirm(&mut self, s: usize, c: usize, base: usize, first: usize, last: usize, resync: bool) {
        if self.later(s, move |w| w.confirm(s, c, base, first, last, resync)) || self.servers[s].dropped || self.owner != s { return; }
        for q in if resync { base + 1 } else { first }..first {
            let h = self.servers[s].hist[q - 1];
            self.deliver(c, q, 1, h);
        }
        if last >= first {
            let h = self.servers[s].hist[first - 1];
            self.deliver(c, first, last - first + 1, h);
        }
        for d in self.servers[s].clients.clone() {
            for q in first..=last {
                let h = self.servers[s].hist[q - 1];
                if d != c { self.deliver(d, q, 1, h); }
            }
        }
        if resync { self.servers[s].clients.push(c); }
    }
    // 서버 순번 q 부터 n 건을 보낸다. 클라이언트는 기준 순번 바로 다음 편집만 넣고 이미 받은 편집은 버린다.
    fn deliver(&mut self, c: usize, q: usize, n: usize, h: Op) {
        let t = self.clock.now + self.cs[c].delay;
        self.at(t, move |w| {
            if !w.cs[c].online || q != w.cs[c].base + 1 { return; }
            if h.who == w.cs[c].name { w.ack(c, n) } else { w.remote(c, h) }
        });
    }
    fn ack(&mut self, c: usize, n: usize) {
        let now = self.clock.now;
        let cl = &mut self.cs[c];
        cl.base += n;
        let mut took = 0;
        for _ in 0..n.min(cl.sent.len()) {
            let o = cl.sent.remove(0);
            took = took.max(now - cl.typed[&o.cseq]);
        }
        self.slowest = self.slowest.max(took);
        let k = self.flush(c);
        let then = if k > 0 { format!(", sends {} kept meanwhile in 1 message (base {})", edits(k), self.cs[c].base) } else { String::new() };
        self.say(1, format!("{}: {} confirmed {}ms after typing{}", self.cs[c].name, edits(n), took, then));
    }
    fn remote(&mut self, c: usize, mut h: Op) {
        let cl = &mut self.cs[c];
        h = pass(self.ot, &mut cl.sent, h);
        h = pass(self.ot, &mut cl.pending, h);
        cl.doc = apply(&cl.doc, h);
        cl.base += 1;
        let typed = self.cs[(h.who as u8 - b'A') as usize].typed[&h.cseq];
        self.seen = self.seen.max(self.clock.now - typed);
        self.say(2, format!("{}: screen '{}'", self.cs[c].name, self.cs[c].doc));
    }
    fn takeover(&mut self, name: &'static str) {
        let doc = self.log.range(self.snap_seq + 1..).fold(self.snap_doc.clone(), |d, (_, &o)| apply(&d, o));
        let hist: Vec<Op> = self.log.values().copied().collect();
        self.say(0, format!("assignment: the document moves to {}, which loads the snapshot at server seq {} and replays {} from the edit log", name, self.snap_seq, edits(hist.len() - self.snap_seq)));
        self.servers.push(DocServer { name, doc, seq: hist.len(), stop_from: -1, stop_to: -1, dropped: false, hist, clients: vec![] });
        self.owner = self.servers.len() - 1;
        for c in 0..self.cs.len() {
            if self.cs[c].online { self.resync(c); }
        }
    }
    fn script(&mut self, s: &str) {
        for e in s.split(", ") {
            let f: Vec<&str> = e.split(' ').collect();
            let (c, pos) = ((f[1].as_bytes()[0] - b'A') as usize, f[3].parse().unwrap());
            let (kind, ch) = (f[2].chars().next().unwrap(), f[4].chars().next().unwrap());
            self.at(f[0].parse().unwrap(), move |w| w.edit(c, kind, pos, ch));
        }
    }
    fn report(&self, label: &str) {
        let replay = self.log.values().fold(self.init.clone(), |d, &o| apply(&d, o));
        let doc = &self.servers[self.owner].doc;
        let mut kinds: HashSet<&String> = self.cs.iter().map(|c| &c.doc).collect();
        kinds.insert(doc);
        kinds.insert(&replay);
        let each: String = self.cs.iter().map(|c| format!(", {} '{}'", c.name, c.doc)).collect();
        if kinds.len() == 1 { println!("{}: server, {} copies and the edit log replay ({} records) are '{}' (1 distinct document)", label, self.cs.len(), self.log.len(), replay); }
        else { println!("{}: server '{}'{}, edit log replay '{}' ({} distinct documents)", label, doc, each, replay, kinds.len()); }
    }
}

fn main() {
    println!("-- scenario 1: A types Hi, B sees it and adds !, then A and B type at position 0 at the same moment --");
    let mut w1 = CollaborativeEditing::new(true, 2, "", &[40, 60]);
    w1.script("0 A i 0 H, 50 A i 1 i, 300 B i 2 !, 500 A i 0 >, 500 B i 0 #");
    w1.run_all();
    w1.report("result");
    println!("-- scenario 2: five people change one sentence at the same time, 8 edits each 120ms apart, 40 edits --");
    for ot in [true, false] {
        let mut w = CollaborativeEditing::new(ot, 0, "hello world", &[40, 80, 120, 160, 200]);
        let mut s: u32 = 7;
        for k in 0..40usize {
            s = s.wrapping_mul(1103515245).wrapping_add(12345) & 0x7fff_ffff;
            let r = (s >> 16) as usize;
            let (c, name) = (k % 5, w.cs[k % 5].name);
            w.at((k / 5 * 120) as i64, move |w| w.edit(c, if r % 3 == 0 { 'd' } else { 'i' }, r % 12, name));
        }
        w.run_all();
        let sent: usize = w.cs.iter().map(|c| c.messages).sum();
        if ot { println!("ot: 40 edits went in {} messages, the server transformed {} times, each edit was confirmed at most {}ms and on every other screen at most {}ms after typing", sent, w.transforms, w.slowest, w.seen); }
        w.report(if ot { "ot" } else { "no transform" });
    }
    println!("-- scenario 3: C goes offline, doc server S1 stops after writing A's edit and before confirming it, S2 takes over --");
    let mut w = CollaborativeEditing::new(true, 1, "draft", &[40, 50, 70]);
    w.servers[0].stop_from = 2_042;
    w.servers[0].stop_to = 15_000;
    w.script("100 A i 0 >, 200 B d 1 -, 600 C i 0 #, 800 C d 1 -, 1000 C i 5 !, 1500 B i 1 c, 2000 A i 6 e, 2030 A i 7 d, 2100 B i 6 ?");
    w.at(400, |w| w.cs[2].online = false);
    w.at(2_042, |w| w.say(0, "S1: stops before the confirmation of server seq 4 goes out".to_string()));
    w.at(12_000, |w| w.takeover("S2"));
    w.at(20_000, |w| {
        w.cs[2].online = true;
        w.resync(2);
    });
    w.run_all();
    w.report("result");
}
