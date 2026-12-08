/**
 * 실시간 공동 편집 — 도식 넷이 함께 쓰는 상자 자리와 화살표 그리기.
 *
 * 개념도와 시나리오 경로 그림의 상자 이름·자리가 같아야 한다(명세 SD11). 그래서 자리를 여기 한 곳에 둔다.
 * 색·글꼴은 foundation 과 frame 의 TONE 에서만 온다. 틀은 승차 공유 배차 매칭 편의 _dispatch-layout.tsx 를 이어 썼다.
 */
import { Edge, useVizFoundation } from '@centurio1987/bbangto-ui-visualization';
import { RoleBox, TONE, type Role } from '../../../../viz/frame/frame';

export const W = 912;
const H = 100;

export type Box = { x: number; y: number; w: number; h?: number; role: Role; tag: string; name: string; note: string };

/**
 * 개념도의 일곱 상자. 위 줄은 클라이언트, 가운데 줄은 배정 저장소 · 연결 서버 · 접속자 표시 중계,
 * 아래 줄은 편집 기록 저장소 · 문서 서버 · 스냅숏 저장소다. 연결 서버와 문서 서버가 가운데 기둥이고,
 * 저장소는 그 둘의 옆에 두어 화살표가 서로 건너지 않게 했다.
 */
export const CLIENT: Box = { x: 356, y: 110, w: 200, h: H, role: 'person', tag: 'CLIENT · BROWSER TAB', name: '클라이언트', note: '사본에 바로 넣음 · 쌓아 둠' };
export const ASSIGN: Box = { x: 24, y: 330, w: 200, h: H, role: 'database', tag: 'ASSIGNMENT', name: '배정 저장소', note: '문서 ID → 문서 서버 · 세대 번호' };
export const CONN: Box = { x: 356, y: 330, w: 200, h: H, role: 'container', tag: 'WEBSOCKET GATEWAY', name: '연결 서버', note: '문서 ID 로 넘김 · 문서 안 둠' };
export const PRESENCE: Box = { x: 688, y: 330, w: 200, h: H, role: 'container', tag: 'PRESENCE RELAY', name: '접속자 표시 중계', note: '메모리로만 전함' };
export const LOG: Box = { x: 24, y: 550, w: 200, h: H, role: 'database', tag: 'EDIT LOG', name: '편집 기록 저장소', note: '(문서 ID · 서버 순번) 고유 키' };
export const DOC: Box = { x: 356, y: 550, w: 200, h: H, role: 'container', tag: 'DOC SERVER', name: '문서 서버', note: '변환 · 서버 순번 · 적고 알림' };
export const SNAP: Box = { x: 688, y: 550, w: 200, h: H, role: 'database', tag: 'SNAPSHOTS', name: '스냅숏 저장소', note: '1,000 건마다 문서 전체' };
/**
 * 개념도 밖 배포 세부 — 웹소켓 연결이 지나는 연결 서버 앞단의 부하 분산(명세 SD11, 1.1.0).
 * 개념도 상자가 아니라 경로 그림에만 그린다. 정식 설명은 기술 항목 「연결 서버」 안의 문단이다.
 */
export const LB: Box = { x: 380, y: 240, w: 152, h: 60, role: 'process', tag: 'LB', name: '부하 분산', note: '' };

export function Boxes({ boxes }: { boxes: Box[] }) {
  return (
    <>
      {boxes.map((b) => (
        <RoleBox
          key={b.tag + b.name + b.x + b.y}
          x={b.x}
          y={b.y}
          w={b.w}
          h={b.h}
          role={b.role}
          tag={b.tag}
          name={b.name}
          note={b.note || undefined}
        />
      ))}
    </>
  );
}

type P = { x: number; y: number };

export type LaneSpec = {
  from: P;
  to: P;
  waypoints?: P[];
  dashed?: boolean;
  /** 화살표 곁에 적는 글 — 줄마다 한 문장 조각. 통신 방식과 빈도(또는 시각)를 적는다. */
  lines: string[];
  lx: number;
  ly: number;
  anchor?: 'start' | 'middle' | 'end';
  /** 시나리오 단계 번호. 있으면 배지를 (bx, by) 에 그린다. */
  order?: number;
  bx?: number;
  by?: number;
};

export function Badge({ x, y, n }: { x: number; y: number; n: number }) {
  const f = useVizFoundation();
  const ink = f.node.process.tagColor;
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={TONE.sunken} stroke={ink} strokeWidth={1.6} />
      <text x={x} y={y + 4} textAnchor="middle" fontFamily={f.typography.monoFont} fontSize={11.5} fontWeight={700} fill={ink}>
        {n}
      </text>
    </g>
  );
}

export function Lane({ spec }: { spec: LaneSpec }) {
  const f = useVizFoundation();
  const ink = f.node.process.tagColor;
  return (
    <g>
      <Edge
        from={spec.from}
        to={spec.to}
        waypoints={spec.waypoints}
        routing="orthogonal"
        markerEnd="arrow"
        strokeDasharray={spec.dashed ? '6 3' : undefined}
        stroke={ink}
      />
      {spec.lines.map((line, i) => (
        <text
          key={line}
          x={spec.lx}
          y={spec.ly + i * 15}
          textAnchor={spec.anchor ?? 'middle'}
          fontFamily={f.typography.bodyFont}
          fontSize={12}
          fill={ink}
        >
          {line}
        </text>
      ))}
      {spec.order !== undefined && <Badge x={spec.bx ?? spec.lx} y={spec.by ?? spec.ly} n={spec.order} />}
    </g>
  );
}

/**
 * 개념도의 화살표 자리. 시나리오 그림은 글만 바꿔 쓰고, 클라이언트와 연결 서버 사이의 두 화살표는 부하 분산에서 두 토막으로 나눈다.
 * 클라이언트 ↔ 연결 서버, 연결 서버 ↔ 문서 서버는 오가는 메시지가 달라 화살표를 둘씩 둔다.
 */
export const PATH = {
  send: { from: { x: 406, y: 210 }, to: { x: 406, y: 330 } },
  push: { from: { x: 506, y: 330 }, to: { x: 506, y: 210 } },
  lookup: { from: { x: 356, y: 380 }, to: { x: 224, y: 380 } },
  toPresence: { from: { x: 556, y: 362 }, to: { x: 688, y: 362 } },
  fromPresence: { from: { x: 688, y: 400 }, to: { x: 556, y: 400 } },
  forward: { from: { x: 406, y: 430 }, to: { x: 406, y: 550 } },
  reply: { from: { x: 506, y: 550 }, to: { x: 506, y: 430 } },
  own: { from: { x: 370, y: 550 }, waypoints: [{ x: 370, y: 505 }, { x: 124, y: 505 }], to: { x: 124, y: 430 } },
  write: { from: { x: 356, y: 600 }, to: { x: 224, y: 600 } },
  snap: { from: { x: 556, y: 600 }, to: { x: 688, y: 600 } },
} as const;

/** 부하 분산을 지나는 화살표 — 앞 토막에 글을 달고, 뒤 토막은 글 없이 잇는다. */
export const VIA = {
  sendIn: { from: { x: 406, y: 210 }, to: { x: 406, y: 240 } },
  sendOut: { from: { x: 406, y: 300 }, to: { x: 406, y: 330 } },
  pushIn: { from: { x: 506, y: 330 }, to: { x: 506, y: 300 } },
  pushOut: { from: { x: 506, y: 240 }, to: { x: 506, y: 210 } },
} as const;
