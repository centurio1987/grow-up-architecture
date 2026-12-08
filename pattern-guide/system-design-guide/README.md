# 시스템 설계 사례 가이드 인덱스

문제(요구) 하나마다 그 문제를 가장 잘 푸는 시스템 구조를 한 편으로 보이는 가이드 모음입니다. 각 편은 명세 `system-design-guide`(`.claude/authoring/specs/system-design-guide/`)의 절 구성을 따라 시스템 개념도 · 시나리오 · 개념도에 든 기술의 설명 · 세 언어(Java · TypeScript · Rust) 구현 코드를 담습니다.

패턴 가이드가 해법 하나를 한 편으로 다룬다면, 이 계열은 요구 수치가 주어졌을 때 어떤 구조를 왜 고르는지를 한 편으로 다룹니다. 편마다 붙은 사례 번호(`RT-01` 등)와 계열 이름은 사례 목록 [system-design-cases-2026-11-13.md](../research/system-design-cases-2026-11-13.md) 2절의 것입니다.

> GoF 디자인 패턴 인덱스: [PATTERNS.md](../../PATTERNS.md) · 분석 패턴 인덱스: [README.md](../ddd-analysis-pattern-guide/README.md)

## RT 실시간 전달

같은 값이나 메시지를 많은 연결에 빠르게 보내야 하는 문제입니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| RT-01 | 라이브 동시 시청자 수 | 연결을 가진 에지가 세고, 합계는 1초에 한 번 모두에게 보냄 | [live-viewer-count-guide_v1.1.1.md](live-viewer-count/live-viewer-count-guide_v1.1.1.md) |
| RT-03 | 대형 그룹 채팅 | 방 프로세스 한 곳이 순번을 붙여 로그에 먼저 쓰고, 중계 서버는 그 방을 보고 있는 연결에만 보내며, 놓친 것은 마지막 순번 이후를 로그에서 읽음 | [large-group-chat-guide_v1.0.0.md](large-group-chat/large-group-chat-guide_v1.0.0.md) |
| RT-08 | 알림 대량 발송 | 요청을 중복 방지 키와 함께 저장소에 먼저 적고 급한 · 보통 · 캠페인 세 줄의 우선순위 큐에 넣으며, 발송사 응답마다 재시도(재시도도 할당량 확인) · 기기 토큰 지움 · 실패 큐로 가르고, SMS 는 발송사 둘과 차단기로 이중화 | [notification-fanout-guide_v1.0.0.md](notification-fanout/notification-fanout-guide_v1.0.0.md) |

## CT 경합과 정합성

여러 요청이 같은 자원을 동시에 차지하려 하고, 결과가 한 건도 틀리면 안 되는 문제입니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| CT-01 | 선착순 쿠폰 발급 | 판정은 Redis 명령 하나씩, 기록은 큐 뒤에서, 마지막 확인은 DB 유니크 제약 | [first-come-coupon-guide_v1.1.1.md](first-come-coupon/first-come-coupon-guide_v1.1.1.md) |
| CT-03 | 티켓 예매와 좌석 선점 | 대기실이 입장 속도를 정하고, 좌석은 점유 번호와 만료 시각을 단 조건부 UPDATE 한 문장으로 붙잡음 | [ticket-seat-hold-guide_v1.0.0.md](ticket-seat-hold/ticket-seat-hold-guide_v1.0.0.md) |
| CT-05 | 결제 · 송금 중복 방지 | 멱등 키를 결제와 같은 트랜잭션에 쓰고, 결과를 모르는 결제는 실패 대신 「알 수 없음」으로 두어 같은 키로 다시 물음 | [payment-idempotency-guide_v1.0.0.md](payment-idempotency/payment-idempotency-guide_v1.0.0.md) |

## AG 집계와 근사

