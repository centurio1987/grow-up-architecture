# 리서치 노트 — 실시간 공동 편집: 모두 바로 고치고, 결국 같은 글을 보게

- 조사일: 2026-12-02. 자료 조사는 조사 워커 넷이 했습니다(OT 와 Google Docs · CRDT · Figma 와 Canva 의 운영 · 요구와 규모와 접속자 표시). 조사 워커의 도구는 본문을 요약해 돌려주는 방식이라 워커가 옮긴 문장을 그대로 믿지 않고, 같은 날 원문 62편을 다시 받아 문자열을 맞췄습니다(10절).
- 쓰임: [시스템 설계 사례 가이드](system-design-guide-plan-2026-11-13.md) 1차 묶음의 열째 편(`collaborative-editing` 가칭 · 사례 목록 [SY-01](system-design-cases-2026-11-13.md)) 집필 입력입니다. 카드 `KAN-002.3-8DTJ6W` S22 의 산출물입니다.
- 표기: (계산)은 출처 수치로 이 노트가 계산한 값, (가정)은 가이드가 상황을 정하려고 둔 값, (판단)은 출처로 확정되지 않은 이 노트의 추정입니다. 확인하지 못한 것은 「확인 안 함」으로 적었습니다. 출처 번호는 `W` 로 시작합니다(앞 노트의 `V` · `C` · `L` · `P` · `T` · `G` · `K` · `N` · `M` · `Q` · `U` 와 겹치지 않게). 사례 목록 SY-01 행의 근거와 이 노트 번호의 대응은 HI google-docs = W1 · GM = W2 · P = W3 · B28 = W5 · B13 = W29 · B25 = W33 · B27 = W35 입니다.
- **사례마다 시점이 다릅니다.** Jupiter 논문은 1995 년, Neil Fraser 의 글은 2009-01 입니다. Google Docs 블로그 넷은 2010-05-11 · 2010-09-21 · 09-22 · 09-23(요약 글 09-28)이고 Wave 백서는 2010-07 판입니다. Figma 글은 2016-09-28 · 2017-03-06 · 2018-05-02 · 2019-10-16 · 2020-10-27 · 2022-10-20 이고, Canva 는 2021-05-27(편집 연결) · 2024-08-15(마우스 포인터), Zed 는 2022-12-01 입니다. 2010 년의 Google 구조와 「50 simultaneous editors」를 지금 값처럼 쓰지 않습니다. 도움말 · 라이브러리 문서는 조회일의 현재 판입니다.
- **교육용 자료의 한계.** Hello Interview Google Docs(W1, 2024-07-14)는 기능 요구 넷과 범위 밖 셋까지만 열리고, 비기능 요구 · 규모 · 구조 절은 원문에 제목만 있습니다(원문 텍스트에서 제목 바로 뒤에 다음 제목이 오는 것을 확인함). Educative(W2)는 요구 절까지 열리고 자원 추정 절은 제목만 보입니다. system-design-primer(W3)는 「Design Google docs」 항목에 링크 둘만 달았습니다. **그래서 3절의 규모는 회사 · 교육 자료의 값이 아니라 가정과 계산입니다.**
- **앞 편(S21)에서 되먹인 것.** GE-02 는 게이트가 8라운드까지 갔고, 4라운드부터는 부품 하나가 멈추거나 잃을 때 어기는 요구 행을 라운드마다 새 경우에서 하나씩 놓쳤습니다. 그래서 (1) 부품마다 멈출 때와 잃을 때 어기는 요구 행을 4-10 의 표로 먼저 정했고, 표의 칸마다 4-9 남는 한계의 번호를 달았습니다. (2) 앞 편에서 두 뜻으로 걸린 「n행」 · 「칸」과 미검증 표시와 겹치는 「확인」을 0절에서 한 뜻으로 정했습니다. (3) 인용 둘레의 세기 낱말(up to · approximately · goal · can)을 10절 「세기」 칸에 원문 그대로 옮겼습니다. (4) 앞 노트의 「공개 부분에 없음」이 틀렸던 일을 되풀이하지 않으려고, 유료 · 미공개라고 적은 곳은 모두 원문 텍스트를 열어 다시 봤습니다.
- **조사 워커 주장 정정 여덟.** (1) Sun 외 2018 초록을 워커 B 는 `After over one decade later` 로 시작하게 옮겼으나 원문은 「Over one decade later, however」입니다. (2) Zed 의 문장은 소문자로 시작합니다(「in practice, collaborators are often inserting individual characters」). (3) 워커 A 는 블로그 1편의 날짜가 21일과 28일로 다르다고 적었으나, 두 쪽은 본문이 다른 두 글입니다. 21일(화)은 Drive 블로그의 1편이고(W7, 사본 PDF), 28일(화)은 Cloud 블로그가 같은 제목으로 시리즈를 소개한 짧은 글입니다(W10). (4) 워커 D 는 W1 · W32 의 게시일을 「확인 안 함」으로 적었으나 원문 메타데이터에 `datePublished` 2024-07-14(W1) · 2026-07-28(W32)이 있습니다. (5) 워커 A · D 는 「up to 100 people … at the same time」 문장을 원문 그대로 확인하지 못했다고 적었으나 W20 원문에 있습니다. (6) 워커 B 는 crdt-benchmarks B4 의 편집 수를 「확인 안 함」으로 적었으나 README 에 편집 259,778 건이 있습니다. 그중 삽입은 182,315 건 · 삭제는 77,463 건입니다. 최종 문서는 104,852자입니다. (7) 워커 C 는 Figma Rust 글의 원래 주소 본문을 확인하지 못했다고 적었으나 다시 받은 원문에 본문과 `datePublished` 2018-05-02 가 있습니다. (8) 워커 C 는 Canva 의 1 · 2 · 4초 재연결 예를 「확인 안 함 수준」으로 적었으나 원문에 「after a second, then two seconds, then four」가 있습니다.
- **집필 뒤 정정 일곱(2026-12-04).** 가이드의 게이트에서 출처의 앞뒤 문장과 대상을 다시 보고 고쳤습니다. (1) CP2 조건의 근거를 2차 자료(W14)에서 1차 자료(W48)로 바꿨습니다(1절 · 4-2 · 9절 7). (2) Fraser 방식의 이름을 차분 동기화로, 「will be patched out」의 대상을 끼워 넣지 못한 차이로 고쳤습니다(4-6 · 6절 f). (3) Canva 포인터의 초당 3 번 · Redis 중계 · 측정은 첫 단계의 값이고 뒤에 WebRTC 로 옮겼다고 적었습니다(4-7 · 7절). (4) Canva 의 재연결 1 · 2 · 4초는 예이고 지터는 권고입니다(4-6 · 7절). (5) Fugue 표 I 을 방향마다 나눠 적었습니다(4-8 · 6절 b). (6) 문단 잠금은 원문이 적은 이유와 잠금을 잡지 못한 편집의 처리로 고쳤습니다(6절 e). (7) Automerge 83MB 는 글쓴이가 같은 글에서 거둔 옛 비판이라 지금 표의 값을 함께 적고, 인과 순서 방송의 전제는 연산 기반에 한정했습니다(6절).
- **집필 뒤 정정 둘(2026-12-05).** (1) Fugue 표 I 의 거꾸로 넣기 칸을 원문과 다시 맞췄습니다. Jupiter 는 두 칸 모두 끼어드는 예를 찾지 못했고, Yjs 는 한 사본이 다 칠 때 예를 찾지 못했고 여러 사본이 이어 칠 때 끼어들 수 있습니다. Yjs 의 앞으로 칸은 진행 중인 원고의 증명입니다(4-8 · 6절 b). (2) Canva 는 WebRTC 로 옮기는 동안(원문의 「Migration from the WebSocket solution」 절) 그 연결을 열지 못한 상대에게 웹소켓 길을 함께 쓰고 갱신을 두 길에 모두 보낸다고 적었습니다(4-7).

### 명세 절과 이 노트의 대응

| 명세 절(`system-design-guide` 1.1.2) | 이 노트에서 읽을 곳 |
| --- | --- |
| `requirements` 문제와 요구사항 | 0절 · 1절 · 2절 |
| `estimation` 규모 추정 | 3절 |
| `diagram` 개념도 · `tech.item` 기술 상세 설명 | 4절(4-1 클라이언트 · 4-2 문서 서버와 변환 · 4-3 문서 배정과 소유 · 4-4 편집 기록과 스냅숏 · 4-5 다시 보내기와 멱등 · 4-6 끊김과 오프라인 · 4-7 접속자 표시 · 4-8 같은 자리 동시 입력 · 4-9 남는 한계 · 4-10 부품 × 멈춤 · 잃음 표) |
| `detail.scenario` 시나리오 셋 | 5절 |
| `alternatives` 후보 · 결정 · 전환점 | 6절 |
| `example.context` · `example.impl` 구현 코드 | 8절 |
| `fit` 요구 충족 확인 | 2절의 요구 후보 · 4-9 의 행 목록 · 4-10 의 표 · 8절의 출력에 고정할 값 |
| `example.realworld` 실제 사례 | 7절 |
| `selfcheck` 스스로 점검하기 | 4-10 의 표 · 5절의 반례 · 6절의 전환점 |
| `refs` 참고 자료 | 11절(본문이 쓴 출처만 옮김) |

## 0. 낱말 — 한 뜻으로 정해 둘 것

앞 편들에서 같은 낱말을 두 뜻으로 써서 게이트에 걸렸습니다. 이 편에서 헷갈리기 쉬운 낱말은 아래 뜻으로만 씁니다(판단). 가이드는 이 낱말들을 처음 나오는 자리(개념도와 그 대체 텍스트 · 문제 절 포함)에서 풀어야 합니다.

