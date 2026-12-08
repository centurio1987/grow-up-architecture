// @relation relate
// @viz-type VT-113
// 역할 규약: 칸이 시스템의 앱 · 서버 · 저장소 하나씩이라 RoleBox 로 그린다(_collab-layout.tsx). 상자 이름은 개념도와 같고,
// 문서 서버 한 상자를 S1 · S2 두 인스턴스로 나눴다(명세 SD11 이 허용). 클라이언트 셋(A · B · C)은 한 칸에 묶어 적었다.
// 웹소켓 연결이 앞단의 부하 분산을 지나므로 「부하 분산」(LB)을 그린다. 코드는 부하 분산 · 배정 저장소의 조건부 쓰기를 흉내 내지 않는다.
// 출처: code/expected-output.txt 의 시나리오 3 줄(1550 · 2040 · 2042 · 12000 · 12040 · 12050 · 12085 · 12105 · 15000 · 20000 · 20070 ·
// 20145ms). 2150ms 는 B 가 2100ms 에 보낸 ? 가 S1 에 도착한 시각(한 방향 50ms, 계산), 12045 · 12055 · 20075ms 는 확정 알림 · 방송이
// 나간 시각(도착 + 편집 기록 쓰기 5ms, 계산), 9998ms 는 12040 − 2042(계산)이다. 2000 · 2030 · 2100ms 와 C 가 끊긴 400ms 는
// 시나리오에 넣은 시각(상황 설정)이라 라벨에 「설정」을 붙였다.
// 배지 번호는 본문 시나리오 3 의 단계 번호다. 1단계(C 의 연결이 끊김)는 화살표가 없어 클라이언트 상자 곁에,
// 2단계(S1 이 1550ms 에 스냅숏을 적음)는 S1 에서 스냅숏 저장소로 가는 화살표가 S2 의 화살표와 건너므로 그리지 않고 스냅숏 저장소 곁에 배지를 둔다.
// S2 가 배정 저장소에 하는 조건부 쓰기도 S1 의 화살표와 건너므로 화살표 대신 콜아웃에 적는다(개념도에는 화살표가 있음).
//
// 주장: S1 이 A 의 e 를 편집 기록에 적고 확정 알림 전에 멈추면, S2 가 스냅숏과 그 뒤 기록으로 이어받고 다시 온 e 는 다시 적용하지 않는다.
// 다시 움직인 S1 의 늦은 쓰기는 고유 키가 거절하고, 끊겼던 C 의 편집 셋은 그 뒤의 편집에 맞춰 변환되어 한 글로 합쳐진다.
import { C4DynamicDiagram } from '@centurio1987/bbangto-ui-visualization';
import { Callout, DiagramHeader, GUTTER } from '../../../../viz/frame/frame';
import { ASSIGN, Badge, Boxes, CLIENT, CONN, LB, Lane, LOG, PATH, SNAP, VIA, W, type Box } from './_collab-layout';

const S1: Box = { x: 270, y: 550, w: 170, h: 100, role: 'container', tag: 'DOC SERVER S1', name: '문서 서버', note: '2042 ~ 15000ms 멈춤' };
const S2: Box = { x: 476, y: 550, w: 170, h: 100, role: 'container', tag: 'DOC SERVER S2', name: '문서 서버', note: '12000ms 이어받음' };

