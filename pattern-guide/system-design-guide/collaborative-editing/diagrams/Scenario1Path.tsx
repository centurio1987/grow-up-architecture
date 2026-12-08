// @relation relate
// @viz-type VT-113
// 역할 규약: 칸이 시스템의 앱 · 서버 · 저장소 하나씩이라 RoleBox 로 그린다(_collab-layout.tsx). 상자 이름과 자리는 개념도와 같다.
// 클라이언트 둘(A · B)은 한 칸에 묶어 적었다. 웹소켓 연결이 앞단의 부하 분산을 지나므로 「부하 분산」(LB)을 그린다.
// 코드는 부하 분산을 흉내 내지 않는다. 이 시나리오에 나오지 않는 배정 저장소 · 접속자 표시 중계 · 스냅숏 저장소는 그리지 않는다.
// 출처: code/expected-output.txt 의 시나리오 1 줄(0 · 40 · 50 · 85 · 105 · 125 · 170 · 190 · 300 · 360 · 425 · 500 · 540 · 560 · 605ms).
// 45 · 130 · 365 · 545 · 565ms 는 확정 알림 · 방송이 나간 시각(도착 + 편집 기록 쓰기 5ms, 계산)이다.
// 배지 번호는 본문 시나리오 1 의 단계 번호다. 4단계(쌓아 둔 i 를 85ms 에 보냄)와 6단계(> · # 를 같은 순간에)는 보내는 화살표의
// 둘째 · 셋째 라벨 곁에 배지를 달았다.
//
// 주장: A 가 친 H 는 사본에 바로 들어가고, S1 이 편집 기록에 적은 뒤 85ms 만에 확정 알림이 온다. 그동안 친 i 는 쌓아 두었다가
// 확정 알림이 오면 한 메시지로 가고, 같은 0 자리에 함께 친 > 와 # 는 S1 이 # 를 1 자리로 옮겨 둘 다 남는다.
import { C4DynamicDiagram } from '@centurio1987/bbangto-ui-visualization';
import { Callout, DiagramHeader, GUTTER } from '../../../../viz/frame/frame';
import { Boxes, CLIENT, CONN, DOC, LB, Lane, LOG, PATH, VIA, W } from './_collab-layout';

// 보내는 화살표 하나에 1 · 4 · 6단계가 함께 실려, 같은 토막을 세 번 겹쳐 그리고 줄마다 배지를 단다(겹친 선은 한 줄로 보임).
const LANES = [
  { ...VIA.sendIn, lines: ['웹소켓 · 0ms H(기준 순번 0)'], lx: 368, ly: 224, anchor: 'end' as const, order: 1, bx: 210, by: 220 },
  { ...VIA.sendIn, lines: ['85ms 쌓아 둔 i(기준 순번 1)'], lx: 368, ly: 252, anchor: 'end' as const, order: 4, bx: 210, by: 248 },
  { ...VIA.sendIn, lines: ['500ms > · #(기준 순번 3)'], lx: 368, ly: 280, anchor: 'end' as const, order: 6, bx: 210, by: 276 },
  { ...VIA.sendOut, lines: ['웹소켓 · 걸린 시간은 한 방향 지연에 포함'], lx: 396, ly: 319, anchor: 'end' as const },
  { ...PATH.forward, lines: ['서버 사이 웹소켓 · 편집 메시지', '40 · 125 · 360 · 540 · 560ms 도착'], lx: 396, ly: 476, anchor: 'end' as const },
  { ...PATH.write, lines: ['쓰기 · 서버 순번 1 ~ 5', '40 · 125 · 360 ·', '540 · 560ms'], lx: 290, ly: 552, order: 2, bx: 160, by: 516 },
  { ...PATH.reply, lines: ['서버 사이 웹소켓 · 확정 알림 · 방송', '45 · 130 · 365 · 545 · 565ms(계산)'], lx: 516, ly: 476, anchor: 'start' as const, order: 3, bx: 530, by: 520 },
  { ...VIA.pushIn, lines: ['웹소켓 · 걸린 시간은 한 방향 지연에 포함'], lx: 516, ly: 319, anchor: 'start' as const },
  { ...VIA.pushOut, lines: ['웹소켓 · A 확정 알림 85 · 170ms', 'B 화면 105ms H · 190ms Hi', '605ms 두 사본 >#Hi!'], lx: 544, ly: 226, anchor: 'start' as const, order: 5, bx: 760, by: 222 },
];

export default function Scenario1Path() {
  return (
    <C4DynamicDiagram width={W} height={870} title="시나리오 1 — 바로 넣고 쌓아 두고 적은 뒤에 알림">
      <DiagramHeader eyebrow="Scenario 1 · C4 dynamic" title="H 는 바로 보이고 85ms 만에 확정 알림, 같은 자리의 > 와 # 는 둘 다 남는다" />
      <Boxes
        boxes={[
          { ...CLIENT, tag: 'A · B', note: '한 방향 지연(설정) A 40ms · B 60ms' },
          LB,
          { ...CONN, note: '문서의 메시지를 모두 S1 에' },
          { ...DOC, tag: 'DOC SERVER S1', note: '560ms # 를 0 → 1 로 옮김' },
          { ...LOG, note: '서버 순번 1 ~ 5' },
        ]}
      />
      {LANES.map((l) => (
        <Lane key={`${l.from.x}-${l.from.y}-${l.to.x}-${l.to.y}-${l.lines[0] ?? ''}`} spec={l} />
      ))}
      <Callout
        x={GUTTER}
        y={680}
        width={864}
        label="실행 출력과 계산"
        tone="sunken"
        lines={[
          'A — 0ms 에 친 H 는 사본에 바로, 85ms 에 확정 알림(친 뒤 85ms)',
          'A — 50ms 에 친 i 는 쌓아 두었다가 85ms 에 한 메시지로, 170ms 에 확정 알림(친 뒤 120ms)',
          'B — 105ms 에 화면 H, 190ms 에 Hi(i 를 친 뒤 140ms, 계산 — 190 − 50)',
          'B — 300ms 에 친 ! 는 기준 순번 2 로 보내 360ms 에 서버 순번 3, 425ms 에 확정 알림(친 뒤 125ms)',
          'S1 — 560ms 에 B 의 # 를 A 의 > 뒤로 옮겨(0 → 1) 서버 순번 5, 605ms 에 두 사본 모두 >#Hi!',
          '계산 — 85ms = 40(가는 길) + 5(편집 기록 쓰기) + 40(오는 길)',
        ]}
      />
    </C4DynamicDiagram>
  );
}