많은 이벤트를 모아 수를 내야 하고, 한 건도 틀리면 안 되는지 근사로 충분한지에 따라 구조가 갈리는 문제입니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| AG-03 | 광고 클릭 집계 | 클릭 ID 로 거른 뒤 클릭 시각 1분 창으로 세고, 결과는 (광고 ID, 분 시작) 을 결과 ID 로 삼아 체크포인트마다 트랜잭션으로 커밋해 결과 표가 덮어씀 | [ad-click-aggregation-guide_v1.0.0.md](ad-click-aggregation/ad-click-aggregation-guide_v1.0.0.md) |

## RD 읽기 증폭

읽기가 쓰기보다 훨씬 많아서, 보여 줄 결과를 읽을 때 모을지 쓸 때 미리 넣어 둘지에 따라 구조가 갈리는 문제입니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| RD-01 | 홈 타임라인 | 일반 계정의 글은 30일 안에 접속한 팔로워의 Redis 정렬 집합(글 ID, 최근 800개)에 미리 넣고, 큰 계정의 글은 읽을 때 섞으며, 페이지는 max_id · since_id 로 넘김 | [home-timeline-guide_v1.0.0.md](home-timeline/home-timeline-guide_v1.0.0.md) |

## GE 위치와 매칭

움직이는 대상의 위치를 계속 갱신하며 가까운 것끼리 짝지어야 하는 문제입니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| GE-02 | 승차 공유 배차 매칭 | 기사 위치는 한 변 1 km 셀의 ID 로 일관 해싱한 노드의 Redis 정렬 집합에 덮어쓰고, 찾을 때는 둘레 9칸에서 30초 안에 위치를 보낸 기사만 읽으며, 제안 · 수락 · 거두기는 기사 기록 한 행에 요청 ID 와 만료 시각을 단 조건부 쓰기로 하고, 요청은 멱등 키를 먼저 적어 하나로 처리함 | [ride-hailing-dispatch-guide_v1.0.0.md](ride-hailing-dispatch/ride-hailing-dispatch-guide_v1.0.0.md) |

## SY 협업과 동기화

여러 사람이 같은 데이터를 함께 고치면서도 모두 같은 결과를 보아야 하는 문제입니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| SY-01 | 실시간 공동 편집 | 클라이언트는 친 편집을 자기 사본에 바로 넣고 확정 알림 전에는 쌓아 두었다가 한 메시지로 보냄. 문서 하나를 맡은 문서 서버가 기준 순번 뒤에 서버 순번을 붙인 편집에 맞춰 변환하고 (문서 ID · 서버 순번) 고유 키로 편집 기록에 적은 뒤 확정을 알림. 다시 온 편집은 (클라이언트 ID · 클라이언트 순번)으로 알아봐 한 번만 넣음 | [collaborative-editing-guide_v1.0.0.md](collaborative-editing/collaborative-editing-guide_v1.0.0.md) |

## IN 공통 부품

다른 문제들이 함께 쓰는 부품입니다. 부품 가운데 단독 문제로도 성립하는 것만 한 편으로 다룹니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| IN-01 | API 처리율 제한 | 리전마다 Redis 에서 Lua 한 번으로 근사 창을 세고, Redis 가 멈추면 서버마다 토큰 버킷으로 열어 둠 | [api-rate-limiting-guide_v1.0.0.md](api-rate-limiting/api-rate-limiting-guide_v1.0.0.md) |

## AI AI 서비스

비싸고 느린 모델 추론을 많은 사용자에게 나눠 줘야 하는 문제입니다.

| 사례 | 문제 | 고른 구조 | 가이드 |
| --- | --- | --- | --- |
| AI-01 | LLM 채팅 서비스 | 답은 연결과 떼어 토큰 다섯 개마다 순번을 붙여 토큰 기록(Redis Streams)에 적고, 스트림 게이트웨이는 `Last-Event-ID` 다음 순번부터 보내며, GPU 앞에는 유료 · 무료 줄을 두고 줄마다 한도를 넘으면 받은 즉시 429 와 Retry-After 로 거절하고, 조각 사이 시간 제한과 GPU 작업자마다 차단기를 둠 | [llm-chat-streaming-guide_v1.0.0.md](llm-chat-streaming/llm-chat-streaming-guide_v1.0.0.md) |