| 낱말 | 이 편의 뜻 | 쓰지 않는 뜻(그때 쓸 말) |
| --- | --- | --- |
| 편집 | 사람이 한 번 고친 것 하나. 이 편의 모형에서는 글자 하나 넣기나 지우기 | 출처의 operation · change 도 편집으로 옮김. 「연산」은 쓰지 않음 |
| 사본 | 클라이언트가 메모리에 가진 문서 | 서버 메모리의 문서(→ 서버의 문서), 저장소의 복제(→ 복제본) |
| 변환 | 늦게 도착한 편집의 위치를 그사이 확정된 편집에 맞춰 고치는 일(OT 의 transform) | 형식 바꾸기(→ 바꾸기) |
| 문서 서버 | 한 문서를 맡아 메모리에 최신 문서와 서버 순번을 두고 편집의 순서를 정하는 서버 프로세스 | 연결 서버 |
| 연결 서버 | 클라이언트의 웹소켓 연결을 받아 문서 ID 로 문서 서버에 넘기는 서버. 문서 상태를 두지 않음 | 문서 서버 |
| 서버 순번 | 문서 서버가 확정한 편집에 붙이는 번호. 문서마다 1 부터 1 씩 늘어남(revision) | 버전 |
| 기준 순번 | 클라이언트가 편집을 보낼 때 그때까지 받은 마지막 서버 순번 | 서버 순번 |
| 클라이언트 ID · 클라이언트 순번 | 편집을 만든 클라이언트의 이름과 그 클라이언트가 자기 편집에 1 부터 붙이는 번호(ShareDB 의 src · seq) | 서버 순번 |
| 확정 | 문서 서버가 편집에 서버 순번을 붙여 편집 기록 저장소에 적은 것 | 화면에 보인 것 |
| 확정 알림 | 확정했다는 것을 그 편집을 보낸 클라이언트에 알리는 메시지(ack) | 「확인」(이 노트의 「확인 안 함」은 미검증 표시) |
| 방송 | 확정한 편집을 같은 문서의 다른 클라이언트에 보내는 것 | 접속자 표시를 보내는 것(→ 접속자 표시 경로) |
| 보낸 편집 · 쌓아 둔 편집 | 보냈지만 확정 알림을 받지 못한 편집 · 그동안 친 아직 보내지 않은 편집. Google 블로그의 sent · pending, ot.js 의 outstanding · buffer 에 대응 | 확정된 편집 |
| 편집 기록 | 확정된 편집을 (문서 ID, 서버 순번)마다 한 건씩 적은 저장소의 기록(Google 의 revision log, Figma 의 journal) | Google Docs 버전 기록 |
| 스냅숏 | 어느 서버 순번까지 적용한 문서 전체(Figma 의 checkpoint) | 버전 |
| 버전 | Google Docs 버전 기록에서 사람이 보는 판에만 | 서버 순번 · 스냅숏 |
| 이어받기 | 새 문서 서버가 스냅숏과 그 뒤 편집 기록으로 문서를 메모리에 다시 올리는 일 | 장애 조치 일반 |
| 세대 번호 | 배정 저장소가 한 문서의 소유를 새 문서 서버에 넘길 때마다 1 씩 올리는 번호(펜싱 토큰) | 서버 순번 |
| 연결 · 끊김 · 오프라인 | 클라이언트와 연결 서버 사이의 웹소켓 · 그 연결이 없는 상태 · 끊긴 채 편집을 계속하는 것(길이는 따로 적음) | 부품의 멈춤 |
| 멈춤 · 잃음 | 부품의 기억은 그대로인 채 답하지 않는 상태 · 부품의 메모리나 적은 기록이 사라지는 것 | 둘을 섞어 쓰지 않음 |
| 수렴 | 편집이 멈추고 모든 편집이 전달된 뒤 서버의 문서와 모든 사본이 같아지는 것 | 의도 보존 |
| 의도 보존 | 이 편에서는 같은 자리에 동시에 넣은 글자가 모두 남는 것만 뜻함 | 단어가 섞이지 않는 것(→ 끼어들기가 없는 것) |
| 끼어들기 | 같은 자리에 동시에 친 두 단어의 글자가 섞이는 것(interleaving) | 동시 입력 일반 |
| 접속자 표시 | 다른 편집자의 커서 위치와 접속 여부(presence · awareness) | 편집 |
| 최대 · 상한 | 가장 몰리는 때의 값 또는 측정한 가장 큰 값 · 그 이상이 될 수 없다고 정하거나 계산한 값 | 둘을 섞어 쓰지 않음 |
| 행 · 건 | 요구 충족 표의 행 번호에만(「2행」) · 저장소에 적은 기록 하나(바뀐 기록 수는 「n건」) | 둘을 섞어 쓰지 않음 |
| 칸 | 표의 칸에만 | 저장소의 열 · 문서 안의 자리(→ 위치) |

## 1. 이 노트의 결론

이 문제를 어렵게 만드는 것은 셋입니다. 각자 자기 화면에 바로 적용한 편집이 서로 다른 순서로 도착하고(W8), 그래도 결국 모든 사본이 같은 글이 되어야 합니다(W1 · W2). 끊긴 동안 친 편집도 잃지 않아야 합니다(W23 · W29).

이 노트의 추천 구조(판단)는 이렇습니다. **클라이언트는 자기 편집을 바로 사본에 적용합니다. 보낸 편집의 확정 알림이 오기 전에는 새 편집을 보내지 않고 쌓아 두었다가, 확정 알림이 오면 쌓아 둔 편집을 한 메시지로 보냅니다(W5 · W9 · W15). 문서 하나는 문서 서버 한 대가 맡습니다(W29 · W31). 문서 서버는 메모리에 최신 문서와 서버 순번을 두고, 받은 편집을 그 기준 순번 뒤에 확정된 편집들에 맞춰 변환한 뒤 다음 서버 순번을 붙입니다(W9 · W15). 편집 기록 저장소에 (문서 ID, 서버 순번)을 고유 키로 적은 뒤에 보낸 쪽에 확정 알림을 보내고 나머지에 방송합니다(W9 · W16 · 판단). 편집마다 클라이언트 ID 와 클라이언트 순번을 붙여 두고, 다시 온 편집은 다시 적용하지 않고 확정 알림만 다시 보냅니다(W16). 배정 저장소는 문서 ID 로 문서 서버를 정하고 소유를 넘길 때 세대 번호를 올립니다. 편집 기록 저장소는 그 문서에서 본 가장 큰 세대 번호보다 작은 번호의 쓰기를 거절합니다(W31 · 판단). 편집 천 건마다 스냅숏을 적고 그 앞 기록은 줄일 수 있습니다(가정, W31 의 checkpoint). 커서와 접속 여부는 편집 기록에 적지 않는 따로 된 경로로 보내고 끊기면 잃어도 됩니다(W39 · W40).**

이 구조를 고른 이유는 셋입니다.

1. **순서를 한 곳에서 정하면 변환이 단순해집니다.** Jupiter 는 중앙 구조가 알고리즘을 크게 줄인다고 적고(W11), Wave 는 확정 알림을 기다리게 해 서버가 상태 공간 하나만 두면 된다고 적습니다(W5). Sun 외 2018 은 「CP2 is not unconditionally required」라 적고, 제어 방식이 「transform the same pair of concurrent operations in different contexts」일 때만 필요하다고 적습니다(W48). Wikipedia 는 Jupiter · Wave 를 「Causal order + Central transformation server」로 분류합니다(W14, 2차).
2. **요구가 글자 단위의 동시 편집입니다.** Figma 의 속성 단위 LWW 는 같은 글 값을 동시에 고치면 「the end result will be either AB or BC but never ABC」라 2절 4행을 어깁니다(W29). CRDT 는 서버 없이 합칠 수 있지만 글자마다 ID 와 지운 표시를 남깁니다(W35 · W45). 서버를 어차피 두는 서비스에서는 그 비용을 낼 이유가 작습니다(W44 「most systems have a centralized server / database anyway」 · 판단).
3. **정확성은 편집 기록 저장소의 고유 키에 둡니다(판단).** 같은 서버 순번의 두 번째 쓰기가 거절되면 두 문서 서버가 잠깐 함께 맡아도 편집 기록은 한 줄로 남습니다. 세대 번호는 옛 서버가 쓰기를 거듭 시도하는 일을 줄이는 장치입니다(4-3). 앞 편의 결론(점유는 조건부 쓰기, 잠금은 효율용)과 같은 꼴입니다.

**메인 판단과 근거가 어긋나는 곳** 넷을 고치지 않고 적어 둡니다(9절에도 올림). (가) 「기록에 적고 나서 확정 알림」의 근거로 Figma 를 들 수 없습니다. Figma 의 journal 은 「asynchronously written to as multiplayer accepts incoming changes」이고 손실 1초 미만을 목표로 둡니다(W31). 같은 순서를 지지하는 것은 Google 블로그 3편과 ShareDB 입니다(4-2). (나) 「최신 문서를 받고 자기 편집을 그 위에서 다시 변환」은 Figma 에서는 속성 값을 다시 쓰는 일이라 변환이 필요 없습니다. OT 에서는 그사이 편집이 있어야 변환할 수 있으므로 그 기록을 이미 줄였다면 다른 방법이 필요합니다(4-6). (다) Google 블로그의 replay 는 「from the beginning」이고 스냅숏 이야기가 없습니다(W8). 스냅숏의 근거는 Figma 뿐입니다(4-4). (라) Figma 의 소유 장치는 늘어나는 세대 번호가 아니라 잠금 UUID 이고, 저널 쓰기는 다른 표의 UUID 와 맞을 때만 성공합니다(W31). 세대 번호는 앞 노트의 펜싱 토큰(U25)에서 가져온 판단입니다.

**이 구조로도 남는 것**이 있습니다. 목록은 4-9 하나로 적고 가이드의 모든 자리에서 같은 글자로 옮깁니다. 요약하면 한 문서의 모든 편집이 문서 서버 한 대와 편집 기록 한 줄을 지나므로 한 문서의 처리량에 상한이 있고, 같은 자리에 두 사람이 단어를 동시에 치면 글자가 섞일 수 있습니다(W42). 편집 기록 저장소가 멈추면 모든 문서의 확정이 멈춥니다.

## 2. 요구사항 절에 쓸 근거 — 「바로 보임」 · 「같은 글」 · 「잃지 않음」을 숫자로

| 요구 | 근거 문장 | 성격과 세기 |
| --- | --- | --- |
| 기능 요구(교육용) | 「Multiple users should be able to edit the same document concurrently.」 · 「Users should be able to view each other's changes in real-time.」 · 「Users should be able to see the cursor position and presence of other users.」(W1) | 교육용 요구. 범위 밖은 「Sophisticated document structure. We'll assume a simple text editor.」 · 「Document history and versioning.」 |
| 비기능 요구(교육용) | 「Latency: Low latency is critical for users collaborating from different regions.」 · 「Consistency: The system must resolve concurrent conflicts to ensure a consistent view.」(W2) | 교육용. 수치 없음 |
| 바로 적용 | 「At all times, every editor can optimistically apply their own changes locally without waiting for the server to acknowledge those changes.」(W9) · 「Optimistic UI means user actions are executed and displayed locally to the user immediately without waiting for the server to respond.」(W5) | 2010 년 Google Docs · Wave 의 설계 서술 |
| 보이기까지 시간 | 「Here, real-time really means soft real-time.」(W33) · 「a client will see chunks of operations from another client in intervals of approximately one round trip time to the other client」(W5) | **수치 목표를 적은 출처 없음.** Figma 는 「clients send updates every 33ms (30 FPS)」(W31)라고 전송 주기만 적음 |
| 수렴 | 「it guarantees that once all editors have received all changes, everyone will be looking at the same version of the document」(W8) · 「When the system is idle (no operation in pipes), all copies are identical.」(W13) | W8 은 「If … correctly」 조건. W13 은 정의 |
| 같은 자리 동시 입력 | 「the end result will be either AB or BC but never ABC」(W29) · 「interleaving is surprisingly prevalent among both OT and CRDT algorithms for collaborative text editing」(W42) | W29 는 디자인 도구의 반례. W42 는 글자가 남아도 섞일 수 있다는 연구 |
| 확정 뒤 잃지 않음 | 「Our goal was <1s of data loss.」 · 「95% of edits to a Figma file get saved within 600ms」(W31) | 목표와 측정이 다름. 측정은 95번째 백분위수. 비동기 저널 |
| 다시 보내기 | 「Every op carries a src and a seq, which ShareDB uses to recognise an op that a client resends after reconnecting, so that it isn’t applied twice.」(W16) | 라이브러리 문서의 설명 |
| 오프라인 | 「Changes are implemented when you’re back online.」 · 「New changes overwrite previous changes.」(W23) · 「Figma lets you go offline for an arbitrary amount of time and continue editing.」(W29) | W23 은 합치는 방식을 적지 않음. 「overwrite」를 OT 의 근거로 쓰지 않음 |
| 동시 편집자 수 | 「A Google file can only be actively edited on up to 100 open tabs or devices at the same time.」(W19) · 「When 100 people or more are accessing a file, only the owner and some users with editing permissions can edit the file.」(W20) | **탭 · 기기 기준과 사람 기준이 다름.** 2010 년 값은 「These applications support up to 50 simultaneous editors」(W10) |
| 문서 크기 | 「Up to 1.02 million characters.」(W21) | 한도(Up to). Google Docs 형식 문서 |
| 접속자 표시 | 「If a client doesn't receive updates from a remote peer for 30 seconds, it marks the remote client as offline.」(W37) | Yjs awareness 의 규약 |

요구 후보(가정, 가이드가 정할 값):

