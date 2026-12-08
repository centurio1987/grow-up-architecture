import java.util.*;
import java.util.stream.IntStream;

record Op(char kind, int pos, char ch, char who, int cseq) {}
record Ev(long at, long n, Runnable run) {}

final class VirtualClock {
    private final PriorityQueue<Ev> queue = new PriorityQueue<>(Comparator.comparingLong(Ev::at).thenComparingLong(Ev::n));
    private long n = 0;
    long now = 0;
    void at(long t, Runnable run) { queue.add(new Ev(t, n++, run)); }
    void runAll() {
        for (Ev e = queue.poll(); e != null; e = queue.poll()) {
            now = e.at();
            e.run().run();
        }
    }
}

final class Client {
    final char name;
    final long delay;
    String doc;
    int base = 0, cseq = 0, messages = 0;
    boolean online = true;
    List<Op> sent = new ArrayList<>(), pending = new ArrayList<>();
    final Map<Integer, Long> typed = new HashMap<>();
    Client(char name, long delay, String doc) {
        this.name = name;
        this.delay = delay;
        this.doc = doc;
    }
}

final class DocServer {
    final String name;
    String doc;
    int seq = 0;
    long stopFrom = -1, stopTo = -1;
    boolean dropped = false;
    final List<Op> hist = new ArrayList<>();
    final List<Client> clients = new ArrayList<>();
    DocServer(String name, String doc) {
        this.name = name;
        this.doc = doc;
    }
}

