// @relation relate
// @viz-type VT-110
// 역할 규약: 칸이 시스템의 앱 · 서버 · 저장소 하나씩이라 RoleBox 로 그린다(_collab-layout.tsx) — 클라이언트는 person,
// 여러 대가 뜨는 연결 서버 · 문서 서버 · 접속자 표시 중계는 container, 배정 저장소 · 편집 기록 저장소 · 스냅숏 저장소는 database.
// 출처: 리서치 노트 system-design-collaborative-editing-2026-12-02 1절(추천 구조) · 4-1(클라이언트) · 4-2(문서 서버와 변환) ·
// 4-3(문서 배정과 소유) · 4-4(편집 기록과 스냅숏) · 4-5(다시 보내기) · 4-7(접속자 표시).
// 스냅숏 1,000 건 · 소유 갱신 3초 · 넘기기 10초는 이 가이드의 설정이다(code/ 의 SNAP 은 모형의 3 건).
// 초당 3번은 Canva 마우스 포인터가 첫 단계에 둔 목표, 30초는 Yjs awareness 의 규약이다. 10초마다 다시 보내기는 그 규약의 짝 문장
// (「Hence each client must broadcast its own awareness state in a regular interval …」)을 따른 이 가이드의 판단이다
// (메시지 하나가 사라져도 20초 만에 다음 것이 옴. 15초면 하나만 사라져도 30초 경계에 걸림).
// 연결 서버가 소유 기록을 1초마다 다시 읽는 것, 맞추기 알림, 다시 맞추기(놓친 편집을 먼저 받은 뒤 방송 대상에 들어감), 들어올 때 접속자 표시를 서로 보내기도 이 가이드의 판단이다.
// 서버 사이(연결 서버 ↔ 문서 서버 · 접속자 표시 중계)도 오래 열어 두는 웹소켓으로 주고받는다고 본다(판단, 본문 개념도 아래 문단).
//
// 주장: 클라이언트는 사본에 바로 넣고 확정 알림을 기다리는 동안 친 편집을 쌓아 두었다가 한 메시지로 보낸다. 연결 서버는 배정 저장소에 적힌
// 문서 서버에 넘기고, 문서 서버는 기준 순번 뒤의 편집에 맞춰 변환해 서버 순번을 붙인 뒤 편집 기록 저장소에 고유 키로 적고 나서
// 확정 알림과 방송을 보낸다. 커서와 접속 여부는 편집 기록에 적지 않고 접속자 표시 중계로 따로 오간다.
import { C4ContainerDiagram } from '@centurio1987/bbangto-ui-visualization';
import { Callout, DiagramHeader, GUTTER } from '../../../../viz/frame/frame';
import { ASSIGN, Boxes, CLIENT, CONN, DOC, Lane, LOG, PATH, PRESENCE, SNAP, W } from './_collab-layout';

const LANES = [
  { ...PATH.send, lines: ['웹소켓 · 쌓아 둔 편집을 한 메시지로', '기다리는 편집이 없으면 바로 보냄', '있으면 확정 알림이 올 때', '커서 · 접속 여부도 같은 연결로 오감'], lx: 396, ly: 250, anchor: 'end' as const },
  { ...PATH.push, lines: ['웹소켓 · 확정마다', '확정 알림 · 방송', '필요할 때 맞추기 알림'], lx: 516, ly: 234, anchor: 'start' as const },
  { ...PATH.lookup, lines: ['읽기 · 문서를 열 때', '그 뒤 1초마다'], lx: 290, ly: 352 },
  { ...PATH.toPresence, lines: ['서버 사이 웹소켓', '클라이언트마다 초당 3번까지', '커서 · 접속 여부', '가만히 있어도 10초마다'], lx: 622, ly: 302 },
  { ...PATH.fromPresence, lines: ['서버 사이 웹소켓', '같은 문서로 보냄', '받을 때마다'], lx: 622, ly: 420 },
  { ...PATH.forward, lines: ['서버 사이 웹소켓 · 받을 때마다', '편집 메시지'], lx: 396, ly: 476, anchor: 'end' as const },
  { ...PATH.reply, lines: ['서버 사이 웹소켓 · 편집 기록에 적은 뒤', '확정 알림 · 방송'], lx: 516, ly: 476, anchor: 'start' as const },
  { ...PATH.own, lines: ['조건부 쓰기', '소유를 잡을 때 · 갱신 3초마다'], lx: 134, ly: 524, anchor: 'start' as const },
  { ...PATH.write, lines: ['쓰기 · 확정마다(묶어서)', '읽기 · 이어받을 때', '앞 기록이 필요할 때'], lx: 290, ly: 622 },
  { ...PATH.snap, lines: ['쓰기 · 1,000 건마다', '읽기 · 이어받을 때'], lx: 622, ly: 622 },
];

export default function CollabContainers() {
  return (
    <C4ContainerDiagram width={W} height={912} title="실시간 공동 편집의 일곱 상자">
      <DiagramHeader eyebrow="Collaborative editing · containers" title="내 화면에는 바로 넣고, 문서 서버 한 대가 순서를 정해 적은 뒤에 알린다" />
      <Boxes boxes={[CLIENT, ASSIGN, CONN, PRESENCE, LOG, DOC, SNAP]} />
      {LANES.map((l) => (
        <Lane key={l.lines[0] + l.from.x + l.from.y} spec={l} />
      ))}
      <Callout
        x={GUTTER}
        y={680}
        width={864}
        label="규칙"
        tone="sunken"
        lines={[
          '클라이언트 — 사본에 바로 넣고, 확정 알림을 기다리는 동안 친 편집은 쌓아 두었다가 한 메시지로 보냄',
          '문서 서버 — 기준 순번 뒤의 편집에서 같은 (클라이언트 ID · 클라이언트 순번)을 찾으면 다시 적용하지 않음',
          '문서 서버 — 나머지는 그사이 서버 순번이 붙은 편집에 맞춰 변환하고 서버 순번을 붙임 · 같은 자리 넣기는 클라이언트 ID 가 작은 쪽이 왼쪽',
          '편집 기록 저장소 — 문서 서버가 (문서 ID · 서버 순번) 고유 키로 적고, 기록에 있다고 안 뒤에만 확정 알림 · 방송(답이 없으면 같은 서버 순번 · 같은 편집으로 다시 적음)',
          '배정 저장소 — 갱신이 10초 동안 없는 문서는 연결 서버가 고른 다른 문서 서버가 조건부 쓰기로 잡고, 스냅숏과 그 뒤 기록으로 이어받음',
          '맞추기 알림 — 문서 서버가 바뀌었거나 같은 문서 서버로 가는 웹소켓을 다시 열었으면 연결 서버가 클라이언트에 보냄',
          '다시 맞추기 — 연결이 다시 이어지거나 맞추기 알림을 받거나 서버 순번의 사이가 비면 보낸 편집과 쌓아 둔 편집을 보내고, 서버가 그 편집을 적은 뒤 놓친 편집부터 받음',
          '접속자 표시 — 편집 기록에 적지 않음 · 가만히 있어도 10초마다 다시 보냄(판단) · 30초 넘게 소식이 없으면 목록에서 뺌',
          '들어올 때 — 들어온 쪽은 문서나 놓친 편집을 받은 뒤 들어왔다는 표시를 보내고, 표시를 받은 쪽도 그 기준 순번까지 받은 뒤 한 번 보냄(판단)',
        ]}
      />
    </C4ContainerDiagram>
  );
}