1. 자기 편집은 서버를 기다리지 않고 바로 자기 화면에 보인다(W9 · W5).
2. 연결된 동안 한 사람의 편집은 1초 안에 확정 알림을 받고 같은 문서의 다른 편집자 화면에 보인다(가정 — 출처에 수치 없음).
3. 편집이 멈추고 모든 편집이 전달되면 서버의 문서와 모든 사본이 같은 문서가 된다. 허용 0(W8 · W13).
4. 같은 자리에 동시에 넣은 글자는 모두 남는다. 허용 0(판단 — W29 의 반대 경우).
5. 확정 알림을 받은 편집은 문서 서버를 잃어도 남는다. 허용 0(판단 — Figma 는 1초 미만 손실을 목표로 둠, 1절 (가)).
6. 다시 보낸 편집은 한 번만 적용된다. 허용 0(W16).
7. 한 문서의 한 서버 순번에는 편집 하나만 확정된다. 허용 0(판단 — W31 의 split brain).
8. 끊긴 동안 한 편집은 다시 이어진 뒤 합쳐진다(W23 · W29).
9. 한 문서를 동시에 편집하는 탭 · 기기는 100 까지 받는다(W19).
10. 문서 크기는 1.02 million characters 까지 받는다(W21).
11. 다른 편집자의 커서와 접속 여부가 보이고, 30초 넘게 소식이 없는 편집자는 목록에서 빠진다(W1 · W37).
12. 문서 서버를 잃은 뒤 30초 안에 다른 문서 서버가 이어받아 편집을 다시 확정한다(가정).

## 3. 규모 추정 절에 쓸 계산

```text
입력
  문서당 동시 편집 탭 · 기기   100               W19(up to). 사람 기준 문장은 W20
  키 입력 간격                 238.656 ms        W25 옮겨 치기 평균(SD 111.6). 빠른 사람 약 120 ms
  왕복 시간                    100 ms            가정
  편집 기록 한 건 크기         100 B             가정(문서 ID · 서버 순번 · 클라이언트 ID · 클라이언트 순번 · 위치 · 글자)
  편집 기록 한 번 쓰기         5 ms              가정(차례로 적을 때 한 번의 왕복)
  문서 크기 상한               1,020,000 자      W21(Up to)
  스냅숏 주기                  편집 1,000 건      가정. Figma 는 30 ~ 60 초(W31)
  접속자 표시 갱신             사람마다 초당 3 번 W34 의 목표(goal, 50 명까지)

[1] 한 사람의 편집          1,000 ÷ 238.656 ≈ 초당 4.19 건(계산). 빠른 사람 1,000 ÷ 120 ≈ 8.3 건(계산)
[2] 한 문서 최악            100 × 4.19 = 초당 419 건(계산 — 100 명이 모두 쉬지 않고 친다는 가정)
[3] 확정 알림 기다리기      한 클라이언트는 왕복마다 한 번 보냄 → 100 ms 면 초당 상한 10 번(계산)
                            4.19 < 10 이라 대개 한 번에 한 글자. 왕복 500 ms 면 초당 2 번 → 한 번에 약 2.1 글자(계산)
                            쌓아 둔 편집을 한 번에 하나씩만 보내면 초당 4.19 - 2 = 2.19 건씩 쌓임(계산, 8절)
[4] 서버의 변환             편집 한 건이 도착할 때 그 기준 순번 뒤 확정된 편집 ≈ 419 × 0.1 ≈ 42 건(계산 · 판단)
                            초당 419 × 42 ≈ 17,600 번 변환(계산). W44 「10k-100k operations per second in unoptimized javascript」와 같은 자릿수
[5] 방송                    419 × 99 ≈ 초당 41,500 메시지(계산)
[6] 편집 기록 쓰기          한 문서를 차례로 적고 한 번에 5 ms 면 초당 상한 200 번(계산) < [2] 419
                            → 한 번에 여러 서버 순번을 묶어 적어야 함. 묶음은 419 ÷ 200 ≈ 2.1 건 이상(계산)
[7] 스냅숏 크기             1,020,000 자 × 1 ~ 3 B(UTF-8 영문 1 B · 한글 3 B) ≈ 1.02 ~ 3.06 MB(계산)
[8] 이어받을 때 다시 적용   스냅숏 1,000 건마다면 상한 999 건(계산). [2] 최악이면 약 2.4 초 분량, 한 사람이면 약 239 초 분량(계산)
[9] 접속자 표시             100 × 3 = 초당 300 건 들어오고 300 × 99 = 29,700 건 나감(계산) — [5] 와 같은 자릿수
[10] 전체 규모 참고         Figma 2022 「>2.2B received changes per day」 ÷ 86,400 ≈ 평균 초당 25,500 건(계산)
                            2.2B × 100 B ≈ 하루 220 GB 의 편집 기록(계산, 한 건 크기는 가정)
[11] 오래 끊긴 뒤 합치기    1 시간 쉬지 않고 친 편집 4.19 × 3,600 ≈ 15,100 건(계산)
                            그동안 다른 사람도 15,100 건을 확정했다면 글자 단위로 짝마다 변환할 때 15,100² ≈ 2.3 억 번(계산)
```

- [1] 은 옮겨 치기의 측정값입니다. 과제는 「The task was to transcribe 15 English sentences.」이고(W25), 생각하며 쓰는 동안의 평균이 아닙니다. 작문 중에는 쉬는 시간이 있어 평균이 더 낮을 것입니다(판단, 비율의 근거 없음). [2] 는 그래서 상한 쪽 가정입니다.
- [4] 의 「42 건」은 다른 사람들의 편집이 고르게 들어온다고 보고 왕복 한 번 동안 확정되는 수를 셈한 어림입니다(판단). W44 의 수치는 측정 조건이 적혀 있지 않은 저자의 말이라 「같은 자릿수」 이상으로 쓰지 않습니다.
- [6] 의 5 ms 는 가정입니다. Figma 는 「we can improve performance by batching multiple changes together and only writing to the journal every so often」이라 적고 묶어 적기를 씁니다(W31). Figma 의 묶음은 LWW 라 겹쳐 다시 적용해도 결과가 같다는 점에 기대고 있습니다(「due to the last-writer wins conflict resolution strategy we use」). 이 편은 서버 순번마다 한 건을 두고 한 번의 쓰기에 여러 건을 적는 방식이라 그 성질이 필요 없습니다(판단).
- [10] 은 Figma(디자인 도구)의 2022 년 값이고 평균입니다. 정점은 확인 안 함입니다. 가이드는 이 값을 「참고」로만 씁니다.
- [11] 의 2.3 억 번은 편집을 하나씩 짝지어 변환할 때의 값입니다. Wave 는 쌓아 둔 편집을 합쳐(compose) 큰 편집 하나로 만들고 「This stream-style processing ensures that transforming a pair of very large operations is efficient.」라 적습니다(W5). 합치면 두 편집의 길이에 비례하는 일로 줄어듭니다(판단). 4-6 과 전환점 2 에서 씁니다.

## 4. 개념도와 기술 설명 절에 쓸 근거

### 4-1. 클라이언트 — 바로 적용하고, 확정 알림 전에는 쌓아 두기

- **바로 적용.** Jupiter 는 클라이언트가 사용자 변경을 서버 응답을 기다리지 않고 바로 적용한다고 적습니다(W11). Google 2010-05 글은 OT 덕분에 여러 사람이 같은 자리를 「without needing to wait for the server to say a particular edit is okay」 고칠 수 있다고 적습니다(W6).
- **확정 알림을 기다리기 — 두 출처의 표현이 다릅니다.** Wave 는 「Wave OT modifies the basic theory of OT by requiring the client to wait for acknowledgement from the server before sending more operations.」라 적고, 기다리는 동안 「it caches operations produced locally and sends them in bulk later」이며 「While a Wave client awaits server acknowledgement, it composes all its pending operations.」라 적습니다(W5). Google 블로그는 「we never send more than one pending change at a time」 · 「Until Luiz recieves an acknowledgement of his first change, his client will keep all new changes in the pending list.」라 적습니다(W9, recieves 는 원문 오타). Google 쪽이 쌓아 둔 편집을 합쳐 보내는지는 글에 없습니다(확인 안 함). 가이드는 「확정 알림 전에는 새로 보내지 않는다」를 두 출처의 공통으로 쓰고, 「합쳐 보낸다」는 Wave 의 것으로 따로 씁니다.
- **ot.js 의 세 상태.** 「In the 'AwaitingConfirm' state, there's one operation the client has sent」 · 「Compose the user's changes onto the buffer」(W15). 저장소 첫 화면은 「This project has been bit rotting for long enough.」라 적어 관리가 멈춘 코드입니다. 가이드는 구조의 예로만 씁니다.
- **클라이언트가 기억할 것.** Google 블로그는 클라이언트가 넷을 기억한다고 적습니다. 그 첫째가 「The number of the most recent revision sent from the server to the client.」이고, 나머지는 보내지 않은 편집 · 보내고 확정 알림을 못 받은 편집 · 지금 사본입니다(W9). 이 노트의 기준 순번 · 쌓아 둔 편집 · 보낸 편집 · 사본에 대응합니다.
- **받은 편집의 변환.** 「Remote operations are transformed before execution.」(W5). 클라이언트는 받은 편집을 보낸 편집과 쌓아 둔 편집에 맞춰 변환하고, 거꾸로 자기 편집들도 받은 편집에 맞춰 변환합니다(W15 의 그림 주석 · 집필 전 확인 코드 `remote`). **비용**도 있습니다. Wave 는 이 규칙 때문에 다른 사람의 편집이 「approximately one round trip time」 간격으로 덩어리로 보인다고 적고, 「We believe the server-side benefits make this a worthwhile trade-off.」라 판단합니다(W5).

### 4-2. 문서 서버와 변환 — 서버 순번 하나와 편집 기록 하나

- **서버의 일.** Wave: 「the server only needs to have a single state space, which is the history of operations it has applied」 · 「it only needs to transform the operation against the operation history」(W5). Google: 「The first thing the server did, was to transform John’s sent change against all the changes that have been committed since the last time John synced with the server.」(W9). ot.js 의 서버는 기준 순번 뒤의 편집을 잘라 차례로 변환한 뒤 「Store operation in history.」입니다. 방송과 확정 알림은 「It's the caller's responsibility to send the operation to all connected」로 시작하는 주석대로 부르는 쪽에 맡깁니다(W15). 서버는 클라이언트 상태를 몰라도 됩니다: 「The server does not need to know anything about the state of each client.」(W9). Jupiter 는 클라이언트마다 상태 공간을 따로 두었고(W12 의 정리), Wave 는 그것을 「can be memory-intensive」라 보고 확정 알림을 기다리게 해 하나로 줄였습니다(W5).
- **둘 사이 변환.** Jupiter: 「Instead, each client synchronizes with the server, the server serializes all changes and echoes changes made by one client to all others that are sharing the widget.」 · 「This lets us achieve n-way synchronization by running independent two-party synchronization protocols on each client-server link.」(W11). 변환 함수가 지켜야 할 조건은 CP1/TP1 · CP2/TP2 입니다(W13 의 C1 · C2). Sun 외 2018 은 「CP2 is not unconditionally required」이고, 제어 방식이 동시 편집을 임의의 순서로 변환할 때, 더 정확히는 「transform the same pair of concurrent operations in different contexts」일 때만 필요하다고 적습니다(W48 · 4.1.3절). 그런 변환을 피하는 제어 방식의 인용에 Jupiter · Google Wave · Google Docs 의 글이 있습니다. 2차 자료인 Wikipedia 도 「CP2/TP2 is required only if the OT systems allows two operations op1 and op2 be IT-transformed in two different document states (or contexts).」라 적습니다(W14 · systems 는 원문 그대로).
- **변환 함수는 어렵습니다.** Imine 외: 「Proving C1 and C2 on transformation functions is very hard and error prone even on a simple string object.」(W13). Figma: 「They’re a great way of editing long text documents with low memory and performance overhead, but they are very complicated and hard to implement correctly.」(W29). 가이드의 모형은 넣기 · 지우기 두 가지만 다루고 같은 자리 넣기는 클라이언트 ID 로 순서를 정합니다(집필 전 확인 코드).
- **적고 나서 알리기 — 근거가 엇갈립니다.** Google 블로그 3편의 순서는 「Also notice that the server stored Luiz’s first change in its revision log.」 다음에 「Next, the server will send John a message containing Luiz’s first change and it will send Luiz a message acknowledging that it has processed that first change.」입니다(W9). 저장이 메모리인지 디스크인지는 적지 않습니다. ShareDB 는 편집과 스냅숏을 데이터베이스에 적은 뒤의 훅을 두고 「This is the earliest that you know the op and snapshot are canonical.」라 적습니다(W16). Wave 는 확정 알림의 뜻을 변환 · 적용 · 방송으로만 적고 저장은 말하지 않습니다(W5). Figma 는 반대로 저널을 비동기로 적고 「Our goal was <1s of data loss.」를 둡니다(W31). 이 노트는 5행(허용 0)을 지키려고 적고 나서 알리기를 고릅니다(판단). 그 비용은 편집마다 저장소 한 번의 지연이고 3절 [6] 의 묶어 적기로 처리량을 맞춥니다.
- **ProseMirror 의 변형.** 서버가 변환하지 않고 최신 순번이 아닌 제출을 받지 않습니다: 「ProseMirror's collaborative editing system employs a central authority which determines in which order changes are applied.」 · 「The other's changes will not be accepted」(W18). 클라이언트가 받은 편집 위에서 자기 편집을 다시 변환해 다시 냅니다. 6절의 후보로 둡니다.