public final class CollaborativeEditing {
    static final long LOGW = 5, WRITE_AT = 0, ACK_AT = LOGW;
    static final int SNAP = 3;
    final VirtualClock clock = new VirtualClock();
    final boolean ot;
    final int loud;
    final String init;
    final TreeMap<Integer, Op> log = new TreeMap<>();
    int snapSeq = 0, transforms = 0;
    long slowest = 0, seen = 0;
    String snapDoc;
    final List<Client> cs = new ArrayList<>();
    DocServer owner;
    CollaborativeEditing(boolean ot, int loud, String init, long... delays) {
        this.ot = ot;
        this.loud = loud;
        this.init = init;
        snapDoc = init;
        owner = new DocServer("S1", init);
        for (int i = 0; i < delays.length; i++) cs.add(new Client((char) ('A' + i), delays[i], init));
        owner.clients.addAll(cs);
    }
    static void out(String s) { System.out.println(s); }
    void say(int level, String s) { if (loud >= level) out("t=" + clock.now + "ms " + s); }
    static String edits(int n) { return n + (n == 1 ? " edit" : " edits"); }
    static Op moved(Op o, int pos) { return new Op(o.kind(), pos, o.ch(), o.who(), o.cseq()); }
    // 위치가 문서 끝을 넘으면 끝으로 줄인다(틀어진 위치를 받아도 멈추지 않고 그 결과를 보이려고).
    static String apply(String d, Op o) {
        int p = Math.min(o.pos(), d.length());
        if (o.kind() == 'i') return d.substring(0, p) + o.ch() + d.substring(p);
        if (o.kind() == 'd' && p < d.length()) return d.substring(0, p) + d.substring(p + 1);
        return d;
    }
    // a 를, 먼저 적용된 b 뒤에 오도록 옮긴다. 같은 자리 넣기는 클라이언트 ID 가 작은 쪽이 왼쪽.
    static Op transform(Op a, Op b) {
        if (a.kind() == 'n' || b.kind() == 'n') return a;
        if (a.kind() == 'i' && b.kind() == 'i') return b.pos() < a.pos() || (b.pos() == a.pos() && b.who() < a.who()) ? moved(a, a.pos() + 1) : a;
        if (a.kind() == 'i') return b.pos() < a.pos() ? moved(a, a.pos() - 1) : a;
        if (b.kind() == 'i') return b.pos() <= a.pos() ? moved(a, a.pos() + 1) : a;
        if (b.pos() < a.pos()) return moved(a, a.pos() - 1);
        return b.pos() == a.pos() ? new Op('n', 0, ' ', a.who(), a.cseq()) : a;
    }
    // 목록 l 의 편집을 h 에 맞춰 옮기고, h 를 목록 전체 뒤로 옮겨 돌려준다.
    Op pass(List<Op> l, Op h) {
        for (int i = 0; ot && i < l.size(); i++) {
            Op m = l.get(i);
            l.set(i, transform(m, h));
            h = transform(h, m);
        }
        return h;
    }
    // 멈춘 문서 서버에 온 일은 다시 움직일 때까지 미룬다.
    boolean later(DocServer s, Runnable r) {
        if (clock.now < s.stopFrom || clock.now >= s.stopTo) return false;
        clock.at(s.stopTo, r);
        return true;
    }
    void edit(Client c, char kind, int pos, char ch) {
        Op o = new Op(kind, Math.min(pos, c.doc.length() - (kind == 'd' ? 1 : 0)), ch, c.name, ++c.cseq);
        c.doc = apply(c.doc, o);
        c.pending.add(o);
        c.typed.put(o.cseq(), clock.now);
        int k = flush(c);
        String then = !c.online ? "offline" : k > 0 ? "sends it (base " + c.base + ")" : "keeps it, an edit is not confirmed yet";
        say(2, c.name + ": " + (kind == 'i' ? "types " + ch : "deletes") + " at " + o.pos() + ", screen '" + c.doc + "', " + then);
    }
    // 확정 알림을 기다리는 편집이 없을 때만, 쌓아 둔 편집을 모두 한 메시지로 보낸다.
    int flush(Client c) {
        if (!c.online || !c.sent.isEmpty() || c.pending.isEmpty()) return 0;
        int k = c.pending.size();
        List<Op> batch = new ArrayList<>(c.pending.subList(0, k));
        c.sent.addAll(batch);
        c.pending = new ArrayList<>(c.pending.subList(k, c.pending.size()));
        send(c, batch, false);
        return k;
    }
    // 다시 맞춘다: 보낸 편집과 쌓아 둔 편집을 클라이언트 순번 그대로 한 메시지로 보낸다.
    void resync(Client c) {
        c.sent.addAll(c.pending);
        c.pending = new ArrayList<>();
        say(1, c.name + ": connects to " + owner.name + ", sends " + edits(c.sent.size()) + " not confirmed yet in 1 message (base " + c.base + ")");
        send(c, new ArrayList<>(c.sent), true);
    }
    void send(Client c, List<Op> ops, boolean resync) {
        int base = c.base;
        c.messages++;
        clock.at(clock.now + c.delay, () -> arrive(owner, c, base, ops, resync));
    }
    void arrive(DocServer s, Client c, int base, List<Op> ops, boolean resync) {
        if (later(s, () -> arrive(s, c, base, ops, resync)) || s.dropped) return;
        if (resync) s.clients.remove(c);
        List<Op> list = new ArrayList<>(ops);
        int dup = 0, behind = 0;
        for (int q = base + 1; q <= s.seq; q++) {
            Op h = s.hist.get(q - 1);
            if (!list.isEmpty() && h.who() == c.name && h.cseq() == list.get(0).cseq()) {
                list.remove(0);
                dup++;
                continue;
            }
            transforms += ot ? list.size() : 0;
            behind++;
            pass(list, h);
        }
        int first = s.seq + 1;
        for (Op o : list) {
            s.doc = apply(s.doc, o);
            s.hist.add(o);
            s.seq++;
        }
        int last = s.seq;
        String after = s.doc;
        String note = dup > 0 ? ", " + edits(dup) + " already in the edit log as (" + c.name + ", " + ops.get(0).cseq() + "), not applied again" : "";
        String moved = behind > 0 && !list.isEmpty() ? ", moved past " + edits(behind) + " confirmed after the base" : "";
        say(1, s.name + ": " + edits(ops.size()) + " from " + c.name + " (base " + base + ")" + note + moved + (list.isEmpty() ? "" : ", server seq " + first + (last > first ? "-" + last : "")));
        clock.at(clock.now + WRITE_AT, () -> write(s, first, list, after));
        clock.at(clock.now + ACK_AT, () -> confirm(s, c, base, first, last, resync));
    }
    // 편집 기록 저장소: (문서 ID, 서버 순번) 고유 키. 이미 있는 키가 하나라도 있으면 그 쓰기 전체를 거절한다.
    void write(DocServer s, int first, List<Op> list, String after) {
        if (later(s, () -> write(s, first, list, after))) return;
        if (IntStream.range(first, first + list.size()).anyMatch(log::containsKey)) {
            s.dropped = true;
            say(0, s.name + ": writing server seq " + first + " is refused, the key is already in the edit log, " + s.name + " drops the document");
            return;
        }
        for (int i = 0; i < list.size(); i++) log.put(first + i, list.get(i));
        int last = first + list.size() - 1;
        if (last / SNAP > snapSeq / SNAP) {
            snapSeq = last;
            snapDoc = after;
        }
    }
    // 기록에 적은 뒤에: 보낸 쪽에 확정 알림, 나머지에 방송. 다시 맞추는 쪽에는 놓친 편집을 먼저 차례대로 보낸 뒤 방송 대상에 넣는다.
    void confirm(DocServer s, Client c, int base, int first, int last, boolean resync) {
        if (later(s, () -> confirm(s, c, base, first, last, resync)) || s.dropped || owner != s) return;
        for (int q = resync ? base + 1 : first; q < first; q++) deliver(c, q, 1, s.hist.get(q - 1));
        if (last >= first) deliver(c, first, last - first + 1, s.hist.get(first - 1));
        for (Client d : s.clients) {
            for (int q = first; d != c && q <= last; q++) deliver(d, q, 1, s.hist.get(q - 1));
        }
        if (resync) s.clients.add(c);
    }
    // 서버 순번 q 부터 n 건을 보낸다. 클라이언트는 기준 순번 바로 다음 편집만 넣고 이미 받은 편집은 버린다.
    void deliver(Client c, int q, int n, Op h) {
        clock.at(clock.now + c.delay, () -> {
            if (!c.online || q != c.base + 1) return;
            if (h.who() == c.name) ack(c, n);
            else remote(c, h);
        });
    }
    void ack(Client c, int n) {
        c.base += n;
        long took = 0;
        for (int i = 0; i < n && !c.sent.isEmpty(); i++) took = Math.max(took, clock.now - c.typed.get(c.sent.remove(0).cseq()));
        slowest = Math.max(slowest, took);
        int k = flush(c);
        say(1, c.name + ": " + edits(n) + " confirmed " + took + "ms after typing" + (k > 0 ? ", sends " + edits(k) + " kept meanwhile in 1 message (base " + c.base + ")" : ""));
    }
    void remote(Client c, Op h) {
        h = pass(c.sent, h);
        h = pass(c.pending, h);
        c.doc = apply(c.doc, h);
        c.base++;
        seen = Math.max(seen, clock.now - cs.get(h.who() - 'A').typed.get(h.cseq()));
        say(2, c.name + ": screen '" + c.doc + "'");
    }
    void takeover(String name) {
        DocServer s = new DocServer(name, snapDoc);
        s.hist.addAll(log.values());
        s.seq = log.size();
        for (Op o : log.tailMap(snapSeq, false).values()) s.doc = apply(s.doc, o);
        say(0, "assignment: the document moves to " + name + ", which loads the snapshot at server seq " + snapSeq + " and replays " + edits(s.seq - snapSeq) + " from the edit log");
        owner = s;
        for (Client c : cs) if (c.online) resync(c);
    }
    void script(String s) {
        for (String e : s.split(", ")) {
            String[] f = e.split(" ");
            Client c = cs.get(f[1].charAt(0) - 'A');
            clock.at(Long.parseLong(f[0]), () -> edit(c, f[2].charAt(0), Integer.parseInt(f[3]), f[4].charAt(0)));
        }
    }
    void report(String label) {
        String replay = init;
        for (Op o : log.values()) replay = apply(replay, o);
        Set<String> kinds = new HashSet<>(List.of(owner.doc, replay));
        StringBuilder each = new StringBuilder(label + ": server '" + owner.doc + "'");
        for (Client c : cs) kinds.add(c.doc);
        for (Client c : cs) each.append(", ").append(c.name).append(" '").append(c.doc).append("'");
        String same = label + ": server, " + cs.size() + " copies and the edit log replay (" + log.size() + " records) are '" + replay + "' (1 distinct document)";
        out(kinds.size() == 1 ? same : each + ", edit log replay '" + replay + "' (" + kinds.size() + " distinct documents)");
    }
    public static void main(String[] args) {
        out("-- scenario 1: A types Hi, B sees it and adds !, then A and B type at position 0 at the same moment --");
        CollaborativeEditing w1 = new CollaborativeEditing(true, 2, "", 40, 60);
        w1.script("0 A i 0 H, 50 A i 1 i, 300 B i 2 !, 500 A i 0 >, 500 B i 0 #");
        w1.clock.runAll();
        w1.report("result");
        out("-- scenario 2: five people change one sentence at the same time, 8 edits each 120ms apart, 40 edits --");
        for (boolean ot : new boolean[] {true, false}) {
            CollaborativeEditing w = new CollaborativeEditing(ot, 0, "hello world", 40, 80, 120, 160, 200);
            int s = 7;
            for (int k = 0; k < 40; k++) {
                s = (int) ((s * 1103515245L + 12345) & 0x7fffffffL);
                int r = s >> 16;
                Client c = w.cs.get(k % 5);
                w.clock.at(k / 5 * 120, () -> w.edit(c, r % 3 == 0 ? 'd' : 'i', r % 12, c.name));
            }
            w.clock.runAll();
            int sent = 0;
            for (Client c : w.cs) sent += c.messages;
            if (ot) out("ot: 40 edits went in " + sent + " messages, the server transformed " + w.transforms + " times, each edit was confirmed at most " + w.slowest + "ms and on every other screen at most " + w.seen + "ms after typing");
            w.report(ot ? "ot" : "no transform");
        }
        out("-- scenario 3: C goes offline, doc server S1 stops after writing A's edit and before confirming it, S2 takes over --");
        CollaborativeEditing w = new CollaborativeEditing(true, 1, "draft", 40, 50, 70);
        Client c = w.cs.get(2);
        w.owner.stopFrom = 2_042;
        w.owner.stopTo = 15_000;
        w.script("100 A i 0 >, 200 B d 1 -, 600 C i 0 #, 800 C d 1 -, 1000 C i 5 !, 1500 B i 1 c, 2000 A i 6 e, 2030 A i 7 d, 2100 B i 6 ?");
        w.clock.at(400, () -> c.online = false);
        w.clock.at(2_042, () -> w.say(0, "S1: stops before the confirmation of server seq 4 goes out"));
        w.clock.at(12_000, () -> w.takeover("S2"));
        w.clock.at(20_000, () -> {
            c.online = true;
            w.resync(c);
        });
        w.clock.runAll();
        w.report("result");
    }
}
