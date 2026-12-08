// @relation relate
// @viz-type VT-113
// 역할 규약: 칸이 시스템의 앱 · 서버 · 저장소 하나씩이라 RoleBox 로 그린다(_collab-layout.tsx). 상자 이름과 자리는 개념도와 같다.
// 클라이언트 다섯(A ~ E)은 한 칸에 묶어 적었다. 웹소켓 연결이 앞단의 부하 분산을 지나므로 「부하 분산」(LB)을 그린다.
// 코드는 부하 분산을 흉내 내지 않는다. 이 시나리오에 나오지 않는 배정 저장소 · 접속자 표시 중계 · 스냅숏 저장소는 그리지 않는다.
// 출처: code/expected-output.txt 의 시나리오 2 줄(편집 40 개 · 메시지 28 개 · 변환 251 번 · 780ms · 740ms · 여섯 글).
// 405ms 는 E 가 보낸 뒤 확정 알림까지(왕복 400 + 쓰기 5, 계산)이다. 5ms 는 모형의 편집 기록 쓰기 시간(code/ 의 LOGW, 규모 추정의 가정)이고,
// 쓰기는 도착하면 바로(WRITE_AT = 0), 확정 알림 · 방송은 도착 뒤 5ms(ACK_AT = LOGW, 계산)에 나간다. 배지 번호는 본문 시나리오 2 의 단계 번호다.
// 4단계(결과)와 5단계(변환 없이 넣은 비교)는 화살표가 아니라 결과라 콜아웃 곁에 배지를 그렸다.
// 화살표 라벨에는 나가는 상자의 일만 적는다. 받는 쪽의 변환(문서 서버 · 클라이언트)은 본문 2 · 3단계가 맡는다.
//
// 주장: 다섯 명이 120ms 마다 친 편집 40 개는 확정 알림을 기다리는 동안 쌓였다가 메시지 28 개로 가고, 문서 서버가 기준 순번 뒤의
// 편집에 맞춰 변환해 서버 순번을 붙이면 서버의 문서와 다섯 사본이 한 글이 된다. 변환 없이 넣으면 여섯 글로 갈라진다.
import { C4DynamicDiagram } from '@centurio1987/bbangto-ui-visualization';
import { Callout, DiagramHeader, GUTTER } from '../../../../viz/frame/frame';
import { Badge, Boxes, CLIENT, CONN, DOC, LB, Lane, LOG, PATH, VIA, W } from './_collab-layout';

const LANES = [
  { ...VIA.sendIn, lines: ['웹소켓 · 120ms 마다(설정) 친 편집 40 개', '확정 알림 전에는 쌓아 두었다가', '메시지 28 개로'], lx: 368, ly: 224, anchor: 'end' as const, order: 1, bx: 150, by: 220 },
  { ...VIA.sendOut, lines: ['웹소켓 · 걸린 시간은 한 방향 지연에 포함'], lx: 396, ly: 319, anchor: 'end' as const },
  { ...PATH.forward, lines: ['서버 사이 웹소켓', '편집 메시지 28 개를 넘김', '보낸 뒤 한 방향 지연에 도착'], lx: 396, ly: 458, anchor: 'end' as const, order: 2, bx: 200, by: 472 },
  { ...PATH.write, lines: ['쓰기 · 서버 순번 1 ~ 40', '도착하면 바로', '한 번에 5ms(가정)'], lx: 290, ly: 552 },
  { ...PATH.reply, lines: ['서버 사이 웹소켓', '확정 알림 · 방송', '편집 기록에 적은 뒤 · 도착 뒤 5ms(계산)'], lx: 516, ly: 476, anchor: 'start' as const, order: 3, bx: 690, by: 472 },
  { ...VIA.pushIn, lines: ['웹소켓 · 걸린 시간은 한 방향 지연에 포함'], lx: 516, ly: 319, anchor: 'start' as const },
  { ...VIA.pushOut, lines: ['웹소켓 · 확정 알림 · 방송을 넘김', '확정 알림 친 뒤 최대 780ms', '다른 화면 친 뒤 최대 740ms'], lx: 544, ly: 224, anchor: 'start' as const, order: 3, bx: 800, by: 220 },
];

export default function Scenario2Path() {
  return (
    <C4DynamicDiagram width={W} height={870} title="시나리오 2 — 다섯 명이 한 문장을 함께 고침">
      <DiagramHeader eyebrow="Scenario 2 · C4 dynamic" title="편집 40 개가 메시지 28 개로 가고 한 글로 모인다(변환 없이는 여섯 글)" />
      <Boxes
        boxes={[
          { ...CLIENT, tag: 'A ~ E', note: '한 방향 40 ~ 200ms(설정)' },
          LB,
          { ...CONN, note: '문서의 메시지를 모두 S1 에' },
          { ...DOC, tag: 'DOC SERVER S1', note: '변환 251 번' },
          { ...LOG, note: '서버 순번 1 ~ 40' },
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
          'ot — 편집 40 개가 메시지 28 개로, 서버 변환 251 번',
          'ot — 서버의 문서 · 다섯 사본 · 편집 기록을 다시 적용한 글이 하나, 확정 알림 친 뒤 최대 780ms · 다른 화면 친 뒤 최대 740ms',
          '계산 — E 가 보낸 뒤 확정 알림까지 405ms = 왕복 400 + 쓰기 5, 그동안 약 3.4 번 칠 시간(405 ÷ 120)',
          '변환 없이 받은 순서대로 — 같은 사건열에서 서버와 다섯 사본이 여섯 글',
        ]}
      />
      <Badge x={720} y={739} n={4} />
      <Badge x={610} y={777} n={5} />
    </C4DynamicDiagram>
  );
}