### 4-3. 문서 배정과 소유 — 한 문서를 두 서버가 함께 맡지 않게

- **한 문서 한 프로세스.** Figma 2019: 「Our servers currently spin up a separate process for each multiplayer document which everyone editing that document connects to.」(W29, currently). 2018 년에는 「each document lives exclusively on one specific worker」였고, 「That meant a single slow operation would lock up the entire worker until it was complete.」라는 문제 때문에 「by just using a separate child process per document」 구조로 옮겼습니다(W28). 두 글이 같은 구조를 가리키는지는 글이 직접 잇지 않습니다(확인 안 함).
- **split brain 과 잠금 UUID.** Figma 2022 는 「It’s important that all clients that open a particular file get connected to the multiplayer instance that has the file open」이라 적고, 그렇지 않으면 「clients on one instance would see something different than clients on another instance」라고 적습니다(W31). 저널이 생긴 뒤로는 한 파일을 함께 연 두 인스턴스가 「could write conflicting histories in the journal and corrupt it」라고도 적습니다. 그 해법은 「Multiplayer writes a (lock UUID, file key) entry to take ownership of that file.」 · 「When new entries are being written to the journal, the update is conditional on the lock UUID matching in the other table.」이고 목적은 「only one Multiplayer instance is writing to the journal at a time」입니다(W31). 잠금 표는 DynamoDB 의 새 표입니다(「a new table in DynamoDB」).
- **소유를 정하는 일은 세션마다.** HI Figma: 「Instead of ordering every edit across servers, the system only has to agree on which process owns each document, a question that comes up per session rather than per edit.」 · 「without two processes ever accepting writes for the same file」(W32). 문서 ID 로 문서 서버를 정하는 방식은 Figma · Canva 글에 없습니다(확인 안 함). Canva 의 연결 서버는 백엔드를 서비스 레지스트리에서 고르고 「using the least loaded algorithm is more suitable for the scenarios where the services mostly handle long-lived channels」라 적습니다(W33). 디자인마다 백엔드를 고정한다는 문장은 없습니다. Canva 포인터 서비스는 「Unfortunately, we didn’t have a way to maintain the affinity between the connections and the server.」라 적고 Redis 를 중계로 썼습니다(W34, 포인터 서비스에 한정).
- **이 노트의 판단.** 배정 저장소에 문서 ID → (문서 서버 ID, 세대 번호)를 조건부 쓰기로 적습니다. 이어받는 서버는 세대 번호를 1 올려 소유를 잡고, 편집 기록 저장소에 문서마다 한 건 두는 머리 기록에 그 번호를 적은 뒤에 편집을 적습니다. 편집 기록 저장소는 머리 기록의 번호보다 작은 세대 번호의 쓰기를 거절합니다(앞 노트 U25 의 펜싱 토큰). 정확성은 (문서 ID, 서버 순번) 고유 키가 맡고 세대 번호는 효율용입니다. 고유 키만 있어도 같은 서버 순번의 두 번째 쓰기는 거절되므로 편집 기록은 한 줄입니다. 다만 옛 서버가 살아 있으면 두 서버가 번갈아 쓰기에 실패하며 그 문서의 확정이 늦어집니다(4-9 한계 10).
- **같은 쓰기 경쟁을 데이터베이스에 맡기는 다른 길.** Gentle 은 「you could edit via a retry loop around a database transaction」 · 「(Firepad and ShareDB work this way)」라 적고(W44), ShareDB 는 「an op lost the race to commit, and is about to be retried against a newer snapshot」라 적습니다(W16). 문서 서버의 소유가 없는 대신 편집마다 데이터베이스 경쟁이 생깁니다. 6절 표의 후보입니다.

### 4-4. 편집 기록과 스냅숏 — (문서 ID, 서버 순번)마다 한 건

- **Google 2010.** 「We save your document as a revision log consisting of a list of these changes.」 · 「To display a document, we replay the revision log from the beginning.」(W8). 1편은 「we now compute the versions by playing forward the history of changes」라 적습니다(W7). 스냅숏 이야기는 없습니다. 2010 년 글이라 지금 구조로 쓰지 않습니다. 지금의 Google Docs 버전 기록은 「You can add up to 40 named versions per document.」 · 「The revisions for your file may occasionally be merged.」라 적습니다(W24). 사람이 보는 버전 기록이고 이 편의 편집 기록과 같은 저장소인지는 확인 안 함입니다.
- **Figma 2022.** 「multiplayer periodically writes the state of the file to storage every 30 to 60 seconds」 · 「Each change is assigned a sequence number, which is an incrementing integer associated with the file.」 · 「multiplayer queries for all entries that are newer (i.e. have a higher sequence number) than the checkpoint」(W31). 체크포인트는 파일 전체를 압축해 S3 에 올리고 저널은 DynamoDB 입니다. 체크포인트를 만드는 데 「for the worst 5% of files, creating a checkpoint can take ~4 seconds or more」입니다.
- **기록 줄이기의 비용.** Gentle: 「The only storage overhead is the operation log, and you can trim that down if you want to.」 · 「(Though you can’t merge super old edits if you do).」(W44). 줄인 기록보다 오래된 기준 순번의 편집은 서버가 변환할 수 없습니다(4-6).
- **이 노트의 판단.** 편집 기록 한 건은 (문서 ID · 서버 순번 · 세대 번호 · 클라이언트 ID · 클라이언트 순번 · 편집)입니다. 스냅숏은 (문서 ID · 서버 순번 · 문서 전체 · 클라이언트마다 마지막으로 확정한 클라이언트 순번)입니다. 기록은 저장소가 적었다고 답한 스냅숏의 서버 순번까지만 줄이고 앞 스냅숏 하나를 남깁니다. 그러면 가장 최근 스냅숏을 잃어도 앞 스냅숏과 남은 기록으로 다시 만들 수 있습니다.

### 4-5. 다시 보내기와 멱등 — 같은 편집을 두 번 적용하지 않게

- **ShareDB.** 「Every op carries a src and a seq, which ShareDB uses to recognise an op that a client resends after reconnecting, so that it isn’t applied twice.」(W16). 다시 이어진 클라이언트는 앞 clientId 를 다시 씁니다. 같은 쪽은 위험도 적습니다: 다른 클라이언트의 src 와 다음 seq 로 편집을 내면 「ShareDB will then mistake that client’s real op for a duplicate」이고 그 클라이언트에게는 성공이라고 알립니다. 그래서 src 를 인증한 사용자와 묶으라고 권합니다. 클라이언트의 순번은 「The version will only be incremented for local ops sent through submitOp() after the server has acknowledged the op」입니다(W17).
- **ot.js.** 「The confirm didn't come because the client was disconnected.」 · 「Now that it has reconnected, we resend the outstanding operation.」(W15). 다시 보낼 때 앞의 기준 순번을 그대로 씁니다.
- **HI Figma.** 문서 프로세스를 잃으면 클라이언트는 「every editor reconnecting to the replacement, downloading fresh, and replaying whatever wasn't yet acknowledged」라고 적습니다(W32 · 교육용 해설). 확정 알림을 못 받은 편집을 다시 보내는 일이 장애의 기본 경로라는 뜻입니다.
- **이 노트의 판단.** 문서 서버는 클라이언트마다 마지막으로 확정한 클라이언트 순번을 메모리에 둡니다. 같거나 작은 번호가 다시 오면 적용하지 않고 그 편집의 서버 순번으로 확정 알림만 다시 보냅니다. 이 표는 편집 기록과 스냅숏에서 다시 만들 수 있어야 하므로 두 곳에 클라이언트 ID 와 클라이언트 순번을 적습니다(4-4). 클라이언트 ID 는 서버가 인증한 사용자와 묶어 줍니다(W16 의 권고).

### 4-6. 끊김과 오프라인 — 쌓아 둔 편집을 잃지 않고 합치기

- **Figma.** 「Figma lets you go offline for an arbitrary amount of time and continue editing.」 · 다시 이어지면 「the client downloads a fresh copy of the document, reapplies any offline edits on top of this latest state」(W29). Figma 는 속성 값을 다시 쓰는 LWW 라 그사이 편집 없이도 다시 적용할 수 있습니다. 2020 년 글은 「edits now save to disk when a document becomes disconnected from the server」이고 IndexedDB 를 쓴다고 적습니다(W30). 디스크의 변경을 합칠 때 그 앞뒤에 버전 기록 체크포인트를 자동으로 만든다고도 적습니다(「we automatically create a version history checkpoint」).
- **Google.** 오프라인 사용을 켜기 전의 조건은 「You must use the Google Chrome or Microsoft Edge browser.」 · 「Make sure you have enough available space on your device to save your files.」 등입니다(W22). 오류 안내에는 「If the error continues, your file is too large.」가 있습니다. Drive 는 「Changes are implemented when you’re back online.」 · 「New changes overwrite previous changes.」 · 「You can find edits in the file’s version history.」라 적습니다(W23). 어떻게 합치는지는 적지 않습니다(확인 안 함).
- **이 노트의 판단.** 클라이언트는 쌓아 둔 편집과 보낸 편집, 그리고 기준 순번을 브라우저 저장소에 적어 둡니다(W30 의 IndexedDB). 다시 이어지면 기준 순번과 함께 보내고 서버는 그 뒤 편집들에 맞춰 변환합니다. 보내기 전에 쌓아 둔 편집을 합쳐 큰 편집 하나로 만듭니다(W5 의 compose, 3절 [11]).
- **어긋남(1절 (나)).** 기준 순번이 이미 줄인 기록보다 앞이면 서버는 변환할 편집이 없습니다. 이때 클라이언트가 최신 문서를 받아 자기 편집을 다시 변환하려면 그사이 편집이 필요합니다. 클라이언트가 자기 기준 순번의 사본을 따로 두면, 그 사본과 최신 문서의 차이(diff)로 만든 편집에 맞춰 변환할 수는 있습니다(판단). 이 경우 차이가 실제 편집과 다를 수 있어 위치가 의도와 달라질 수 있습니다. Neil Fraser 의 차분 동기화(두 쪽이 서로의 차이를 되풀이해 주고받는 방식)도 끼워 넣지 못한 차이는 다음 차이에 거꾸로 나타나 「will be patched out of the Client Text」라 적습니다(W4). 그래서 기록은 오프라인을 허용할 기간만큼 남기는 쪽을 기본으로 둡니다(판단, 기간 값은 9절).
- **다시 연결하는 시점.** Canva: 「the clients can reconnect with an exponential backoff strategy」 · 「after a second, then two seconds, then four」 · 「the exponential backoff sequence should also incorporate jitter」(W33). 1 · 2 · 4초는 「say」로 든 예이고 지터는 「should」로 적은 권고라, Canva 가 실제로 쓰는 간격으로 옮기지 않습니다. 연결 서버 여러 대가 함께 다시 시작할 때 한꺼번에 몰리지 않게 하려는 것입니다.

### 4-7. 접속자 표시 — 편집 기록과 따로, 잃어도 되게