const LANES = [
  { ...VIA.sendIn, lines: ['웹소켓 · 2000ms e(2030ms d 는 쌓아 둠, 설정)'], lx: 368, ly: 224, anchor: 'end' as const, order: 3, bx: 96, by: 220 },
  { ...VIA.sendIn, lines: ['12000ms A · B 가 다시 맞춤'], lx: 368, ly: 252, anchor: 'end' as const, order: 5, bx: 96, by: 248 },
  { ...VIA.sendIn, lines: ['20000ms C 가 쌓아 둔 셋을 보냄'], lx: 368, ly: 280, anchor: 'end' as const, order: 8, bx: 96, by: 276 },
  { ...VIA.sendOut, lines: ['웹소켓 · 걸린 시간은 한 방향 지연에 포함'], lx: 396, ly: 319, anchor: 'end' as const },
  { from: { x: 390, y: 430 }, to: { x: 390, y: 550 }, lines: ['서버 사이 웹소켓', '2040ms e', '2150ms ?(답 없음 · 계산)'], lx: 380, ly: 462, anchor: 'end' as const },
  { from: { x: 506, y: 430 }, to: { x: 506, y: 550 }, lines: ['서버 사이 웹소켓', '12040 · 12050ms', '20070ms'], lx: 498, ly: 500, anchor: 'end' as const, order: 5, bx: 452, by: 470 },
  { from: { x: 546, y: 550 }, to: { x: 546, y: 430 }, lines: ['서버 사이 웹소켓', '확정 알림 · 방송 · 놓친 편집', '12045 · 12055 · 20075ms(계산)'], lx: 556, ly: 462, anchor: 'start' as const, order: 6, bx: 820, by: 458 },
  { ...VIA.pushIn, lines: ['웹소켓 · 걸린 시간은 한 방향 지연에 포함'], lx: 516, ly: 319, anchor: 'start' as const },
  { ...VIA.pushOut, lines: ['웹소켓 · 12085ms A 확정 알림 둘', '12105ms B 놓친 e · d 와 확정 알림', '20145ms C 놓친 편집 넷과 확정 알림'], lx: 544, ly: 224, anchor: 'start' as const, order: 6, bx: 820, by: 220 },
  { ...PATH.lookup, lines: ['읽기 · 12000ms', '문서 → S2'], lx: 290, ly: 352, order: 4, bx: 290, by: 412 },
  { from: { x: 270, y: 600 }, to: { x: 224, y: 600 }, lines: ['쓰기 · 2040ms 4', '15000ms 5 거절'], lx: 236, ly: 520, order: 7, bx: 150, by: 516 },
  { from: { x: 520, y: 650 }, waypoints: [{ x: 520, y: 690 }, { x: 124, y: 690 }], to: { x: 124, y: 650 }, lines: ['읽기 · 12000ms 서버 순번 4 · 쓰기 · 12040ms 5', '12050ms 6 · 20070ms 7 ~ 9'], lx: 322, ly: 712, order: 4, bx: 92, by: 708 },
  { from: { x: 646, y: 600 }, to: { x: 700, y: 600 }, lines: ['읽기 · 12000ms', '스냅숏 3'], lx: 673, ly: 520, order: 4, bx: 760, by: 516 },
];

export default function Scenario3Path() {
  return (
    <C4DynamicDiagram width={W} height={980} title="시나리오 3 — 멈춘 문서 서버 · 이어받기 · 다시 온 편집 · 늦은 쓰기 · 끊긴 클라이언트">
      <DiagramHeader eyebrow="Scenario 3 · C4 dynamic" title="S2 가 이어받아 다시 온 e 는 적용하지 않고, S1 의 늦은 쓰기는 고유 키가 거절한다" />
      <Boxes
        boxes={[
          { ...CLIENT, tag: 'A · B · C', note: 'C 는 400 ~ 20000ms 끊김(설정)' },
          LB,
          { ...ASSIGN, note: '12000ms 소유가 S2 로 넘어감' },
          { ...CONN, note: '맡은 문서 서버의 메시지만' },
          { ...LOG, note: '고유 키로 S1 의 5 를 거절' },
          S1,
          S2,
          { ...SNAP, x: 700, w: 188, note: '1550ms 서버 순번 3' },
        ]}
      />
      {LANES.map((l) => (
        <Lane key={`${l.from.x}-${l.from.y}-${l.to.x}-${l.to.y}-${l.lines[0] ?? ''}`} spec={l} />
      ))}
      <Badge x={576} y={186} n={1} />
      <Badge x={876} y={662} n={2} />
      <Callout
        x={GUTTER}
        y={780}
        width={864}
        label="실행 출력과 계산"
        tone="sunken"
        lines={[
          '1550ms — S1 이 서버 순번 3 까지의 문서를 스냅숏으로 적음(모형의 주기 3 건) · 화살표는 S2 의 화살표와 건너 그리지 않음',
          '2040ms — S1 이 e 를 서버 순번 4 로 적고 2042ms 에 확정 알림 전에 멈춤 · 2100ms(설정)에 B 가 보낸 ? 는 답 없음',
          '12000ms — 문서의 소유가 S2 로 넘어가 스냅숏 3 과 기록 1 건으로 이어받음(조건부 쓰기는 설계, 모형에 없음)',
          '12040ms — A 가 다시 보낸 e 는 (A · 2)가 있어 다시 적용하지 않음',
          '12040 · 12050ms — d 는 서버 순번 5, ? 는 6 · A 의 e 는 친 뒤 10085ms 만에 확정 알림',
          '15000ms — 다시 움직인 S1 의 서버 순번 5 쓰기는 고유 키가 거절 · S1 은 문서를 내려놓음',
          '20070ms — 끊겼던 C 의 편집 셋을 기준 순번 2 뒤의 넷에 맞춰 변환해 7 ~ 9 · 끝에 모두 #crafted?!',
          '계산 — S1 이 멈춘 2042ms 부터 S2 가 다시 확정한 12040ms 까지 9998ms',
        ]}
      />
    </C4DynamicDiagram>
  );
}