- **요구.** 「Users should be able to see the cursor position and presence of other users.」(W1). Figma 2016: 「We show the cursor and selection of all active participants because it provides important context.」(W26).
- **따로 된 경로.** Fluid: 「Signals provide an appropriate channel for transmitting transient data, since the information that is communicated via signals is not retained in the container.」 · 「Signals are not guaranteed to be ordered on delivery relative to other signals and ops」(W40). 같은 쪽에 「Signaler/SignalManager are now deprecated and no longer supported by Fluid team.」가 있어 API 이름은 쓰지 않고 개념만 씁니다. Automerge: 「Sometimes however there is state which it doesn’t make any sense to persist.」 · 「One example of such data is cursor positions in collaboratively edited text.」(W39). Yjs: awareness 는 「the feature is not part of the yjs module」이고 30초 동안 소식이 없으면 그 편집자를 오프라인으로 봅니다(W37).
- **규모.** Canva 포인터: 「We set a goal to support 3 updates per second for each user for up to 50 users on a single design.」(목표) · 「a throughput of approximately 100,000 mouse position updates per second」 · 「On peak, CPU utilization was 27% on a single Redis instance.」(측정 · W34). 셋 모두 첫 단계(원문의 Milestone 1)의 값입니다. 이 단계의 포인터 서비스는 Redis 를 중계로 쓰고 「PubSub messages are lost if the connection between the server and Redis breaks.」라 적습니다. 그 뒤 초당 3 번보다 자주 보내려고 브라우저끼리 바로 주고받는 WebRTC 로 옮겼습니다(원문의 Milestone 2). 옮기는 동안(원문의 「Migration from the WebSocket solution」 절) 그 연결을 열지 못한 상대가 있으면 웹소켓 길을 함께 쓰고, 클라이언트의 갱신은 두 길에 모두 보냅니다(「The update from the client is sent to both channels」). 3절 [9] 처럼 접속자 표시의 메시지 수는 편집 방송과 같은 자릿수입니다.
- **커서 위치도 변환해야 합니다.** ot.js 는 다른 사람의 커서 위치를 아직 확정되지 않은 자기 편집에 맞춰 옮기는 함수를 둡니다(W15 `transformSelection` 의 주석). 그래서 접속자 표시 메시지에는 그 위치가 어느 서버 순번의 문서 기준인지를 함께 넣습니다(판단).

### 4-8. 같은 자리 동시 입력 — 글자는 남고, 단어는 섞일 수 있음

- **글자 단위 OT 는 두 글자를 모두 남깁니다.** 집필 전 확인 코드는 같은 자리 넣기를 클라이언트 ID 가 작은 쪽을 왼쪽에 두는 규칙으로 정했고, `>` 와 `#` 가 모두 남았습니다(4행). Figma 2017 은 같은 위치의 두 번째 넣기에 서버가 새 위치를 준다고 적습니다: 「The server can avoid ever having two objects with an identical position by just generating and assigning a unique position to the second insert operation.」(W27, 객체 순서에 한정).
- **단어는 섞일 수 있습니다.** Kleppmann 외 2019 는 「Unfortunately convergence alone does not guarantee that a collaborative text editor is usable.」라 적고, 동시에 넣은 글이 「may be randomly interleaved on a character-by-character basis, resulting in an unreadable jumble of letters」라고 정의합니다(W41). 저자들은 뒤에 정오표를 달았습니다: 「The definition of non-interleaving in Section 2.1 cannot be guaranteed by any algorithm.」 · 「The algorithm presented in Section 3.1 does not guarantee convergence.」 그래서 이 논문은 현상의 정의로만 씁니다.
- **OT 도 마찬가지입니다.** Fugue 논문은 「The OT algorithm Jupiter [2] later became the basis for real-time collaboration in Google Docs [16].」라 적고, 표 I 에서 Jupiter 를 앞으로 끼어들기가 일어날 수 있는 알고리즘으로 표시합니다(W42). 「Occurrence of interleaving is often nondeterministic」입니다. 같은 표에서 RGA(Automerge 의 글이 바탕으로 둔 알고리즘)와 Yjs 는 앞으로 끼어들지 않는 것이 증명됐습니다(Yjs 는 「Yjs forward non-interleaving is proved in an in-progress paper」). 거꾸로 넣을 때는 RGA 가 끼어들 수 있고, Jupiter 는 끼어드는 예를 찾지 못했다고만 적혀 있습니다. Yjs 는 한쪽 단어를 여러 사본(한 사람이 한 기기에서 치다가 다른 기기에서 이어 치는 경우 등)이 칠 때 끼어들 수 있고(「interleaving occurs only if multiple replicas participate in one of the concurrent editing sessions」), 한 사본이 다 칠 때는 끼어드는 예를 찾지 못했다고만 적혀 있습니다(증명 아님). 그래서 OT 와 CRDT 가 똑같이 섞인다고 옮기지 않습니다. 이 노트의 고른 구조도 이 한계를 가집니다(4-9 한계 1).

### 4-9. 남는 한계 — 구조의 가정으로 적을 것

가이드는 아래 목록을 한 자리에서 정하고 기술 상세 · 결정 · 요구 충족 표 · 스스로 점검하기에서 같은 글자로 씁니다(판단). **규칙: 한계가 어기는 요구 행을 적었으면, 그 행의 요구 충족 표 칸에도 그 한계를 같은 글자로 적습니다.**

1. 같은 자리에 두 사람이 단어를 동시에 치면 글자가 섞일 수 있습니다(W42). 3 · 4행은 지키지만 읽기 어려운 글이 될 수 있습니다. 어기는 요구 행: 없음(요구 밖).
2. 클라이언트가 멈추면 그 사람의 쌓아 둔 편집은 다시 움직일 때까지 확정되지 않습니다. 어기는 요구 행: 2행(그 사람의 편집만).
3. 브라우저 저장소를 잃으면 보내지 않았거나 확정 알림을 받지 못한 편집을 잃습니다. 어기는 요구 행: 8행.
4. 연결 서버가 멈추거나 잃으면 거기 연결된 클라이언트는 다른 연결 서버로 다시 연결될 때까지 편집이 확정되지 않고 접속자 표시도 받지 못합니다. 어기는 요구 행: 2 · 11행.
5. 문서 서버가 멈추거나 잃으면 다른 문서 서버가 이어받을 때까지 그 문서의 편집이 확정되지 않습니다. 확정 알림을 받은 편집은 기록에 있으므로 5행은 지킵니다. 어기는 요구 행: 2행(이어받기가 30초 안이면 12행은 지킴).
6. 편집 기록 저장소가 멈추면 모든 문서의 편집이 확정되지 않고 새 문서 서버가 기록을 읽지 못해 이어받지도 못합니다. 사본에는 편집이 남습니다. 어기는 요구 행: 2 · 12행.
7. 편집 기록 저장소가 확정한 쓰기를 잃으면 확정 알림을 받은 편집이 사라지고, 같은 서버 순번에 다른 편집이 다시 적혀 사본이 갈라질 수 있습니다. 어기는 요구 행: 3 · 5 · 7행(판단 — 저장소의 지속성 설정에 따름).
8. 스냅숏 저장소가 멈추면 문서 서버를 잃은 문서와 새로 여는 문서를 메모리에 올리지 못합니다. 어기는 요구 행: 12행.
9. 배정 저장소가 멈추면 새 소유를 정하지 못해 문서 서버를 잃은 문서를 이어받지 못합니다. 이미 맡은 문서는 계속 확정합니다. 어기는 요구 행: 12행.
10. 배정 저장소가 세대 번호를 잃어 같은 번호를 다시 주면 두 문서 서버가 한 문서를 함께 맡습니다. 고유 키가 같은 순번의 두 번째 쓰기를 거절하므로 7행은 지키지만 두 서버가 번갈아 실패하는 동안 확정이 늦어집니다. 어기는 요구 행: 2행.
11. 접속자 표시 경로가 멈추거나 잃으면 커서와 접속 여부가 보이지 않습니다. 편집에는 영향이 없습니다. 어기는 요구 행: 11행.
12. 한 문서의 모든 편집이 문서 서버 한 대와 편집 기록 한 줄을 지나므로 한 문서의 처리량에 상한이 있습니다(3절 [4] · [6]). 어기는 요구 행: 2 · 9행(100 명이 모두 빠르게 칠 때).
13. 줄인 기록보다 앞의 기준 순번으로 온 편집은 서버가 변환하지 못하고, 클라이언트가 차이로 만든 편집에 맞춰 다시 변환해 보냅니다(4-6). 늦게 보이고 위치가 의도와 다를 수 있습니다. 어기는 요구 행: 2행.
14. 오래 끊긴 클라이언트가 한꺼번에 보낸 편집을 변환하는 동안 문서 서버는 그 문서의 다른 편집을 처리하지 못합니다(3절 [11]). 어기는 요구 행: 2행.

행에서 한계로 거꾸로 찾는 표(가이드의 요구 충족 표 칸에 옮길 것): 2행 ← 한계 2 · 4 · 5 · 6 · 10 · 12 · 13 · 14 / 3행 ← 7 / 5행 ← 7 / 7행 ← 7 / 8행 ← 3 / 9행 ← 12 / 11행 ← 4 · 11 / 12행 ← 6 · 8 · 9. 1 · 4 · 6 · 10행에 걸린 한계는 없습니다(한계 1 은 4행의 「글자가 남음」을 어기지 않음).

### 4-10. 부품 × 멈춤 · 잃음 표

가이드는 이 표를 부품 문장 · 요구 충족 표 · 결정의 포기하는 것 · 스스로 점검하기에 같은 글자로 옮깁니다(판단). 칸의 행 번호는 2절 요구 후보 번호이고, 괄호 안 번호는 4-9 한계 번호입니다.

| 부품 | 모두 멈춘 동안 어기는 요구 행 | 잃으면 어기는 요구 행 | 왜 그 행인가 |
| --- | --- | --- | --- |
| 클라이언트(한 대) | 2행(한계 2) | 8행(한계 3) | 멈추면 그 사람의 쌓아 둔 편집이 늦음. 잃으면 브라우저 저장소의 편집도 사라짐 |
| 연결 서버 | 2 · 11행(한계 4) | 2 · 11행(한계 4) | 문서 상태를 두지 않으므로 잃어도 다시 연결되면 끝남. 그동안 확정과 접속자 표시가 멈춤 |
| 문서 서버 | 2행(한계 5) | 2행(한계 5) | 확정 알림은 기록에 적은 뒤라 5행은 지킴. 이어받을 때까지 확정이 멈춤 |
| 편집 기록 저장소 | 2 · 12행(한계 6) | 3 · 5 · 7행(한계 7) | 멈추면 적지 못해 확정도 이어받기도 못함. 잃으면 확정된 편집이 사라짐 |
| 스냅숏 저장소 | 12행(한계 8) | 없음 | 멈추면 문서를 올리지 못함. 가장 최근 것을 잃어도 앞 스냅숏과 남은 기록으로 다시 만듦(4-4) |
| 배정 저장소 | 12행(한계 9) | 2행(한계 10) | 멈추면 새 소유를 정하지 못함. 세대 번호를 잃어도 고유 키가 7행을 지킴 |
| 접속자 표시 경로 | 11행(한계 11) | 11행(한계 11) | 편집 기록에 적지 않으므로 편집 쪽 행은 없음 |

## 5. 시나리오 절에 쓸 반례와 장애

1. **기본 — 한 사람의 편집이 다른 사람에게 보이고 확정됨.** A 가 `Hi` 를 치고 B 가 받은 뒤 `!` 를 붙입니다(집필 전 확인 시나리오 1). 같은 실행에서 A · C 가 0 위치에 `>` · `#` 를 동시에 넣어 두 글자가 모두 남는 것을 보입니다(4행).
2. **부하 — 다섯 명이 같은 문장을 동시에 40번 고침.** 변환 없이 받은 순서대로 적용하면 서버와 다섯 사본이 여섯 문서로 갈라지고, OT 로는 하나가 됩니다(집필 전 확인 시나리오 2, 3행).
3. **장애 — 끊김 · 문서 서버를 잃음 · 다시 보내기.** C 가 끊긴 채 세 번 고칩니다. 그사이 문서 서버가 A 의 편집을 기록에 적은 직후 확정 알림을 보내기 전에 잃습니다. 새 문서 서버가 스냅숏과 기록에서 이어받고, A 는 확정 알림을 못 받은 편집을 같은 클라이언트 순번으로 다시 보냅니다. 새 서버는 기록에 이미 있는 편집이라 다시 적용하지 않고 확정 알림만 보냅니다(5 · 6 · 8 · 12행).
4. **변형 — 기록에 적기 전에 확정 알림.** 3번과 같은 때 서버를 잃으면 A 는 확정 알림을 받았으므로 다시 보내지 않고, 새 서버의 기록에는 그 편집이 없습니다. A 의 사본과 서버가 갈라집니다(3 · 5행 어김 · 판단 · 실행 확인 안 함).
5. **변형 — 다시 보내기 멱등 끔.** 3번에서 A 의 편집이 두 번 적용되어 같은 글자가 둘이 됩니다(6행 어김 · 판단 · 실행 확인 안 함).
6. **변형 — 확정 알림을 기다리지 않고 보냄.** 클라이언트가 같은 기준 순번으로 두 편집을 잇달아 보내면, 서버는 둘째 편집을 첫째 편집에 맞춰 다시 변환합니다. 둘째 편집은 이미 첫째 편집을 반영한 위치라 위치가 틀어집니다. Wave 가 서버에 클라이언트마다 상태 공간을 두지 않으려고 이 규칙을 둔 이유입니다(W5 · 3행 어김 · 판단 · 실행 확인 안 함).
7. **변형 — 쌓아 둔 편집을 하나씩 보냄.** 왕복 500 ms 에서 초당 4.19 건을 치면 확정 알림마다 한 건만 보내므로 쌓아 둔 편집이 초당 2.19 건씩 늘어납니다(3절 [3], 2행 어김, 계산).
8. **변형 — 줄인 기록 앞의 기준 순번.** 오래 끊긴 클라이언트의 기준 순번이 스냅숏보다 앞이면 서버는 그 편집을 받지 않고 최신 문서를 보냅니다. 클라이언트가 차이로 만든 편집에 맞춰 다시 변환해 보냅니다(한계 13 · 판단 · 실행 확인 안 함).
9. **변형 — 두 문서 서버가 한 문서를 함께 맡음.** 옛 서버가 멈췄다가 다시 움직여 같은 서버 순번을 적으려 하면 고유 키가 거절합니다. 고유 키를 끄면 같은 서버 순번에 두 편집이 적혀 사본이 갈라집니다(7 · 3행 · 판단 · 실행 확인 안 함).

## 6. 대안 비교 절에 쓸 후보 구조

동시 편집을 어떻게 합칠지:

| 후보 | 근거 | 이 문제에서 |
| --- | --- | --- |
| a. 중앙 서버 OT(고름) | W5 · W9 · W11 · W15 | 서버가 순서를 정해 둘 사이 변환만 함. 한 문서의 처리량은 서버 한 대(한계 12) |
| b. CRDT(Yjs · Automerge · Zed) | 「we structure our data so that concurrent operations are inherently commutative」(W35) · 「The order in which document updates are applied doesn't matter.」(W36) | 서버 없이 합치고 오프라인에 강함. 글자마다 ID 와 지운 표시가 남음(W35 「we instead mark deleted fragments with tombstones」 · W45). 앞으로 칠 때는 Yjs · RGA 가 끼어들지 않는 것이 증명됐고(Yjs 는 진행 중인 원고의 증명), 거꾸로 넣을 때는 RGA 가 끼어들 수 있고 Yjs 도 한쪽 단어를 여러 사본이 이어 치면 끼어들 수 있음(W42 표 I) |
| c. 속성 단위 LWW(Figma) | 「This approach is similar to a last-writer-wins register in CRDT literature except we don’t need a timestamp because the server can define the order of events.」(W29) | 디자인 도구에 맞음. 글 값에서는 「AB or BC but never ABC」라 4행 어김 |
| d. 변환 없이 받은 순서대로 적용 | 집필 전 확인의 실행(여섯 문서) · 「Event passing is not naturally convergent.」(W4) | 3행 어김 |
| e. 문단 잠금 | 「For example, you could lock paragraphs so that only one editor was ever allowed to type in a single paragraph at a given time.」 · 「But locking paragraphs isn’t a great solution」 · 「by hampering the collaborative editing experience」(W7) | 함께 고치는 일을 막음. 두 사람이 동시에 시작하면 잠금을 잡지 못한 쪽의 편집을 합치거나 버려야 함(W7). 잠금을 잡은 뒤에만 치게 하면 1행을 어김(판단). Fraser 는 잠금 방식 전체의 주의점으로 연결이 불안정하면 신호를 잃어 「leaving no owner」가 된다고 적음(W4) |
| f. 판 비교 병합(옛 Google Docs · 3방향 병합 · 차분 동기화) | 「One approach taken by the old Google documents and by many other collaborative word processors is to compare document versions.」(W7) · 「Three-way merges are not a good solution for real-time collaboration across a network with latency.」(W4) | 어떻게 합칠지 모호한 경우가 생김(W7 의 fox · dog 예). 차분 동기화는 끼워 넣지 못한 차이를 클라이언트의 글에서 지움(W4) |

**b 의 비용 수치(참고).** crdt-benchmarks 의 B4 는 논문 원고를 친 실제 기록을 다시 적용하고, Yjs 13.6.11 의 문서 크기를 159,929 bytes 로 적습니다(W46). 최종 104,852자의 약 1.5배입니다(계산). 같은 표의 Automerge 2.1.10 은 129,116 bytes 입니다. Gentle 의 2020 년 글에는 「takes 83MB to represent that 100KB document on disk」가 있지만, 글쓴이가 예전에 하던 비판으로 적고 같은 글에서 거둔 말입니다(W44). 그래서 지금 CRDT 의 크기로 쓰지 않습니다. Shapiro 외는 「Remarkably, SEC does not require to solve consensus.」라 적으면서도 연산 기반 방식에는 「We assume an underlying reliable causally-ordered broadcast communication」을 전제로 둡니다(W43). 연산을 보내는 CRDT 라면 서버가 없어도 인과 순서로 전달하는 층이 필요하다는 뜻이고, 상태를 통째로 합치는 방식에는 이 전제가 붙지 않습니다.

순서를 어디서 정할지(a 를 고른 뒤):

| 후보 | 근거 | 이 문제에서 |
| --- | --- | --- |
| 가. 문서 서버 한 대가 소유(고름) | W29 · W31 · W32 | 소유를 정하는 일이 세션마다 한 번. 메모리의 문서로 빠름 |
| 나. 소유 없이 데이터베이스 경쟁으로 정함(ShareDB · Firepad) | W44 · W16 | 문서 서버 배정이 필요 없음. 편집마다 데이터베이스 경쟁과 다시 시도가 생김 |
| 다. 서버는 받거나 거절만 하고 클라이언트가 다시 변환(ProseMirror) | W18 | 서버가 단순. 몰리는 문서에서는 거절과 다시 냄이 늘어남(판단) |

**엇갈리는 주장(둘 다 적고 판정하지 않음).** Sun 외 2018(OT 쪽 연구자)은 「CRDT solutions are rarely found in working co-editors」 · 「OT solutions remain the choice for building the vast majority of co-editors」라 적고, 「Therefore, whether or not requiring a server is also not a general differentiating factor between OT and CRDT either.」라 적습니다(W48). Gentle 은 OT 를 만들던 사람으로서 「You need a centralized server to globally order operations, but most systems have a centralized server / database anyway, right?」라 적은 뒤 CRDT 쪽으로 돌아섰습니다(W44). Zed 는 2017 년에 OT 를 시험한 뒤 CRDT 를 골랐다고 적습니다(W35). HI 는 한 사이트 안에서도 다릅니다. HI Figma 는 자기 Google Docs 풀이가 「ends up picking OT」라 적으면서 「concurrent text still needs a real CRDT, where Yjs has become the default」라고도 적습니다(W32).

전환점(판단):

1. **한 문서의 편집자가 100 을 넘어야 하면** 이 구조로는 3절 [4] 의 변환이 서버 한 대의 몫을 넘습니다. Google 처럼 편집자를 묶고 나머지는 읽기 전용으로 보냅니다(W20 「To let more than 100 people view your file at the same time, publish it as a web page instead.」).
2. **끊긴 채 편집하는 시간이 편집 기록을 남기는 기간보다 길어지는 일이 잦으면**(예: 기록을 30일 남기는데 그보다 긴 오프라인) CRDT 로 옮깁니다. Automerge 는 「Each user can independently update the application state on their local device, even while offline」이라 적고 전체 이력을 문서에 둡니다(W38).
3. **서버 없이 기기끼리 합쳐야 하면**(여러 조직의 서버에 걸친 편집이나 기기 사이 직접 동기화) CRDT 로 옮깁니다. Gentle 의 「OT’s one advantage is that it fits well in centralized software」가 이 조건의 반대 면입니다(W44).
4. **문서가 글이 아니라 속성의 묶음이면**(디자인 도구) 속성 단위 LWW 로 옮깁니다(W29 「Since Figma isn't a text editor, we didn't need the power of OTs and could get away with something less complicated.」).
5. **한 문서의 확정이 편집 기록 쓰기 지연에 묶이면**(3절 [6]: 5 ms 에 초당 200 번 < 419 건) 묶어 적기로 옮기고, 그래도 모자라면 Figma 처럼 비동기 기록과 손실 목표를 받아들일지 정합니다(W31). 이때 5행의 허용 0 을 바꿔야 합니다.
6. **문서를 갈래로 나눠 따로 고친 뒤 합치는 흐름이 요구가 되면** CRDT 쪽으로 옮깁니다. Peritext 는 Google Docs 의 OT 가 「assumes that a document has a single, linear timeline of edits, which is managed by a cloud service」라 적고 「OT does not have good support for branching and merging workflows.」라 적습니다(W47).

## 7. 실제 사례 절에 쓸 대응표

| 사례 | 시점 | 이 편의 무엇과 같은가 | 다른 점 |
| --- | --- | --- | --- |
| Jupiter | 1995(W11) | 중앙 서버가 직렬화하고 클라이언트와 둘 사이만 변환 | 서버가 클라이언트마다 상태 공간을 둠(W12). 대상은 위젯 |
| Google Docs | 2010(W6 ~ W10) | 바로 적용 · 한 번에 하나 · 서버 순번 · revision log · 서버 변환 | 2010 년 글. 지금 구조는 확인 안 함. 그때 편집자 50 명까지 |
| Google Wave | 2010-07(W5) | 확정 알림 기다리기 · 서버 상태 공간 하나 · 합쳐 보내기 | 저장 이야기 없음 |
| Figma | 2016 ~ 2022(W26 ~ W31) | 문서마다 프로세스 · 서버가 순서 · 순번 붙은 저널 · 체크포인트 · split brain 과 잠금 | 글이 아니라 속성 단위 LWW. 저널은 비동기(손실 1초 미만 목표) |
| Canva | 2021 · 2024(W33 · W34) | 웹소켓 연결 서버 · 지수 백오프의 예와 지터 권고 · 포인터를 따로 보냄(첫 단계는 Redis 중계, 뒤에 WebRTC) | 편집의 충돌 해결 방식은 글에 없음 |
| Zed | 2022(W35) | 글자 단위 동시 편집 | CRDT(Lamport 시각 · 지운 표시). 복제본 ID 는 중앙에서 줌 |
| ShareDB | 조회일의 현재 판(W16 · W17) | src · seq 로 다시 보낸 편집 거르기 · 적은 뒤 확정 | 문서 서버 소유 대신 데이터베이스 경쟁 |

## 8. 구현 코드 절에 쓸 메모

- 집필 전 확인 코드(TypeScript 207줄)를 바탕으로 합니다. 시계는 가상 시계이고 사건은 (시각, 등록 순서)로 처리하며, 난수는 정해진 씨앗의 선형 합동 생성기입니다(명세 SD26). 세 언어가 같은 출력을 내도록 정수만 씁니다.
- **고칠 곳 하나.** 집필 전 확인 코드는 확정 알림마다 쌓아 둔 편집을 하나만 보냅니다(`this.buffer.shift()`). 3절 [3] 처럼 왕복이 238.656 ms 보다 길면 쌓아 둔 편집이 늘어나므로, 쌓아 둔 편집 전체를 한 메시지(편집 목록)로 보내고 확정 알림에 건수를 담습니다(W5 의 「sends them in bulk」). 목록 안의 편집을 차례로 변환하는 것은 Wave 의 합치기와 결과가 같습니다(판단).
- **더할 것과 줄 수 어림(판단).** 편집 기록 저장소(고유 키 · 스냅숏 · 줄이기) 약 20줄 · 이어받기 약 10줄 · 다시 보내기와 멱등 약 15줄 · 변형 스위치 약 10줄 · 출력 약 10줄이라 TypeScript 가 약 270줄이 됩니다. Rust 는 앞 편들에서 TypeScript 의 1.02 ~ 1.24배였으므로(파일럿 343 · 276줄, 앞 편 289 · 283줄) 280 ~ 340줄이 됩니다(계산). 300줄 안에 두려면 TypeScript 를 240줄 안팎으로 잡아야 합니다(240 × 1.24 ≈ 298, 계산). 그래서 기본 시나리오에 같은 자리 입력을 합치고, 장애 시나리오 하나에 끊김 · 문서 서버를 잃음 · 다시 보내기를 모읍니다. **세대 번호는 코드에 넣지 않습니다.** 정확성은 고유 키가 맡으므로 코드에서 7행을 보일 수 있고, 세대 번호가 없을 때의 늦어짐은 한계 10 으로 적습니다.
- 「이 모형에서는」을 붙일 자리: 편집 기록 저장소와 스냅숏 저장소(메모리의 사전이고, 같은 키가 이미 있으면 쓰기를 거절하는 함수 하나로 고유 키를 흉내 냄) · 문서 서버를 잃음(메모리 상태를 버리고 새 객체를 만듦) · 배정 저장소(시나리오가 새 서버를 직접 정함) · 연결(지연이 정해진 한 방향 통로이고 끊긴 동안 보낸 것은 이어진 뒤 차례대로 도착) · 브라우저 저장소(클라이언트 메모리. 탭을 닫는 경우는 다루지 않음) · 접속자 표시(다루지 않음).
- **출력에 고정할 값(판단).** 시나리오마다 서버의 문서와 사본들 · 서로 다른 문서 수(고른 구조에서 1) · 편집 기록 건수 · 다시 보낸 편집 수와 그중 다시 적용한 수(고른 구조에서 0) · 이어받을 때 다시 적용한 기록 건수 · 확정 알림까지 걸린 가상 시간. 부하 시나리오의 변환 없음은 서로 다른 문서 6개를 고정합니다(집필 전 확인 출력). **변형 실행 후보**는 변환 끔(5절 2) · 기록에 적기 전 확정 알림(5절 4) · 멱등 끔(5절 5) · 확정 알림을 기다리지 않음(5절 6) · 하나씩 보내기(5절 7) · 줄인 기록 앞의 기준 순번(5절 8) · 고유 키 끔(5절 9). 집필 전 확인에서 실행한 것은 변환 끔 하나뿐이고 나머지 결과는 실행 확인 안 함입니다. 줄 수를 보고 두세 개만 고릅니다.

## 9. 미해결 질문

1. 지금 Google Docs 가 2010 년 블로그의 구조(중앙 서버 OT · 한 번에 하나)를 그대로 쓰는지: 확인 안 함.
2. HI Google Docs 의 유료 본문(비기능 요구 · 규모 · 구조): 확인 안 함. HI Figma 가 그 풀이는 「ends up picking OT」라고만 적음(W32).
3. 1절 (가) 「기록에 적고 나서 확정 알림」과 Figma 의 비동기 저널 가운데 무엇을 가이드의 기본으로 둘지. 노트는 적고 나서(판단). 그 지연 비용의 실측은 확인 안 함.
4. 1절 (나) 줄인 기록 앞의 기준 순번으로 온 편집을 OT 에서 합치는 방법을 적은 1차 자료: 찾지 못함. 차이로 만든 편집에 맞추는 방법은 이 노트의 판단.
5. 다른 편집자 화면에 보이기까지의 목표 시간(2행의 1초): 출처 없음.
6. 문서 ID 로 문서 서버를 정하는 방식과 이어받기에 걸리는 시간(12행의 30초): Figma · Canva 글에 없음.
7. (풀림, 2026-12-04) CP2/TP2 가 늘 필요하지는 않다는 1차 자료는 W48 의 4.1.3절에 있음. Ressel 외 1996 등은 열지 못함.
8. Sun 외 2018 의 학술지 게재 여부와 「OT 가 대다수」 주장의 지금 유효성: 확인 안 함. 2026 년의 HI Figma 는 「Yjs has become the default」라 적음.
9. 중앙 서버 OT 에서 같은 자리 단어의 끼어들기를 막는 방법: Fugue 는 CRDT 쪽 해법. OT 쪽 1차 자료는 확인 안 함.
10. Google 의 100 이 정확히 100 일 때 허용인지: 두 페이지의 표현이 다름(W19 up to · W20 100 or more).
11. 편집 기록을 남길 기간(오프라인을 허용할 기간)의 실제 값: 확인 안 함.
12. 1절 (다) · (라) 스냅숏 주기와 소유 장치의 근거가 Figma 하나뿐임. 세대 번호와 잠금 UUID 가운데 무엇을 가이드에 쓸지.
13. 옮겨 치기 속도를 작문 중 편집 속도로 바꿀 비율: 근거 없음.
14. Canva 편집 쪽의 충돌 해결 방식(OT · CRDT · LWW): 글에 없음.

## 10. 원문 대조

대조 날짜는 모두 2026-12-02 입니다. 「글자 그대로」는 원문 페이지를 다시 받아 태그를 벗긴 텍스트(PDF 는 `pdftotext`, 2010 Google 블로그 넷은 원래 페이지의 템플릿 스크립트에서 뽑은 본문과 1 ~ 3편을 한 파일로 인쇄한 사본 PDF)에서 문자열을 찾은 것입니다. 따옴표 모양 · 공백 · 백틱 · 밑줄 · 별표 · 줄표만 맞췄습니다. 조사 워커가 옮긴 인용은 A 113개 중 97개 · B 107개 중 100개 · C 103개 중 99개 · D 105개 중 102개가 글자 그대로였고, 공백만 다른 것이 A · D 에 하나씩 있었습니다. 나머지는 대부분 한국어 낱말이거나 코드 주석의 줄바꿈 · PDF 줄 끝 문제였고, 실제로 어긋난 것은 머리말 정정 (1) · (2)입니다. 노트를 쓴 뒤 노트 안의 「…」 가운데 라틴 문자 12자 이상인 인용을 모두 다시 뽑아 원문 62편 전체에서 찾았습니다(`quotecheck.py`). **188개 모두 글자 그대로 맞았고, 공백만 다른 것과 못 찾은 것은 0개입니다.** 집필 뒤 정정(2026-12-04, 머리말)까지 넣고 같은 원문에서 다시 찾으니 192개 모두 맞았습니다. 워커 B 의 틀린 초록 첫머리는 인용이 아니라 백틱으로 적었습니다.

| 출처 | 대조 방법 | 본문에 쓸 수 있는 것 | 세기 · 같은 글 안의 다른 값 · 대상 · 「없음」을 확인한 낱말 |
| --- | --- | --- | --- |
| W1 · W2 HI Google Docs · Educative | 글자 그대로(열린 부분) | W1 기능 요구 넷 · 범위 밖 셋 · 딥다이브 제목 둘. W2 기능 · 비기능 요구 | 교육용. W1 은 「Purchase Premium to Keep Reading」 뒤로 본문 없음(게시 2024-07-14, 정정). W2 는 「The system must support a large number of concurrent users ...」에서 끊김(날짜 확인 안 함) |
| W3 · W4 system-design-primer · Fraser | 글자 그대로 | 「Design Google docs」 항목과 링크 · 잠금과 사건 전달과 3방향 병합의 한계 | W3 은 풀이 없음. W4 는 2009-01 |
| W5 Wave 백서 | 글자 그대로 | 확정 알림 기다리기 · 쌓아 두었다 합쳐 보내기 · 서버 상태 공간 하나 · 덩어리로 보임 | 「approximately one round trip time」 · 「We believe」. 판 표기 「1.1 - July 2010」. 저장 이야기 없음 |
| W6 ~ W10 Google 블로그 | 글자 그대로(템플릿 본문 · 사본 PDF) | 문단 잠금 · 판 비교 · revision log · 처음부터 다시 적용 · 한 번에 하나 · 서버 변환 | 「If OT is implemented correctly」 · 「never send more than one」. 1편 2010-09-21 과 요약 글 2010-09-28 은 다른 글(정정). 「up to 50 simultaneous editors」(2010) |
| W11 · W12 Jupiter · Wei | 글자 그대로(W12 는 내용만) | 중앙 구조 · 직렬화 · 둘 사이 동기화 | 대상은 위젯. W12 의 「nn」은 렌더링 흔적이라 인용하지 않음 |
| W13 · W14 Imine · Wikipedia | 글자 그대로 | 수렴의 정의 · 증명이 어려움 · TP 조건과 표 분류 | W14 는 2차(마지막 수정 2026-11-28). 「required only if」 |
| W15 ot.js | 글자 그대로(소스 주석) | 서버의 변환 · 세 상태 · 다시 보내기 · 커서 변환 | 「bit rotting」 — 관리 멈춤 |
| W16 ~ W18 ShareDB · ProseMirror | 글자 그대로 | src · seq 로 거르기 · 흉내 낸 src 위험 · 적은 뒤 확정 · 경쟁 뒤 다시 시도 · 중앙 권한이 순서를 정함(W18) | 라이브러리 문서. ShareDB 문서에 「확정 알림 전 하나만」 규칙은 없음. W18 은 서버 변환 없음 |
| W19 ~ W24 Google 도움말 | 글자 그대로 | 100(탭 · 기기) · 100(사람) · 1.02 million · 오프라인 조건 · 버전 기록 | 「up to 100 open tabs or devices」와 「When 100 people or more」 기준이 다름 · 「may occasionally be merged」 · 「Up to」 |
| W25 Dhakal | 글자 그대로 | IKI 238.656 ms · 51.56 WPM | 「transcribe」 — 옮겨 치기. 빠른 사람 IKI 약 120 ms |
| W26 ~ W30 Figma 2016 ~ 2020 | 글자 그대로 | 커서 표시 · 서버가 순서 · 속성 단위 LWW · 문서마다 프로세스 · 오프라인과 IndexedDB | 「currently」 · 「arbitrary amount of time」. 디자인 도구 |
| W31 Figma 2022 | 글자 그대로 | 메모리 상태 · 30 ~ 60초 체크포인트 · 순번 · 비동기 저널 · 잠금 UUID 조건부 쓰기 · 33 ms | 「Our goal was <1s of data loss.」(목표) · 「95% of edits … within 600ms」 · 「persists 95% of changes within ~600ms」(측정, ~) · 「could lose up to 60 seconds」(저널 전) · 「can take ~4 seconds or more」 |
| W32 HI Figma | 글자 그대로 | 소유는 세션마다 · 다시 이어진 뒤 확정 알림 전 편집을 다시 보냄 · OT 와 CRDT 에 대한 두 문장 | 교육용 해설. 게시 2026-07-28(정정) |
| W33 · W34 Canva | 글자 그대로 | soft real-time · 백오프와 지터 · 포인터 수치 | 「say, after a second」 · 「We set a goal」 · 「approximately 100,000」. W34 는 포인터 서비스 한정 |
| W35 Zed | 글자 그대로 | 교환 가능한 구조 · 지운 표시 · 2017 년의 OT 시험 · 메타데이터 비용 | 「in practice … isn't an issue on modern computing」 — 수치 없음. 소문자 in(정정) |
| W36 ~ W40 Yjs · Automerge · Fluid | 글자 그대로 | 적용 순서 무관 · 지운 내용 버리기 · 오프라인 · 이력 보존 · 접속자 표시를 따로 | Yjs 「usually」 · Fluid 의 API 사용 중지 안내 · Automerge 「The savings are not all that great」 |
| W41 ~ W43 Kleppmann · Fugue · Shapiro | 글자 그대로 | 끼어들기의 정의 · 정오표 · OT 와 CRDT 모두에서 흔함 · Jupiter 표시 · 합의 없이 수렴 · 인과 순서 방송 가정 | 「often nondeterministic」 · 「proven」과 「not been able to find」를 표가 구분. W43 은 정의 문장 |
| W44 ~ W46 Gentle · crdt-benchmarks | 글자 그대로 | OT 의 장단점 · 기록 줄이기 비용 · 데이터베이스 경쟁 · CRDT 의 크기 · B4 편집 259,778 건과 Yjs docSize 159,929 bytes(W46) | 「(I think)」 · 「10k-100k」는 조건 없는 말 · 2021 기록은 「There aren't any concurrent edits in this trace」. W46 의 memUsed 는 「only approximates」이고 wasm 런타임 메모리를 재지 않아 구현 사이 비교 불가(편집 수 정정) |
| W47 Peritext | 글자 그대로 | OT 는 한 줄의 시간선을 가정 | 게시 2021-11-23 |
| W48 Sun 외 2018 | 글자 그대로 | OT 가 대다수 · 서버 유무는 구분점 아님 · 모든 시스템이 클라이언트-서버 | OT 쪽 연구자. 「Over one decade later, however」(정정) |

## 11. 출처

- W1. Stefan Mai · Design a Collaborative Document Editor Like Google Docs (Hello Interview) — https://www.hellointerview.com/learn/system-design/problem-breakdowns/google-docs (게시 2024-07-14 · 조회 2026-12-02) · 교육용 · 유료 일부 · 사례 목록의 HI google-docs
- W2. Educative · Requirements of Google Docs’ Design (Grokking Modern System Design Interview) — https://www.educative.io/courses/grokking-the-system-design-interview/requirements-of-google-docs-design (날짜 확인 안 함 · 조회 2026-12-02) · 교육용 · 열린 부분 · 사례 목록의 GM
- W3. donnemartin/system-design-primer README — https://github.com/donnemartin/system-design-primer (조회 2026-12-02) · 사례 목록의 P
- W4. Neil Fraser · Differential Synchronization — https://neil.fraser.name/writing/sync/ (2009-01 · 조회 2026-12-02) · W3 의 「Design Google docs」 항목이 단 링크
- W5. David Wang · Alex Mah · Soren Lassen · Google Wave Operational Transformation — https://apache.googlesource.com/incubator-retired-wave/+/refs/tags/wave-0.4-rc1/whitepapers/operational-transform/operational-transform.html (1.1 - July 2010 · 조회 2026-12-02) · 사례 목록의 B28
- W6. Jeff Harris · What’s different about the new Google Docs? (Google Drive Blog) — https://drive.googleblog.com/2010/05/whats-different-about-new-google-docs.html (2010-05-11 · 조회 2026-12-02)
- W7. John Day-Richter · What’s different about the new Google Docs: Working together, even apart (Google Drive Blog) — 사본 PDF https://idl.uw.edu/future-scholarly-communication/files/2010-GoogleDocs-OT.pdf (2010-09-21 · 조회 2026-12-02)
- W8. John Day-Richter · What’s different about the new Google Docs: Conflict resolution — https://drive.googleblog.com/2010/09/whats-different-about-new-google-docs_22.html (2010-09-22 · 조회 2026-12-02)
- W9. John Day-Richter · What’s different about the new Google Docs: Making collaboration fast — https://drive.googleblog.com/2010/09/whats-different-about-new-google-docs.html (2010-09-23 · 조회 2026-12-02)
- W10. John Day-Richter · What’s different about the new Google Docs: Working together, even apart (Google Cloud Blog 요약 글) — https://cloud.googleblog.com/2010/09/whats-different-about-new-google-docs.html (2010-09-28 · 조회 2026-12-02)
- W11. David A. Nichols 외 · High-Latency, Low-Bandwidth Windowing in the Jupiter Collaboration System (UIST '95) — https://lively-kernel.org/repository/webwerkstatt2011/projects/Collaboration/paper/Jupiter.pdf · 초록 https://uist.acm.org/uist1995/abstracts/Nichols.html (1995 · 조회 2026-12-02)
- W12. Hengfeng Wei 외 · Specification and Implementation of Replicated List: The Jupiter Protocol Revisited — https://ar5iv.arxiv.org/html/1708.04754 (OPODIS 2018 · 조회 2026-12-02)
- W13. Abdessamad Imine 외 · Proving Correctness of Transformation Functions in Real-Time Groupware (ECSCW 2003) — https://perso.lisn.upsaclay.fr/mbl/ENS/CSCW/2013/papers/Imine-ECSCW03.pdf (2003 · 조회 2026-12-02)
- W14. Wikipedia · Operational transformation — https://en.wikipedia.org/wiki/Operational_transformation (마지막 수정 2026-11-28 · 조회 2026-12-02) · 2차
- W15. Tim Baumann · ot.js `lib/server.js` · `lib/client.js` · README — https://github.com/Operational-Transformation/ot.js (날짜 확인 안 함 · 조회 2026-12-02)
- W16. ShareDB 문서 · Op submission — https://share.github.io/sharedb/middleware/op-submission (조회 2026-12-02)
- W17. ShareDB 문서 · Doc — https://share.github.io/sharedb/api/doc (조회 2026-12-02)
- W18. ProseMirror Guide · Collaborative editing — https://prosemirror.net/docs/guide/ (조회 2026-12-02)
- W19. Google Drive 도움말 · Share files from Google Drive(Sharing limits) — https://support.google.com/drive/answer/2494822?hl=en (조회 2026-12-02)
- W20. Google Workspace 학습 센터 · Document sharing basics in Google Docs — https://support.google.com/a/users/answer/9305685?hl=en (조회 2026-12-02)
- W21. Google Drive 도움말 · Files you can store in Google Drive — https://support.google.com/drive/answer/37603?hl=en (조회 2026-12-02)
- W22. Google Docs 도움말 · Work on Google Docs, Sheets, & Slides offline — https://support.google.com/docs/answer/6388102?hl=en (조회 2026-12-02)
- W23. Google Drive 도움말 · Use Google Drive files offline — https://support.google.com/drive/answer/2375012?hl=en (조회 2026-12-02)
- W24. Google Docs 도움말 · version history — https://support.google.com/docs/answer/190843?hl=en (조회 2026-12-02)
- W25. Vivek Dhakal 외 · Observations on Typing from 136 Million Keystrokes (CHI 2018) — https://www.pokristensson.com/pubs/DhakalEtAlCHI2018.pdf (2018-04 · 조회 2026-12-02)
- W26. Evan Wallace · Multiplayer editing in Figma — https://www.figma.com/blog/multiplayer-editing-in-figma/ (2016-09-28 · 조회 2026-12-02)
- W27. Evan Wallace · Realtime editing of ordered sequences — https://www.figma.com/blog/realtime-editing-of-ordered-sequences/ (2017-03-06 · 조회 2026-12-02)
- W28. Evan Wallace · Rust in production at Figma — https://www.figma.com/blog/rust-in-production-at-figma/ · 사본 https://madebyevan.com/figma/rust-in-production-at-figma/ (2018-05-02 · 조회 2026-12-02)
- W29. Evan Wallace · How Figma’s multiplayer technology works — https://www.figma.com/blog/how-figmas-multiplayer-technology-works/ (2019-10-16 · 조회 2026-12-02) · 사례 목록의 B13
- W30. Figma · Behind the feature: The hidden challenges of autosave — https://www.figma.com/blog/behind-the-feature-autosave/ (2020-10-27 · 조회 2026-12-02)
- W31. Darren Tsung · Making multiplayer more reliable — https://www.figma.com/blog/making-multiplayer-more-reliable/ (2022-10-20 · 조회 2026-12-02)
- W32. Evan King · How Figma Built Multiplayer Editing on Simplified CRDTs (Hello Interview) — https://www.hellointerview.com/learn/system-design/in-the-wild/figma-multiplayer (게시 2026-07-28 · 조회 2026-12-02) · 교육용 해설
- W33. Sergey Tselovalnikov 외 · Enabling real-time collaboration with RSocket (Canva) — https://www.canva.dev/blog/engineering/enabling-real-time-collaboration-with-rsocket/ (2021-05-27 · 조회 2026-12-02) · 사례 목록의 B25
- W34. Canva Engineering · Real-time mouse pointers — https://canva.dev/blog/engineering/realtime-mouse-pointers (2024-08-15 · 조회 2026-12-02)
- W35. Nathan Sobo · How CRDTs make multiplayer text editing part of Zed's DNA — https://zed.dev/blog/crdts (2022-12-01 · 조회 2026-12-02) · 사례 목록의 B27
- W36. Yjs 문서 · README · INTERNALS — https://docs.yjs.dev/ · https://github.com/yjs/yjs (날짜 확인 안 함 · 조회 2026-12-02)
- W37. Yjs 문서 · About Awareness — https://docs.yjs.dev/api/about-awareness (조회 2026-12-02)
- W38. Automerge 문서 · Hello · Modeling Data — https://automerge.org/docs/hello/ · https://automerge.org/docs/cookbook/modeling-data/ (조회 2026-12-02)
- W39. Automerge 문서 · Ephemeral Data — https://automerge.org/docs/reference/repositories/ephemeral/ (조회 2026-12-02)
- W40. Fluid Framework 문서 · Signals — https://fluidframework.com/docs/concepts/signals (조회 2026-12-02)
- W41. Martin Kleppmann 외 · Interleaving anomalies in collaborative text editors (PaPoC 2019) · 정오표 — https://martin.kleppmann.com/papers/interleaving-papoc19.pdf · https://martin.kleppmann.com/2019/03/25/papoc-interleaving-anomalies.html (2019-03 · 조회 2026-12-02)
- W42. Matthew Weidner · Martin Kleppmann · The Art of the Fugue: Minimizing Interleaving in Collaborative Text Editing — https://arxiv.org/abs/2305.00583 (v1 2023-04-30 · v3 2025-10-21 · 조회 2026-12-02)
- W43. Marc Shapiro 외 · Conflict-free Replicated Data Types (SSS 2011) — https://www.cs.tufts.edu/~nr/cs257/archive/marc-shapiro/CRDTs_SSS-2011.pdf (2011 · 조회 2026-12-02)
- W44. Joseph Gentle · I was wrong. CRDTs are the future — https://josephg.com/blog/crdts-are-the-future/ (2020-09-26 · 조회 2026-12-02)
- W45. Joseph Gentle · 5000x faster CRDTs: An Adventure in Optimization — https://josephg.com/blog/crdts-go-brrr/ (2021-07-31 · 조회 2026-12-02)
- W46. dmonad/crdt-benchmarks README — https://github.com/dmonad/crdt-benchmarks (날짜 확인 안 함 · 조회 2026-12-02)
- W47. Geoffrey Litt 외 · Peritext (Ink & Switch) — https://www.inkandswitch.com/peritext/ (2021-11-23 · 조회 2026-12-02)
- W48. Chengzheng Sun 외 · Real Differences between OT and CRDT for Co-Editors — https://arxiv.org/abs/1810.02137 (2018-10-04 · 조회 2026-12-02) · OT 쪽 연구자
