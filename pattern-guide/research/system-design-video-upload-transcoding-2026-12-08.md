# 리서치 노트 — 동영상 업로드와 인코딩: 끊겨도 이어 올리고, 가장 낮은 화질부터 보이게

- 조사일: 2026-12-08. 자료 조사는 조사 워커 넷이 했습니다(요구와 규모 · 분할 업로드와 이어 올리기 · 인코딩 파이프라인 · 패키징과 재생과 전달). 조사 워커의 도구는 본문을 요약해 알려 주는 방식이라 워커가 옮긴 문장을 그대로 믿지 않고, 같은 날 원문 52편을 다시 받아 문자열을 맞췄습니다(10절).
- 쓰임: [시스템 설계 사례 가이드](system-design-guide-plan-2026-11-13.md) 1차 묶음의 열한째 편(`video-upload-transcoding` 가칭 · 사례 목록 [MD-01](system-design-cases-2026-11-13.md)) 집필 입력입니다. 카드 `KAN-002.3-8DTJ6W` S24 의 산출물입니다.
- 표기: (계산)은 출처 수치로 이 노트가 계산한 값, (가정)은 가이드가 상황을 정하려고 둔 값, (판단)은 출처로 확정되지 않은 이 노트의 추정입니다. 확인하지 못한 것은 「확인 안 함」으로 적었습니다. 출처 번호는 `Y` 로 시작합니다(앞 노트의 `V` · `C` · `L` · `P` · `T` · `G` · `K` · `N` · `M` · `Q` · `U` · `W` 와 겹치지 않게). 사례 목록 MD-01 행의 근거와 이 노트 번호의 대응은 HI youtube = Y1 · XU1 = Y2 · DG = Y3 · GM = Y4 · D18 = Y44 입니다.
- **사례마다 시점이 다릅니다.** YouTube 블로그는 2010-07-29 · 2011-02-14 · 2012-01-23 이고, Facebook SVE 논문은 2017-10(SOSP '17), Facebook 인코딩 글은 2021-04-05, Instagram 글은 2022-11-04 입니다. Netflix 글은 2015-12-09 · 2015-12-14 · 2016-03-17 · 2021-05-21(InfoQ 강연 정리) · 2024-01-10 · 2024-04-09 이고, Google VCU 논문은 2021-04(ASPLOS '21), Mux 글은 2023-04-27 입니다. 도움말 · 클라우드 문서 · 명세는 조회일의 현재 판입니다(Apple HLS 명세는 개정 기록의 최신 항목이 2025-06-26). 2011 년의 YouTube 구조와 2015 년의 Netflix 값을 지금 값처럼 쓰지 않습니다.
- **교육용 자료의 한계.** Hello Interview YouTube(Y1, 2024-07-10)는 요구 · 구조 · 깊이 살피기가 모두 열려 있습니다. DesignGurus(Y3)도 요구 · 규모 · 구조가 열려 있습니다. Educative(Y4)는 요구 절까지 열리고 「We cover its design in detail in the Ask ...」에서 끊깁니다(자원 추정 절은 목차 제목만 보임). ByteByteGo(Y2)는 요구 · 규모 · 구조가 열려 있으나 날짜는 확인 안 함입니다. **규모는 교육 자료의 가정(Y1 의 하루 약 100만 편)을 받아 계산하고, 회사 값은 비교로만 씁니다(3절).**
- **앞 편(S22 · S23)에서 되먹인 것.** SY-01 은 게이트가 11라운드까지 갔고, 9라운드부터는 출처의 단서 낱말(~ · or more · up to)을 뺀 수와 가정 장면의 값을 늘 그런 값처럼 옮긴 곳이 걸렸습니다. 그래서 (1) 10절 원문 대조표의 「세기」 칸 옆에 「장면」 칸(측정 · 목표 · 가정 · 예 · 규격 · 설명)을 두었습니다. (2) 0절에서 「최대」(잰 값 가운데 가장 큰 값) · 「상한」(이 설계가 정해서 넘을 수 없는 값) · 「까지」(제품이나 서비스가 정한 한도, up to)를 미리 나눴습니다. (3) 어림값에서 나온 계산에는 처음부터 ≈ 를 붙였습니다. (4) 부품마다 멈출 때와 잃을 때 어기는 요구 행을 4-11 의 표로 먼저 정하고, 칸마다 4-10 남는 한계의 번호를 달았습니다.
- **조사 워커 주장 정정 다섯.** (1) 워커 C 는 SVE 의 작업 그래프 문장 끝을 `collect segments, and then join segments, and then join tracks` 로 옮겼으나 원문은 「split into tracks, segment, split into encodings, collect segments, join segments, and then join tracks」입니다(Y22). (2) 워커 D 는 Krishnan · Sitaraman 의 문장 끝을 `re-buffering` 으로 옮겼으나 원문은 「no rebuffering」입니다(Y43). (3) 워커 B 는 GCS 의 「must be a multiple of 256 KiB」(Y13)와 「should be a multiple of 256 KiB」(Y14)를 같은 대상의 불일치로 적었으나, must 는 클라이언트 라이브러리의 버퍼 크기에, should 는 JSON · XML API 로 보내는 조각 크기에 붙습니다. 대상이 다릅니다. (4) 워커 C 는 Netflix 2015 년 글 두 편을 「열지 못함」으로 적었으나, 내장 브라우저 창에서 본문을 열어 문단을 옮겨 적었고, 옮긴 문단의 해시(SHA-256 앞 6바이트)가 원래 글의 문단 해시와 Y24 는 9 문단, Y25 는 6 문단 모두 같았습니다. Y24 의 첫 대조에서 한 문단이 달라 옮겨 적은 쪽을 고친 뒤 다시 맞췄습니다. (5) 워커 C 가 열지 못한 Netflix 2024 년 글 두 편(Y26 · Y27)은 복사본 사이트에서 받은 뒤, 원래 글의 문단 해시와 맞춰 Y26 은 50 문단 중 47, Y27 은 59 문단 중 56 이 글자 그대로 같았습니다. 그와 따로 두 글의 문장 아홉(Y26 넷 · Y27 다섯)이 원래 글의 본문에 있는 것을 브라우저 창에서 확인했고, 이 노트는 그 가운데 넷만 인용합니다. 『The Netflix Cosmos Platform』(2021)은 열지 않았습니다(확인 안 함). 같은 복사본 사이트에서 받은 『Netflix Video Quality at Scale with Cosmos Microservices』(2021, 10절의 VQS)는 원래 글과 문단을 맞추지 않아 쓰지 않았습니다.
- **같은 회사의 두 쪽이 낱말을 달리 쓰는 곳.** YouTube 도움말 71674(Y9)는 「This process helps you complete the upload process faster.」이고, 58134(Y10)는 「This process helps you complete the upload flow faster.」입니다. 인용할 때는 쪽마다 따로 옮깁니다.

### 명세 절과 이 노트의 대응

| 명세 절(`system-design-guide` 1.1.2) | 이 노트에서 읽을 곳 |
| --- | --- |
| `requirements` 문제와 요구사항 | 0절 · 1절 · 2절 |
| `estimation` 규모 추정 | 3절 |
| `diagram` 개념도 · `tech.item` 기술 상세 설명 | 4절(4-1 조각 업로드와 세션 · 4-2 업로드 끝과 원본 · 4-3 작업 그래프 · 4-4 배치와 우선순위 · 4-5 점유와 점유 만료 · 4-6 멱등 저장 · 4-7 패키징과 세그먼트 · 4-8 화질 사다리 · 4-9 재생과 전달 · 4-10 남는 한계 · 4-11 부품 × 멈춤 · 잃음 표) |
| `detail.scenario` 시나리오 셋 | 5절 |
| `alternatives` 후보 · 결정 · 전환점 | 6절 |
| `example.context` · `example.impl` 구현 코드 | 8절 |
| `fit` 요구 충족 확인 | 2절의 요구 후보 · 4-10 의 행 목록 · 4-11 의 표 · 8절의 출력에 고정할 값 |
| `example.realworld` 실제 사례 | 7절 |
| `selfcheck` 스스로 점검하기 | 4-11 의 표 · 5절의 변형 · 6절의 전환점 |
| `refs` 참고 자료 | 11절(본문이 쓴 출처만 옮김) |

## 0. 낱말 — 한 뜻으로 정해 둘 것

이 편에는 「잘게 나눈 것」을 가리키는 낱말이 셋(업로드의 조각 · 인코딩의 구간 · 재생의 세그먼트)이고, 출처는 셋을 모두 chunk 나 segment 로 부릅니다. 가이드는 아래 뜻으로만 쓰고, 처음 나오는 자리(개념도와 그 대체 텍스트 · 문제 절 포함)에서 풀어야 합니다(판단).

| 낱말 | 이 편의 뜻 | 쓰지 않는 뜻(그때 쓸 말) |
| --- | --- | --- |
| 원본 | 사용자가 올린 동영상 파일 하나 | 인코딩 결과(→ 화질별 결과) |
| 조각 | 업로드 단위. 클라이언트가 원본을 바이트로 잘라 요청 하나에 하나씩 보내는 것. 기본 8 MiB(256 KiB × 32). S3 의 part, GCS · YouTube 의 chunk, tus 의 PATCH 본문 | 인코딩 단위(→ 구간) · 재생 단위(→ 세그먼트) |
| 조각 번호 | 조각에 1 부터 붙이는 번호(S3 의 part number, 1 ~ 10,000). 모형 코드는 0 부터 셈 | 바이트 위치(→ 위치) |
| 업로드 세션 · 세션 기록 | 원본 하나를 올리는 동안의 단위(세션 ID 하나) · 그 세션에서 받은 조각 번호와 조각마다의 ETag(조각 내용의 검사값)를 적은 기록 | 로그인 세션 |
| 업로드 끝 | 모든 조각을 받고 클라이언트의 완료 요청에 서버가 답한 때. 이때 원본이 객체 하나가 됨 | 클라이언트가 마지막 조각을 보낸 때 |
| 구간 | 인코딩 단위. 원본 60초. 앞이 키프레임으로 시작해 앞뒤 구간 없이 따로 인코딩할 수 있는 토막(closed GOP) | 조각 · 세그먼트 |
| 키프레임 | 앞 프레임 없이 풀 수 있는 프레임(IDR). 2초마다 둠 | |
| 세그먼트 | 재생 단위. HLS · DASH 의 미디어 파일 하나. 6초. 60초 구간 하나는 세그먼트 10개 | 조각 · 구간 |
| 화질 · 화질 사다리 | 해상도와 평균 비트레이트 한 쌍(rendition · variant) · 한 영상에 만드는 화질의 묶음(bitrate ladder). 이 편은 540p · 720p · 1080p | 화면의 선명함 일반 |
| 인코딩 | 원본을 한 화질로 다시 압축하는 것. 출처의 transcoding 도 인코딩으로 옮김 | |
| 패키징 | 한 화질의 인코딩 결과를 세그먼트로 나누고 재생 목록 파일을 쓰는 것 | |
| 재생 목록 파일 | HLS 의 Multivariant Playlist · Media Playlist 와 DASH 의 MPD(출처의 manifest) | |
| 작업 | 워커 한 대가 한 번에 맡는 일. (영상, 구간, 화질) 인코딩 하나 또는 (영상, 화질) 패키징 하나. 출처의 job · task 를 모두 작업으로 옮김 | 영상 하나의 일 전체(→ 작업 그래프) |
| 작업 그래프 | 한 영상의 작업과 그 앞뒤 관계(DAG, 방향이 있고 되돌아오는 길이 없는 그래프) | |
| 스케줄러 | 작업 그래프를 만들고, 준비된 작업을 우선순위대로 워커에 주고, 점유 만료를 세는 서버 | 워커 |
| 점유 · 점유 만료 | 워커가 작업을 받아 맡고 있는 상태 · 그 상태가 정해진 시간(300초) 안에 완료 보고가 없어 풀리고 다른 워커에 다시 주어지는 것. 출처의 lease · visibility timeout · ack deadline | 잠금 |
| 완료 보고 · 저장 | 워커가 작업을 끝냈다고 알리는 것 · 그 결과를 작업 기록에 처음 한 번 적는 것. 같은 작업의 완료 보고가 두 번 와도 저장은 한 번 | |
| 작업 기록 | (영상, 구간 또는 패키징, 화질)을 키로 완료를 적는 저장소. 같은 키가 이미 있으면 쓰기를 거절함(조건부 쓰기) | 업로드 세션 기록 |
| 재생 가능 | 가장 낮은 화질(540p)의 패키징이 끝나 재생 목록 파일로 볼 수 있게 된 때 | 업로드 끝 |
| 멈춤 · 잃음 | 부품의 기억은 그대로인 채 답하지 않는 상태 · 부품의 메모리나 적은 기록이 사라지는 것 | 둘을 섞어 쓰지 않음 |
| 최대 · 상한 · 까지 | 잰 값 가운데 가장 큰 값(모형 출력의 「최대 352초」) · 이 설계가 정해서 넘을 수 없게 한 값(점유 만료 300초) · 제품이나 서비스가 정한 한도(「256 GB 까지」, 원문의 up to) | 셋을 섞어 쓰지 않음. up to 를 「최대」로 옮기지 않음 |
| MiB · MB | 2²⁰ 바이트 · 10⁶ 바이트. GB · TB · PB 도 10 의 거듭제곱 | YouTube 의 「256 GB」가 어느 쪽인지는 확인 안 함 |
| 행 · 건 | 요구 표의 행 번호에만(「3행」) · 저장소에 적은 기록 하나 | 둘을 섞어 쓰지 않음 |
| 칸 | 표의 칸에만 | 저장소의 열 |

## 1. 이 노트의 결론

이 문제를 어렵게 만드는 것은 셋입니다. 원본이 크고(YouTube 는 「256 GB or 12 hours, whichever is less」까지, Y8) 사람이 쓰는 회선은 끊기므로 한 번에 올리면 처음부터 다시 올리게 됩니다(Y13). 인코딩은 무거워서(Y1 「the most expensive computation」) 한 영상에 여러 화질을 만드는 동안 사용자가 기다립니다. 작업을 나눠 여러 워커에 맡기면 워커가 멈추거나 같은 작업이 두 번 실행되는 일을 피할 수 없습니다(Y22 의 21 번 · Y32 · Y34 · Y36).

이 노트의 추천 구조(판단)는 이렇습니다. **클라이언트는 업로드 서버에서 세션을 받고 원본을 8 MiB 조각으로 잘라 조각 번호와 함께 객체 저장소에 바로 올립니다(Y1 의 presigned URL · Y16). 업로드 서버는 받은 조각 번호와 ETag 를 세션 기록에 적고, 끊긴 클라이언트가 물으면 빠진 번호만 알려 줍니다(Y3 · Y14). 모든 조각을 받고 완료 요청이 오면 원본이 객체 하나가 되고(Y16), 업로드 서버는 업로드 끝을 적은 뒤 그 원본을 가리키는 작업 그래프를 스케줄러에 넘깁니다. 원본 자체는 큐에 넣지 않습니다(Y3). 작업 그래프는 60초 구간 × 화질(540p · 720p · 1080p)마다 인코딩 작업 하나, 화질마다 그 구간을 다 모은 뒤 패키징 작업 하나입니다(Y22 · Y27). 스케줄러는 540p 작업을 먼저 줍니다(Y9 · Y29). 워커가 작업을 받으면 300초 점유가 걸리고, 그 안에 완료 보고가 없으면 다른 워커에 다시 줍니다(Y24 · Y32). 완료는 작업 기록에 (영상, 구간, 화질) 키의 조건부 쓰기로 한 번만 저장하고, 두 번째 완료 보고는 저장하지 않습니다(Y34 · 판단). 패키징은 6초 세그먼트와 CMAF(HLS 와 DASH 가 같은 세그먼트를 쓰는 형식) 한 벌로 냅니다(Y37 · Y41). 재생과 전달(CDN · 플레이어의 화질 고르기)은 기술 설명과 구조의 가정으로만 다룹니다(4-9).**

이 구조를 고른 이유는 셋입니다.

1. **조각 번호로 올리면 끊겨도 받은 것은 남고, 병렬로도 올릴 수 있습니다.** S3 는 「You can upload these object parts independently, and in any order.」 · 「If transmission of any part fails, you can retransmit that part without affecting other parts.」라 적습니다(Y16). 바이트 위치로 이어 올리는 방식(tus · GCS)도 끊긴 뒤를 이어 가지만, 한 세션의 바이트를 차례대로만 받습니다(Y15 의 409 · 6절 a).
2. **가장 낮은 화질을 먼저 내면 같은 워커 수로 「볼 수 있을 때까지」가 짧아집니다.** YouTube 는 「When you upload a video, it will initially be processed in low quality.」라 적고(Y9), Facebook 은 「a set of quick initial H264 ABR encodings」를 먼저 만든다고 적습니다(Y29). 집필 전 확인 코드에서 작업 차례만 바꿨더니 업로드 끝 뒤 재생 가능까지의 평균이 2,737.0초에서 204.3초로 줄었습니다(8절). 540p 는 원본 1초당 0.5 워커 초라 세 화질 합 3.5 의 약 14 % 만 먼저 쓰면 됩니다(3절 [4], 가정 비용으로 계산).
3. **정확성은 작업 기록의 조건부 쓰기에 둡니다(판단).** 점유 만료가 있으면 멈췄던 워커가 늦게 끝내 같은 작업의 완료 보고가 두 번 옵니다. 큐 서비스는 같은 메시지를 두 번 줄 수 있다고 적고(Y32 「doesn't guarantee that a message won't be delivered more than once」 · Y36), 그래서 받는 쪽을 멱등하게 만들라고 권합니다(Y34). 앞 편들의 결론(점유는 조건부 쓰기, 잠금은 효율용)과 같은 꼴입니다.

**메인 판단과 근거가 어긋나는 곳** 넷을 고치지 않고 적어 둡니다(9절에도 올림). (가) 「업로드 끝 뒤에 인코딩」은 YouTube 2011 · Facebook SVE 와 다릅니다. 둘은 업로드와 인코딩을 겹칩니다(Y11 「overlap uploads and video processing」 · Y22). 이 노트가 겹치지 않는 쪽을 고른 이유는 클라이언트가 키프레임 단위로 잘라 올려야 겹칠 수 있고(Y22 의 GOP 분할), 3행을 업로드 끝부터 재기 때문입니다. 6절 전환점 1 로 둡니다. (나) 「540p 먼저」를 엄격하게 지키면 붐비는 동안 높은 화질 작업이 계속 뒤로 갑니다(4-10 한계 12). Facebook 은 우선순위를 시청 예측으로 매깁니다(Y29 의 Benefit-Cost). (다) 점유 만료 300초 · 구간 60초 · 화질별 워커 비용은 모두 가정입니다. Netflix 의 구간은 「usually about 30 seconds to a couple of minutes in duration」이고(Y28), SVE 의 측정은 10초 구간이며(Y22), 큐 서비스의 기본 점유는 30초(SQS) · 10초(Pub/Sub)입니다(Y32 · Y35). (라) 「원본을 잃지 않음」(5행)은 객체 저장소의 복제에 기댑니다. DesignGurus 는 「the object store keeps several copies of every file」라 적지만(Y3, 교육용), 이 노트는 저장소의 지속성을 재지 않았습니다.

**이 구조로도 남는 것**이 있습니다. 목록은 4-10 하나로 적고 가이드의 모든 자리에서 같은 글자로 옮깁니다. 요약하면 업로드가 끝나야 인코딩을 시작하므로 업로드 시간이 그대로 기다림에 더해지고, 한 영상의 540p 인코딩은 구간 수만큼만 나눠 실행되므로 긴 영상은 늦게 보이며, 540p 를 먼저 주면 붐비는 동안 높은 화질이 늦어집니다.

## 2. 요구사항 절에 쓸 근거 — 「끊겨도 이어 올림」 · 「먼저 보임」 · 「잃지 않음」을 숫자로

| 요구 | 근거 문장 | 성격 · 세기 · 장면 |
| --- | --- | --- |
| 기능 요구(교육용) | 「Users can upload videos.」 · 「Users can watch (stream) videos.」(Y1) · 「Ability to upload videos fast」 · 「Ability to change video quality」(Y2) | 교육용 요구. Y1 의 범위 밖은 조회수 · 검색 · 댓글 |
| 비기능 요구(교육용) | 「The system should support uploading and streaming large videos (10s of GBs).」 · 「The system should support resumable uploads.」 · 「The system should be highly available (prioritizing availability over consistency).」(Y1) | 교육용. 수치는 크기(10s of GBs)뿐 |
| 잃지 않음 | 「Any video that is uploaded must never be lost.」(Y3) · 「Reliability: Uploaded content must not be lost or damaged.」(Y4) | 교육용 요구(must). 수치 없음 |
| 원본 한도 | 「The maximum file size you can upload is 256 GB or 12 hours, whichever is less.」 · 「By default, you can upload videos that are up to 15 minutes long.」(Y8) | 제품 한도(까지). 15분은 확인하지 않은 계정의 기본값이고 「Verified accounts can upload videos longer than 15 minutes.」 |
| 이어 올리기 | 「Resumable uploads are the recommended method for uploading large files, because you don't have to restart them from the beginning if there is a network failure while the upload is underway.」(Y13) · 「Cloud Storage ignores any bytes you send at an offset that Cloud Storage has already persisted.」(Y14) | 규격 · 설명. 한 번에 올리는 요청은 「must restart from the beginning if it fails part way through」(Y13) |
| 먼저 보임 | 「When you upload a video, it will initially be processed in low quality.」 · 「While this processing happens, your video may seem to be missing higher qualities for several hours.」(Y9) | 제품 설명. 「may seem」 · 「several hours」. **낮은 화질까지의 시간 수치는 출처에 없음** |
| 모든 화질까지 | 「A 4K video with a frame rate of 30fps that is 60 minutes long can take up to 4 hours to finish high-resolution processing.」(Y9) | **예(4K · 30fps · 60분 장면)의 값이고 까지(up to)**. 이 편의 1080p · 15분 영상에 옮기지 않음 |
| 처리 시간의 크기 | 「from Live's 100 ms to video upload's minutes to hours」(Y23) · 「within a few hours」(Y24, Netflix 2015 의 작품 하나) | Y23 은 Google 의 설명, Y24 는 2015 년 Netflix 의 측정 서술 |
| 업로드 시간의 측정 | 「For the 3-10 MB size class, the percentage of videos taking more than 10 seconds jumps to 50%.」(Y22) | 측정(Facebook 2017-06 의 6일). 작은 영상도 업로드가 오래 걸림 |
| 재생 시작 지연의 영향 | 「viewers start to abandon a video if it takes more than 2 s to start up, with each incremental delay of 1 s resulting in a 5.8% increase in the abandonment rate」(Y43) | 측정(2013 년 논문). 재생 쪽 요구의 근거로만 씀(4-9) |

요구 후보(가정, 가이드가 정할 값):

1. 업로드가 끊겨도 서버가 받았다고 답한 조각은 다시 보내지 않는다. 허용 0(Y14 · Y16).
2. 원본은 256 GB 까지, 길이는 12시간까지 받는다(Y8 의 제품 한도를 그대로 가져옴 · 가정).
3. 길이 15분까지의 영상은 업로드 끝 뒤 10분 안에 540p 로 재생 가능해진다. 가장 붐빌 때 포함(가정 — 시간 값의 출처는 없음. 15분은 Y8 의 기본 길이 한도).
4. 길이 15분까지의 영상은 업로드 끝 뒤 1시간 안에 세 화질 모두 재생 가능해진다(가정 — Y9 · Y10 은 「several hours」라고만 적음).
5. 업로드 끝을 알린 원본은 잃지 않는다. 허용 0(Y3 · Y4).
6. 인코딩 결과는 (영상, 구간, 화질)마다 한 번만 저장되고, 패키징은 그 화질의 구간이 모두 저장된 뒤에만 시작한다. 허용 0(판단 — Y32 · Y34 · Y36 은 같은 메시지를 두 번 줄 수 있다고 적음).
7. 워커가 멈추거나 잃으면 그 작업은 점유 만료 300초 뒤 다른 워커가 이어받는다(가정 · Y24 의 「rescheduled for another instance」).
8. 화질은 540p · 720p · 1080p 셋(평균 2,000 · 3,000 · 6,000 kbit/s)이고, 세그먼트는 6초, 키프레임은 2초마다 둔다(Y37 의 SHOULD 와 「one possible set」 표).
9. 업로드 끝이 오지 않은 세션은 시작 7일 뒤 지운다(Y18 의 예 7 days · Y13 의 일주일).

## 3. 규모 추정 절에 쓸 계산

```text
입력
  하루 업로드              1,000,000 편          Y1 의 가정(~1M). YouTube 는 over 20 million(Y5)
  평균 길이                600 초(10분)          가정. 모형 영상과 같게 둠
  원본 크기                400 MiB               가정 → 평균 ≈ 5.6 Mbit/s(계산)
  조각 크기                8 MiB = 8,388,608 B   가정. 256 KiB × 32. Y14 의 예가 8388608
  조각 하나 올리는 시간    2 초                  가정 → 회선 ≈ 33.6 Mbit/s(계산)
  구간 길이                60 초                 가정. Netflix 는 30 초 ~ 몇 분(Y28)
  화질별 워커 비용         540p 0.5 · 720p 1 · 1080p 2 워커 초 / 원본 1 초   가정
  화질별 평균 비트레이트   2,000 · 3,000 · 6,000 kbit/s   Y37 의 「one possible set」
  세그먼트                 6 초                  Y37 7.5(SHOULD)
  패키징                   화질마다 2 워커 초    가정
  점유 만료                300 초                가정(가장 긴 작업 120 초의 2.5 배)
  가장 붐빌 때 ÷ 평균      2 배                  가정

[1] 업로드          400 ÷ 8 = 조각 50 개 · 50 × 2 = 100 초(계산)
                    하루 조각 요청 5,000 만 개 ÷ 86,400 ≈ 평균 초당 579 개(계산)
                    하루 원본 400 MiB × 100 만 ≈ 419 TB ÷ 86,400 ≈ 평균 38.8 Gbit/s 들어옴(계산)
[2] 조각 수 한도    S3 는 조각 10,000 개까지(Y17) → 8 MiB 면 ≈ 83.9 GB 까지(계산) < 2행의 256 GB
                    → 조각 크기 = max(8 MiB, 원본 크기 ÷ 10,000 을 256 KiB 배수로 올린 값)
                    256 GB 면 25,600,000 B → 98 × 262,144 = 25,690,112 B ≈ 24.5 MiB(계산)
[3] 작업 수         구간 600 ÷ 60 = 10 개 · 인코딩 10 × 3 = 30 개 · 패키징 3 개 → 영상마다 33 개(계산)
                    하루 3,300 만 개 ÷ 86,400 ≈ 평균 초당 382 개 저장(계산)
[4] 워커 시간       영상마다 600 × 3.5 + 3 × 2 = 2,106 워커 초(계산)
                    하루 2,106 × 100 만 ÷ 86,400 ≈ 평균 24,375 대가 쉬지 않고 일함(계산)
                    540p 만: 600 × 0.5 + 2 = 302 워커 초 → ≈ 3,495 대(계산) — 전체의 ≈ 14 %
[5] 가장 붐빌 때    2 배면 전체 ≈ 48,750 대 · 540p 만 ≈ 6,991 대(계산)
                    워커를 평균 몫(≈ 24,375 대)만 두면 붐비는 동안 540p 는 따라가고
                    720p · 1080p 는 초당 ≈ 24,375 워커 초씩 쌓임(계산)
[6] 3행의 아래쪽    15 분 영상: 구간 15 개 × 540p 30 초. 놀고 있는 워커가 15 대면 30 + 2 = 32 초(계산)
                    그 작업의 워커를 잃으면 300 + 30 + 2 = 332 초(계산) < 600 초
[7] 출력            (2,000 + 3,000 + 6,000) kbit/s × 600 초 = 825 MB/편 → 하루 ≈ 825 TB(계산)
                    세그먼트 600 ÷ 6 × 3 = 300 개/편 → 하루 3 억 개 ≈ 평균 초당 3,472 개 쓰기(계산)
[8] 해마다 쌓임     (419 + 825) TB × 365 ≈ 454 PB(계산, 저장소의 복제 전)
[9] 큰 원본         256 GB × 8 ÷ 33.6 Mbit/s ≈ 61,000 초 ≈ 17 시간(계산)
                    < GCS 세션 일주일(Y13) · 9행의 7 일. S3 는 만료 없음(Y16)
[10] 점유 만료      가장 긴 작업 1080p 60 × 2 = 120 초 < 300 초(계산)
                    SQS 기본 30 초(Y32 · Y33) · Pub/Sub 기본 10 초(Y35)를 그대로 쓰면
                    120 초짜리 작업이 끝나기 전에 다른 워커에 다시 감
[11] 모형의 부하    영상 8 편 × 2,106 = 16,848 워커 초 ÷ 워커 6 대 ≈ 2,808 초(계산)
                    들어오는 일 0.1 편/초 × 2,106 ≈ 초당 211 워커 초 → 워커 6 대는 필요한 수의 ≈ 2.8 %(계산)
                    540p 만: 8 × 302 = 2,416 ÷ 6 ≈ 403 초(계산)
```

- [1] 의 「하루 100만 편」은 Y1 의 가정이고 「~1M」의 ~ 를 지우지 않습니다. 같은 Y1 은 요구 절에서 「(~1M videos uploaded per day, 100M videos watched per day)」, 데이터 절에서 「For the video metadata, we are assuming an upload rate of ~1M videos/day.」라고 적습니다. YouTube 의 「On average, there are over 20 million videos uploaded daily to YouTube.」(Y5, 조회일의 현재 판)는 over 가 붙은 평균이고, 가이드는 「20배 넘게 큰 서비스도 있다」는 비교로만 씁니다.
- 평균 길이 10분은 가정입니다. DesignGurus 는 두 가정(분당 500시간 · 초당 230편)을 나눠 「Divide the first by the second, and the average video is about two minutes long.」라 적습니다(Y3, 교육용 계산). Tubefilter 의 분당 500시간(Y6, 2019, 2차)과 YouTube 의 하루 2,000만 편 넘음(Y5)은 시점이 달라 나누지 않습니다.
- [2] 의 규칙은 원본 크기에서 바로 계산하므로 「256 GB」가 10⁹ 바이트인지 2³⁰ 바이트인지에 따라 바뀌지 않습니다. Cloudflare 는 조각이 「divisible by 256 KiB (256x1024 bytes)」여야 하고 「Maximum chunk size is 209,715,200 bytes.」라 적어(Y19) 24.5 MiB 는 그 안에 있습니다. S3 의 조각 크기 한도는 「Part size 5 MiB to 5 GiB.」입니다(Y17).
- [4] 의 「대」는 원본 1초를 위 비용대로 처리하는 단위입니다. 실제 기계 수는 코어 수 · 가속기에 따라 다르고 확인 안 함입니다. Google 은 전용 가속기로 「demonstrating 20-33x improved efficiency over our prior well-tuned non-accelerated baseline」라 적습니다(Y23, 비용당 성능).
- [5] 의 2배는 가정입니다. 붐빔이 1시간 이어지면 쌓이는 일은 ≈ 24,375 × 3,600 ≈ 8,775만 워커 초이고(계산), 이것을 1시간 안에 비우려면 그만큼 남는 워커가 필요합니다. 4행을 어기는 길입니다(4-10 한계 12).
- [7] 의 825 MB 는 평균 비트레이트로 셈한 값입니다. Apple 은 VOD 의 최고 비트레이트를 「no more than 200% of the average bit rate」로 둡니다(Y37). 오디오는 셈하지 않았습니다.
- [11] 은 모형의 워커 6대가 「가장 붐빌 때 워커가 크게 모자란 농장」을 작게 그린 것이라는 뜻입니다. 모형 출력의 마지막 완료 시각(2,968 · 2,982초)은 [11] 의 2,808초에 업로드 시간을 더한 값과 같은 자릿수입니다.

## 4. 개념도와 기술 설명 절에 쓸 근거

### 4-1. 조각 업로드와 세션 — 받은 번호만 기억하고 빠진 것만 다시

- **직접 올리기.** Y1 은 「The TL;DR is that it's most efficient to upload data directly to a blob store like S3 via a presigned URL with multi-part upload.」라 적고, 「Multi-gigabyte video files bypass application servers entirely using presigned URLs for direct S3 uploads」라고 적습니다. 업로드 서버는 원본 바이트를 받지 않고 세션과 서명된 주소만 냅니다.
- **조각 번호 방식(S3).** 「You can upload these object parts independently, and in any order.」 · 「If transmission of any part fails, you can retransmit that part without affecting other parts.」 · 「After all parts of your object are uploaded, Amazon S3 assembles them to create the object.」(Y16). 같은 번호로 다시 올리면 덮어씁니다: 「Be aware that if you upload a new part using the same part number as a previously uploaded part, the previously uploaded part gets overwritten.」 그래서 같은 조각을 두 번 보내도 결과는 하나입니다(판단 — 조각 번호가 멱등 키). 조각마다 받은 ETag 를 적어 두고 완료 요청에 함께 보내야 합니다(「For each part upload, you must record the part number and the ETag value.」). 권고는 「It's a best practice to use multipart upload for objects that are 100 MB or larger instead of uploading them in a single operation.」입니다.
- **바이트 위치 방식(tus · GCS · YouTube).** tus 는 「The Upload-Offset header's value MUST be equal to the current offset of the resource.」이고 「If the offsets do not match, the Server MUST respond with the 409 Conflict status without modifying the upload resource.」입니다(Y15, 1.0.0 · 2016-03-25). 병렬 업로드는 Concatenation 확장(MAY)으로만 합니다. GCS 는 끊긴 뒤 상태를 물으면 308 응답의 Range 헤더가 「which specifies which bytes Cloud Storage has persisted so far」를 알려 주고, 이미 받은 위치의 바이트는 버립니다(Y14). YouTube API 도 308 과 Range 로 같은 일을 합니다(「the Range header specifies how many bytes of the file have already been successfully uploaded」, Y12).
- **조각 크기의 규칙 — 출처마다 대상이 다릅니다.** GCS JSON · XML API 의 조각은 「The chunk size should be a multiple of 256 KiB (256 x 1024 bytes), unless it's the last chunk that completes the upload.」(should, Y14)이고, 클라이언트 라이브러리의 버퍼는 「The buffer size must be a multiple of 256 KiB (256 x 1024 bytes).」(must, Y13)입니다. YouTube API 는 「The chunk size must be a multiple of 256 KB.」이지만 조각으로 나눠 보내는 방식 자체를 「This approach is rarely necessary and is actually discouraged because it requires additional requests, which have performance implications.」라 적습니다(Y12). Cloudflare 는 「Resumable uploads require a minimum chunk size of 5,242,880 bytes unless the entire file is less than this amount.」입니다(Y19). 교육용 Y1 은 「A chunk would be small, ~5-10MB in size.」라 적습니다. 8 MiB 는 이 모두를 만족합니다(계산).
- **세션의 수명.** GCS 는 「A resumable upload must be completed within a week of being initiated, but can be cancelled at any time.」(Y13), YouTube API 는 「Remember that each resumable session URI has a finite lifetime and eventually expires.」(Y12, 길이는 적지 않음)입니다. S3 는 반대로 「After you initiate a multipart upload, there is no expiry; you must explicitly complete or stop the multipart upload.」이고 받은 조각의 저장 비용이 계속 나가므로 「we recommend that you configure a lifecycle rule to delete incomplete multipart uploads after a specified number of days」라 권합니다(Y16). 그 설정 예가 「(for this example, 7 days)」입니다(Y18, 9행).
- **교육용 설명의 흐름.** DesignGurus 는 「The client splits the file into fixed-size chunks and uploads them one at a time, each labeled with its offset in the file.」이고 다시 이어지면 「the client asks the server for the offset the upload reached」라고 적습니다(Y3). Y1 은 조각마다 상태(NotUploaded · Uploaded)를 메타데이터에 두고, 「The above, in practice, is handled by AWS multipart upload.」라 적습니다.
- **이 노트의 판단.** 업로드 서버는 상태를 두지 않고, 세션 기록(세션 ID → 원본 크기 · 조각 크기 · 받은 조각 번호와 ETag · 시작 시각)을 따로 된 저장소에 둡니다. 클라이언트는 세션 ID 를 디스크에 적어 두어 앱을 다시 켜도 이어 올립니다(4-10 한계 1). 세션 기록을 잃어도 S3 는 받은 조각을 완료 · 중단 전까지 들고 있으므로 조각 목록 요청으로 다시 만들 수 있습니다(4-10 한계 3, 판단 — S3 의 조각 목록은 요청 한 번에 「1000」 개씩).

### 4-2. 업로드 끝과 원본 — 객체 하나가 되고, 그다음에 작업을 만든다

- **완료 요청 전에는 원본이 없습니다.** GCS 는 「Only a completed resumable upload appears in your bucket」이고(Y13), S3 는 완료 요청에 조각 번호와 ETag 목록을 담아야 합니다(Y16). 완료된 객체의 ETag 는 「This ETag is not necessarily an MD5 hash of the object data.」입니다(Y16). 원본 전체가 맞는지는 GCS 처럼 따로 검사값을 보내 확인합니다(「We recommend that you request an integrity check of the final uploaded object to be sure that it matches the source file.」, Y13).
- **원본은 큐에 넣지 않습니다.** DesignGurus: 「The raw upload is written to object storage first.」 · 「A task that points to that stored file is then added to a processing queue.」 · 「The video itself never enters the queue.」(Y3). 업로드 API 는 202 를 답하고 「Encoding runs later in the background.」입니다.
- **잃지 않음.** DesignGurus 는 요구 1(잃지 않음) 때문에 「so every metadata shard keeps secondaries, and the object store keeps several copies of every file」라 적습니다(Y3, 교육용). 저장소의 실제 지속성 수치는 이 노트가 확인 안 함입니다.
- **이 노트의 판단.** 업로드 서버는 (1) 완료 요청을 객체 저장소에 보내고 (2) 세션 기록에 「업로드 끝」을 적은 뒤 (3) 스케줄러에 작업 그래프를 만들라고 알립니다. (2) 와 (3) 사이에서 업로드 서버를 잃으면 작업 그래프가 생기지 않으므로, 스케줄러는 「업로드 끝인데 작업 그래프가 없는 영상」을 정해진 주기로 훑어 찾습니다(4-10 한계 4). 작업 그래프를 만드는 일은 영상 ID 로 멱등하게 둡니다(같은 영상의 그래프를 두 번 만들지 않음).

### 4-3. 작업 그래프 — 구간 × 화질, 그리고 화질마다 패키징

- **왜 그래프인가.** Y1: 「the work to be done here can be considered a directed, acyclic graph, or a "DAG."」 · 「For this DAG of work, the most expensive computation to be performed is the video segment transcoding.」 ByteByteGo 는 SVE 를 소개하며 「Facebook's streaming video engine uses a directed acyclic graph (DAG) programming model」라 적습니다(Y2).
- **SVE 의 꼴(Facebook 2017).** 「The DAG in Figure 7 follows the typical pattern of our DAGs: split into tracks, segment, split into encodings, collect segments, join segments, and then join tracks.」(Y22). 구간은 키프레임 단위로 잘라 「Segments split based on GOP alignment are, in essence, smaller stand alone videos.」입니다. 규모는 「The applications ingest over tens of millions of uploads per day and generate billions of tasks within SVE.」입니다(over 가 붙은 서술).
- **Netflix 의 꼴.** 2015: 「Long processing jobs are divided into smaller tasks and parallelized to reduce end-to-end delay and local storage requirements.」 · 「When all the chunks corresponding to a stream have successfully completed, they are stitched together by a video assembler.」(Y24). 이어 붙인 뒤에는 「chunks assembled in the wrong order, or frames dropped or duplicated at chunk boundaries」를 잡으려고 원본과 지문을 맞춥니다. 2024 의 VES 는 「Chunked encoding is a must to meet the latency requirements of our business needs」라 적고, 노드를 「Splitter Node: This node divides the video into chunks based on the chunking directives in the recipe.」 · 「Assembler Node: This node stitches the encoded chunks together.」로 둡니다(Y27). 2014 년부터의 Reloaded 는 품질 계산이 인코더 안에 있어 「With this implementation, it was extremely difficult to recalculate video quality without re-encoding.」였습니다(Y26).
- **구간 길이.** Netflix 강연: 「Each of the chunk is a portion of the video, usually about 30 seconds to a couple of minutes in duration.」(Y28, usually · 원문의 문법 그대로). SVE 의 처리 시간 측정은 10초 구간입니다(Y22). Mux 의 옛 구상은 「What if we break every incoming video into smaller chunks (say, 10 seconds), and process them in parallel?」입니다(Y31, say 로 적은 예). 이 노트의 60초는 가정이고, 짧게 하면 병렬이 늘고 작업 수와 이어 붙이는 일이 늘어납니다(판단).
- **한 번 읽어 여러 화질(VCU).** Google 은 화질마다 작업을 따로 두는 SOT 와, 「The input chunk is read and decoded once, and then downscaled and encoded to all output variants in parallel.」인 MOT 를 나눠 적습니다(Y23). 이 노트는 화질마다 작업을 나누는 SOT 를 고릅니다. 화질마다 우선순위를 달리 주려면 작업이 나뉘어 있어야 하기 때문입니다(판단).
- **패키징의 앞 조건.** 한 화질의 패키징은 그 화질의 모든 구간이 저장된 뒤에만 시작합니다(6행). 모형 코드는 화질마다 「남은 구간 수」를 두고 저장할 때 하나씩 줄여 0 이 되면 패키징 작업을 만듭니다(8절).

### 4-4. 배치와 우선순위 — 540p 먼저

- **제품의 서술.** YouTube: 「When you upload a video, it will initially be processed in low quality.」 · 「When the upload flow is complete, your video will be available to stream in low quality first, on a wide variety of devices.」(Y9). 모든 화질이 나온 뒤 공개하고 싶으면 「If you'd like new uploads to be available in all qualities, try uploading your video as unlisted first.」라고 권합니다(Y10).
- **Facebook.** 옛 방식은 업로드 뒤 「the original video is quickly re-encoded into multiple resolutions (e.g., 360p, 480p, 720p, 1080p)」였고, 지금도 「The new model still uses a set of quick initial H264 ABR encodings to ensure that all uploaded videos are encoded at good quality as soon as possible.」입니다(Y29). 인코딩 농장은 「puts them into a priority queue where higher-priority encoding tasks are processed first」이고, 고급 코덱 인코딩은 시청이 많을 영상부터 합니다(「lets us prioritize advanced encoding for highly watched videos」).
- **Instagram.** 기본 화질을 따로 인코딩하지 않고 다른 결과를 다시 포장해 「Our new encoding scheme reduced the cost of generating our basic ABR encodings by 94 percent.」였고, 남은 계산으로 「we were able to increase the overall watch time coverage of advanced encodings by 33 percent」라 적습니다(Y30).
- **인기의 쏠림.** Google: 「video popularity follows a stretched power law distribution」이고, 오래된 영상이 늦게 인기를 얻으면 「may need to be reprocessed with a higher popularity treatment well after upload」입니다(Y23). 이 편의 고정 사다리는 이 쏠림을 쓰지 않습니다(6절 전환점 2).
- **이 노트의 판단과 모형.** 스케줄러는 (화질, 영상이 들어온 차례, 패키징 먼저, 구간 번호) 순으로 작업을 고릅니다. 집필 전 확인의 부하 시나리오에서 들어온 차례로 주면 업로드 끝 뒤 재생 가능까지 평균 2,737.0초 · 최대 2,762초였고, 540p 먼저 주면 평균 204.3초 · 최대 352초였습니다. 마지막 완료 시각은 2,982 · 2,968초로 거의 같습니다(8절). 일의 총량은 같고 차례만 바뀐 것입니다.

### 4-5. 점유와 점유 만료 — 멈춘 워커의 작업을 다시 주기

- **큐 서비스의 규칙.** SQS: 「If you don't delete it before the timeout expires, the message becomes visible again in the queue and can be retrieved by another consumer.」 · 「The default visibility timeout for a queue is 30 seconds」 · 「the visibility timeout has a maximum limit of 12 hours from when the message is first received」(Y32). 설정 화면은 「The range is 0 seconds to 12 hours. The default value is 30 seconds.」입니다(Y33). Pub/Sub 은 예제 주석에 「Modify the ack deadline of each received message from the default 10 seconds to 30.」 · 「Must be between 10 and 600.」이 있고, 「Acknowledgment deadlines are not guaranteed to be respected unless you enable exactly-once delivery.」라 적습니다(Y35).
- **회사의 서술.** Netflix 2015: 「If a task does not complete because an instance is abruptly terminated, only a small amount of work is lost and the task is rescheduled for another instance.」 · 구간마다 결과를 바로 검사해 「(or in the case of transient errors, resubmit the task)」(Y24). 2015 년 신뢰도는 「we have an encode reliability of 99.99% or better」입니다(측정 서술, or better). SVE 는 한 워커에서 「In recoverable or unsure cases the worker retries the tasks up to 2 more times locally.」, 그다음 「The scheduler will then reschedule the task on another worker, up to 6 more times.」이라 「Thus, a single task can be executed as many as 21 times.」입니다(Y22). 다시 시도의 효과는 하루 측정으로 「increases from 99.788% to 99.795% after 2 retries; and on different workers increases to 99.901% after 1 retry and 99.995% ultimately after 6 retries」입니다.
- **교육용.** ByteByteGo 는 전처리기가 구간을 임시 저장소에 두어 「If video encoding fails, the system could use persisted data for retry operations.」라 적습니다(Y2).
- **이 노트의 판단.** 점유 만료는 가장 긴 작업(1080p 구간 120초)보다 길게 300초로 둡니다(3절 [10]). 큐의 기본값(30초 · 10초)을 그대로 쓰면 1080p 작업마다 끝나기 전에 다른 워커에 다시 가서 같은 일을 여러 번 합니다(5절 변형 5). 길게 두면 멈춘 워커의 작업이 그만큼 늦게 다시 주어집니다(4-10 한계 8). 작업이 길면 워커가 중간에 점유를 늘리는 방법도 있습니다(Y32 의 ChangeMessageVisibility · Y35 의 modify ack deadline). 모형은 늘리기를 다루지 않습니다.

### 4-6. 멱등 저장 — 완료 보고가 두 번 와도 저장은 한 번

- **같은 메시지가 두 번 옵니다.** SQS 표준 큐는 「Amazon SQS doesn't guarantee that a message won't be delivered more than once within the visibility timeout period」(Y32)이고, 사본을 둔 서버 하나가 잠깐 답하지 않으면 지운 메시지를 다시 받을 수 있습니다(Y34). 그래서 「Design your applications to be idempotent (they should not be affected adversely when processing the same message more than once).」입니다(Y34). Pub/Sub 은 「By default, Pub/Sub offers at-least-once delivery with no ordering guarantees on all subscription types.」이고 「Pub/Sub might redeliver a message even after an acknowledgment request for the message returns successfully.」입니다(Y36).
- **이 노트의 판단.** 작업 기록에 (영상, 구간 또는 패키징, 화질)을 키로 조건부 쓰기를 합니다. 처음 쓴 완료 보고만 「저장」이고 그때만 남은 구간 수를 줄입니다. 두 번째 완료 보고는 쓰기가 거절되므로 아무것도 바꾸지 않습니다. 인코딩 결과 파일은 같은 이름(영상 · 구간 · 화질)으로 쓰므로 두 번 써도 하나가 남습니다(판단 — 같은 입력과 설정이면 같은 결과라는 가정. 인코더가 결정적인지는 확인 안 함). 집필 전 확인의 장애 시나리오에서 완료 보고 34번 · 저장 33번(작업 33개)이 이것을 보입니다(8절).

### 4-7. 패키징과 세그먼트 — 6초 세그먼트, 2초 키프레임, CMAF 한 벌

- **Apple 의 저작 규격.** 「7.5. Target durations SHOULD be 6 seconds.」 · 「1.13. Key frames (IDRs) SHOULD be present every two seconds.」 · 「7.4. Video segments MUST start with an IDR frame.」(Y37). 6초 세그먼트는 2초 키프레임 셋이고, 60초 구간은 세그먼트 10개입니다(계산). 구간 경계가 세그먼트 경계와 맞아야 이어 붙인 결과를 다시 자르지 않습니다(판단).
- **HLS 명세.** 「The EXT-X-TARGETDURATION tag specifies the maximum Media Segment duration.」이고 세그먼트가 그보다 길면 「longer segments can trigger playback stalls or other errors」입니다(Y38, RFC 8216 · 2017-08). DASH 쪽 지침은 세그먼트 경계가 명목 길이에서 벗어날 수 있는 폭을 「The maximum deviation of either edge is 50% of the nominal media segment duration」로 둡니다(Y40).
- **재생 목록 파일.** Y1: 「A primary manifest file lists all the available versions of a video (the different formats).」 · 「A video version is typically split into small segments, each a few seconds long.」
- **CMAF 한 벌.** Akamai 는 HLS 가 TS 를, DASH 가 ISOBMFF 를 주로 써서 「content distributors must encode and store the same audio and video data twice」였고 「CMAF solves this problem and promotes the use of the same media segments in both HLS and DASH.」라 적습니다(Y41, 라이브 인코더 문서). Apple 은 CMAF 가 「allows a wide range of implementations including HLS and MPEG's Dynamic Adaptive Streaming over HTTP (MPEG DASH)」이라 적고, 「The HLS specification defined support for fragmented MPEG-4 Segments (ISOBMFF) in September 2016.」 · 「Clients based on earlier revisions will likely not be able to handle CMAF content.」라 적습니다(Y39). 아주 오래된 기기를 받아야 하면 TS 한 벌을 더 둡니다(6절).

### 4-8. 화질 사다리 — 고정 셋, 바꿀 조건은 따로

- **Apple 의 표.** 「1.25. There are many possible choices of bit rates for variants.」 · 「The following tables provide one possible set of bit rate variants.」이고, 16:9 H.264 표에 960 x 540 2000 · 1280 x 720 3000 · 1920 x 1080 6000 (kbit/s 평균)이 있습니다(Y37). 기본 화질은 「1.32a. For Wi-Fi delivery, the default video variant SHOULD be the 2000 kbit/s (average bit rate) variant.」, 이동통신이면 730 kbit/s 입니다. **이 편의 셋은 「one possible set」에서 고른 것이지 Apple 이 정한 셋이 아닙니다.**
- **Netflix 2015 의 고정 사다리와 Per-Title.** 「This "one-size-fits-all" fixed bitrate ladder achieves, for most content, good quality encodes given the bitrate constraint.」 그러나 잡음이 많은 장면에서는 가장 높은 5,800 kbps 도 모자라고, 만화처럼 단순한 영상에는 넘칩니다. 그래서 「each title should receive a unique bitrate ladder, tailored to its specific complexity characteristics」라 적습니다(Y25). Per-Title 은 화질마다 여러 번 시험 인코딩을 하고 곡선을 그려 고르므로 인코딩 일이 늘어납니다(판단).
- **이 노트의 판단.** 집필 전 확인 코드의 화질 이름 480p 를 540p 로 바꾸고 워커 비용(0.5 · 1 · 2)은 그대로 둡니다. 2,000 kbit/s 가 Wi-Fi 기본 화질이므로 「가장 낮은 화질이 먼저 보인다」가 이동통신의 730 kbit/s 기본값보다 높다는 점은 9절에 남깁니다.

### 4-9. 재생과 전달 — 모형 밖, 구조의 가정

- **플레이어가 화질을 고릅니다(ABR, 적응형 비트레이트).** Facebook 은 ABR 이 「improves the viewing experience and reduces buffering by choosing the best quality based on a viewer's network bandwidth」라 적습니다(Y29). Netflix 와 Stanford 의 실험은 버퍼 길이로 고르는 방식이 「reduce the rebuffer rate by 10-20% compared to Netflix's then-default ABR algorithm」였고, 붐비는 시간에도 「BBA-2 maintains a 10-20% improvement in rebuffer rate compared to the Control algorithm during peak hours.」입니다(Y42, 2014 · 2013 년 5 ~ 9월 실험).
- **끊김과 시작 지연의 값.** 「viewers start to abandon a video if it takes more than 2 s to start up, with each incremental delay of 1 s resulting in a 5.8% increase in the abandonment rate」(Y43). 같은 논문의 끊김 값은 초록이 「plays 5% less of the video in comparison to a similar viewer who experienced no rebuffering」, 본문이 「played 5.02% less of the video in comparison to a similar viewer who experienced no rebuffering」로 둘이고, 조건도 초록은 「equal to 1%」, 본문은 「equals or exceeds 1%」입니다. 가이드는 본문 쪽을 씁니다.
- **CDN.** Netflix 2016: 「Netflix Open Connect delivers 100% of our video traffic, currently over 125 million hours of viewing per day.」 · 「Globally, close to 90% of our traffic is delivered via direct connections between Open Connect and the residential Internet Service Providers (ISPs) our members use to access the internet.」(Y47). 2018 의 APNIC 기고는 같은 문장을 「Close to 95% of our traffic globally is delivered via direct connections between Open Connect and the residential ISPs our members use to access the Internet.」로 적습니다(Y44, 2차). **시점마다 값이 다르므로 연도를 붙여 씁니다.** Netflix 는 내려받을 것을 미리 채웁니다: 「We have the somewhat unique benefit of being able to deploy the majority of our content and software updates proactively during off-peak fill windows.」 · 「Because we can predict with high accuracy what our members will watch and what time of day they will watch it」(Y45). Google 의 캐시는 반대로 요청에 따라 채웁니다: 「New GGC nodes initially require as much cache-fill traffic as there is user demand.」 · 「GGC servers cache content dynamically, according to local user demand」(Y50). 그 결과 「Reduced external traffic: Typically between 70-90% of cacheable traffic can be served from GGC.」이고 「Cache hit rates will vary, based on the unique consumption patterns of end users on each operator's network.」입니다(Y48). CloudFront 의 Origin Shield 는 원본 저장소 앞에 「it provides an additional layer of caching in front of your origin」입니다(Y51).
- **이 노트의 판단.** 업로드 · 인코딩 쪽 서비스는 YouTube 처럼 영상이 많고 대부분이 적게 보이므로(Y23 의 쏠림) 요청에 따라 채우는 캐시가 맞고, Netflix 의 미리 채우기는 볼 것을 예측할 수 있는 카탈로그에 맞습니다(판단). 재생 쪽은 이 편의 요구 행에 넣지 않고 4-10 한계 15 로 적습니다.

### 4-10. 남는 한계 — 구조의 가정으로 적을 것

가이드는 아래 목록을 한 자리에서 정하고 기술 상세 · 결정 · 요구 충족 표 · 스스로 점검하기에서 같은 글자로 씁니다(판단). **규칙: 한계가 어기는 요구 행을 적었으면, 그 행의 요구 충족 표 칸에도 그 한계를 같은 글자로 적습니다.**

1. 클라이언트가 업로드 세션 ID 를 잃으면(디스크에 적지 않았거나 앱 데이터를 지움) 새 세션으로 처음부터 올립니다. 어기는 요구 행: 1행.
2. 업로드 서버가 모두 멈추면 새 업로드와 이어 올리기가 멈춥니다. 업로드 끝 전이라 3 · 4행의 시계는 시작하지 않습니다. 어기는 요구 행: 없음(업로드가 늦어짐 — 요구 밖).
3. 업로드 세션 기록이 멈추면 조각을 받았다고 적지 못해 이어 올리기와 업로드 끝이 멈춥니다. 잃으면 객체 저장소의 조각 목록으로 다시 만들 때까지 같고, 다시 만들면 1행은 지킵니다. 어기는 요구 행: 없음(업로드 끝 전).
4. 업로드 끝을 적은 뒤 작업 그래프를 만들기 전에 그 업로드 서버를 잃으면, 스케줄러가 훑어 찾을 때까지 인코딩이 시작되지 않습니다. 어기는 요구 행: 3행(훑는 주기가 3행의 여유보다 길 때).
5. 객체 저장소가 멈추면 업로드도, 인코딩 입력 읽기와 결과 쓰기도 멈춥니다. 어기는 요구 행: 3 · 4행.
6. 객체 저장소가 원본을 잃으면 다시 만들 길이 없습니다. 인코딩 결과를 잃으면 다시 인코딩할 때까지 그 화질이 보이지 않습니다. 어기는 요구 행: 5행(원본) · 3 · 4행(결과)(판단 — 저장소의 복제 설정에 따름).
7. 스케줄러가 멈추면 새 작업을 주지 못하고 점유 만료도 세지 못합니다. 잃으면 메모리의 준비 큐와 점유 시계가 사라지고, 작업 기록과 업로드 끝 기록에서 작업 그래프를 다시 만들 때까지 같습니다. 어기는 요구 행: 3 · 4 · 7행.
8. 워커 한 대가 멈추거나 잃으면 그 작업은 점유 만료 300초까지 늦어집니다. 한가할 때의 540p 작업이면 332초라 3행 안이지만(3절 [6]), 붐빌 때는 뒤 작업도 늦어집니다. 어기는 요구 행: 3 · 4행(붐빌 때).
9. 작업 기록이 멈추면 완료를 저장하지 못해 다음 작업(패키징)으로 가지 못합니다. 어기는 요구 행: 3 · 4행.
10. 작업 기록이 저장한 완료를 잃으면 같은 작업이 다시 실행되고 그 화질의 남은 구간 수가 두 번 줄어, 구간을 다 모으기 전에 패키징이 시작될 수 있습니다. 어기는 요구 행: 6행(판단 — 저장소의 지속성 설정에 따름).
11. 한 영상의 540p 인코딩은 구간 수만큼만 나눠 실행되므로 길이에 비례해 늦어집니다. 15분 영상은 구간 15개라 워커 15대면 32초지만(3절 [6]), 12시간 영상은 구간 720개입니다. 어기는 요구 행: 없음(3행은 15분까지로 정함).
12. 540p 를 먼저 주면 붐비는 동안 720p · 1080p 작업이 계속 뒤로 갑니다. 붐빔이 길면 1시간을 넘깁니다(3절 [5]). 어기는 요구 행: 4행.
13. 가장 붐빌 때 워커가 540p 몫(3절 [5] 의 ≈ 6,991 대)보다 모자라면 540p 도 늦어집니다. 어기는 요구 행: 3행.
14. 업로드가 끝나야 인코딩을 시작하므로 업로드 시간이 그대로 기다림에 더해집니다(400 MiB 면 100초). 어기는 요구 행: 없음(3행은 업로드 끝부터 잼).
15. 재생과 전달(CDN · 플레이어의 화질 고르기)은 이 모형 밖입니다. CDN 이 멈추면 저장된 결과가 있어도 볼 수 없습니다. 어기는 요구 행: 없음(요구 밖, 구조의 가정).

행에서 한계로 거꾸로 찾는 표(가이드의 요구 충족 표 칸에 옮길 것): 1행 ← 한계 1 / 3행 ← 4 · 5 · 6 · 7 · 8 · 9 · 13 / 4행 ← 5 · 6 · 7 · 8 · 9 · 12 / 5행 ← 6 / 6행 ← 10 / 7행 ← 7. 2 · 8 · 9행에 걸린 한계는 없습니다.

### 4-11. 부품 × 멈춤 · 잃음 표

가이드는 이 표를 부품 문장 · 요구 충족 표 · 결정의 포기하는 것 · 스스로 점검하기에 같은 글자로 옮깁니다(판단). 칸의 행 번호는 2절 요구 후보 번호이고, 괄호 안 번호는 4-10 한계 번호입니다.

| 부품 | 모두 멈춘 동안 어기는 요구 행 | 잃으면 어기는 요구 행 | 왜 그 행인가 |
| --- | --- | --- | --- |
| 클라이언트(한 대) | 없음 | 1행(한계 1) | 업로드 끝 전이라 3 · 4행의 시계가 시작하지 않음. 세션 ID 를 잃으면 처음부터 |
| 업로드 서버 | 없음(한계 2) | 3행(한계 4) | 상태가 없어 다른 서버가 받음. 업로드 끝과 작업 그래프 사이에서 잃으면 훑기를 기다림 |
| 업로드 세션 기록 | 없음(한계 3) | 없음(한계 3) | 업로드 끝 전의 부품. 잃어도 조각 목록으로 다시 만듦 |
| 객체 저장소 | 3 · 4행(한계 5) | 5행 · 3 · 4행(한계 6) | 원본과 결과가 모두 여기 있음 |
| 스케줄러 | 3 · 4 · 7행(한계 7) | 3 · 4 · 7행(한계 7) | 작업을 주는 곳이자 점유 시계. 잃으면 기록에서 다시 만듦 |
| 인코딩 워커(한 대) | 3 · 4행(한계 8) | 3 · 4행(한계 8) | 점유 만료 300초 뒤 다른 워커가 이어받음. 붐빌 때만 행을 어김 |
| 작업 기록 | 3 · 4행(한계 9) | 6행(한계 10) | 멈추면 저장을 못 해 다음 작업으로 못 감. 잃으면 두 번 저장 |
| CDN · 플레이어 | 없음(한계 15) | 없음(한계 15) | 모형 밖 |

## 5. 시나리오 절에 쓸 반례와 장애

1. **기본 — 10분 · 400 MiB 영상 하나, 워커 6대, 540p 먼저.** 업로드 끝 100초, 540p 재생 가능 162초, 세 화질 모두 492초입니다(집필 전 확인 출력의 480p 를 540p 로 읽음). 540p 는 구간 10개 × 30초를 워커 6대가 두 번에 나눠 60초, 패키징 2초를 더해 162초입니다(3 · 4행).
2. **부하 — 영상 8편이 10초 간격, 워커 6대.** 들어온 차례로 주면 업로드 끝 뒤 재생 가능까지 평균 2,737.0초 · 최대 2,762초라 3행(600초)을 어기고, 540p 먼저 주면 평균 204.3초 · 최대 352초라 지킵니다. 마지막 완료는 2,982 · 2,968초입니다(3행, 3절 [11]). 영상마다의 「업로드 끝 → 세 화질 모두」 최대는 출력에 없어 4행은 실행 확인 안 함입니다(8절에서 출력에 더함).
3. **장애 — 21번째 조각에서 끊김 · 워커 2번이 t=150초에 잡은 작업에서 600초 멈춤.** 처음부터 다시 올리면 조각 71개를 보내고 업로드 끝 152초, 빠진 조각만 다시 올리면 51개 · 112초입니다(1행). 멈춘 워커의 작업은 점유 만료 300초 뒤 다른 워커가 이어받아 세 화질 모두 524초이고, 늦게 끝난 원래 워커까지 완료 보고 34번 · 저장 33번입니다(6 · 7행).
4. **변형 — 멱등 저장 끔.** 3번에서 늦게 온 완료 보고도 저장해 저장 34번이 되고, 같은 화질의 남은 구간 수가 한 번 더 줄어듭니다. 늦게 온 보고가 다른 구간보다 먼저 오면 구간을 다 모으기 전에 패키징이 시작될 수 있습니다(6행 어김 · 판단 · 실행 확인 안 함).
5. **변형 — 점유 만료를 작업보다 짧게(60초).** 1080p 작업(120초)은 끝나기 전에 늘 다른 워커에 다시 가서 같은 일을 두 번 넘게 합니다. 일의 총량이 늘어 3 · 4행이 늦어집니다(판단 · 실행 확인 안 함 · 3절 [10]).
6. **변형 — 업로드 끝 뒤 작업 그래프 전에 업로드 서버를 잃고 훑기가 없음.** 그 영상은 끝내 인코딩되지 않습니다(3 · 4행 어김 · 판단 · 실행 확인 안 함 · 한계 4).
7. **변형 — 한 번에 올리기.** 21번째 조각 자리에서 끊기면 이미 보낸 바이트가 모두 사라집니다. 3번의 「처음부터 다시」와 같은 꼴입니다(1행 어김 · 이미 출력에 있음).

## 6. 대안 비교 절에 쓸 후보 구조

원본을 어떻게 올릴지:

| 후보 | 근거 | 이 문제에서 |
| --- | --- | --- |
| a. 한 번에 올리기 | 「must restart from the beginning if it fails part way through」(Y13) · Cloudflare 는 200 MB 이하이고 연결이 믿을 만하면 basic POST(Y19) | 끊기면 처음부터라 1행 어김. 작은 파일에는 요청 수가 적음 |
| b. 바이트 위치로 이어 올리기(tus · GCS · YouTube API) | Y12 · Y14 · Y15 | 1행 지킴. 한 세션은 차례대로만 받음(Y15 의 409). 표준 클라이언트가 많음(Y20 Vimeo · Y19 Cloudflare) |
| c. 조각 번호로 올리기(S3 multipart, 고름) | 「Improved throughput - You can upload parts in parallel to improve throughput.」(Y16) · Y1 | 1행 지킴 · 병렬 가능 · 같은 번호는 덮어써 멱등. 조각 10,000 개 한도라 조각 크기 규칙이 필요(3절 [2]) |

언제 인코딩할지:

| 후보 | 근거 | 이 문제에서 |
| --- | --- | --- |
| 가. 업로드 끝 뒤 인코딩(고름) | Y3 의 처리 큐 · 집필 전 확인 코드 | 단순함. 업로드 시간이 기다림에 더해짐(한계 14). 3행은 업로드 끝부터 재므로 지킴 |
| 나. 업로드하는 동안 인코딩(YouTube 2011 · SVE) | 「The first is to overlap uploads and video processing without waiting for the upload to finish.」(Y11) · 「the combined upload and processing latency can be as low as the upload latency plus the last segment processing latency」(Y22) | 클라이언트가 키프레임 단위로 잘라 올려야 함(Y22 의 GOP 분할). 올리기 전 화질이 정해지지 않은 원본도 받아야 함 |
| 다. 미리 인코딩하지 않음(JIT, Mux) | 「You sidestep the problem by eliminating the need to pre-transcode video in the first place.」 · 「JIT technology means we don't need to transcode segments of video that are never watched.」(Y31) | 첫 재생 때 인코딩. 인기 없는 영상의 일을 줄임. 첫 시청자의 시작 지연이 늘 수 있음(판단) |

작업을 어떤 차례로 줄지(가 · c 를 고른 뒤):

| 후보 | 근거 | 이 문제에서 |
| --- | --- | --- |
| ㄱ. 들어온 차례 | 집필 전 확인 출력 | 붐비면 3행 어김(최대 2,762초) |
| ㄴ. 가장 낮은 화질 먼저(고름) | Y9 · Y29 · 집필 전 확인 출력 | 3행 지킴(최대 352초). 붐빔이 길면 4행 어김(한계 12) |
| ㄷ. 시청 예측으로 우선순위(Facebook) | Y29 의 Benefit-Cost · Y30 | 고급 인코딩을 많이 볼 영상에 씀. 예측 모형이 필요 |

화질 사다리와 형식: 고정 사다리(고름, Y37 「one possible set」 · Y25 「one-size-fits-all」) 대 영상마다 사다리(Per-Title, Y25). CMAF 한 벌(고름, Y39 · Y41) 대 HLS 용 TS 와 DASH 용 ISOBMFF 두 벌(Y41 「encode and store the same audio and video data twice」). 화질마다 작업(SOT, 고름) 대 한 번 읽어 모든 화질(MOT, Y23).

**엇갈리는 주장(둘 다 적고 판정하지 않음).** YouTube API 문서는 조각으로 나눠 보내는 방식을 「rarely necessary」이고 「actually discouraged」라 적고(Y12), S3 는 100 MB 넘는 객체에 조각 업로드를 「best practice」로 적습니다(Y16). 하나는 한 요청에 남은 바이트를 모두 보내고 끊길 때만 이어 가라는 쪽이고, 다른 하나는 처음부터 잘라 병렬로 보내라는 쪽입니다. 이 노트는 S3 쪽을 고르지만, 바이트 위치 방식에서는 YouTube 의 권고가 맞을 수 있습니다(판단).

전환점(판단):

1. **업로드 시간이 기다림의 대부분이고 클라이언트를 직접 만들면** 업로드하는 동안 인코딩(나)으로 옮깁니다. SVE 는 이것으로 「as low as the upload latency plus the last segment processing latency」라 적습니다(Y22). Facebook 측정에서 3 ~ 10 MB 영상도 절반이 10초 넘게 올라갔습니다(Y22).
2. **영상 대부분이 거의 보이지 않으면** 540p 만 미리 만들고 높은 화질은 시청이 생긴 뒤 만들거나(Y30 · Y23), 미리 인코딩하지 않는 쪽(다, Y31)으로 옮깁니다.
3. **저장 · 전송 비용이 인코딩 비용보다 크면** 영상마다 사다리(Per-Title)로 옮깁니다(Y25). 같은 화질을 더 적은 비트로 내는 대신 시험 인코딩이 늘어납니다.
4. **길이 15분 넘는 영상에도 3행을 걸어야 하면** 구간을 줄이거나(Y22 의 10초 구간 · Y31 의 10초 예) 한 영상이 여러 워커를 더 쓰게 합니다. 작업 수와 이어 붙이는 일이 늘어납니다.
5. **높은 화질이 계속 뒤로 가 4행을 어기면** 기다린 시간에 따라 우선순위를 올립니다(판단, 출처 없음).
6. **클라이언트가 브라우저와 여러 회사의 앱이고 표준 도구를 쓰려면** 바이트 위치 방식(b, tus)으로 옮깁니다. Vimeo 는 「Vimeo's upload API and resumable uploading is powered by」 tus 라고 소개되고(Y21, 2차), Cloudflare 는 200 MB 넘는 영상에 tus 를 요구합니다(Y19).

## 7. 실제 사례 절에 쓸 대응표

| 사례 | 시점 | 이 편의 무엇과 같은가 | 다른 점 |
| --- | --- | --- | --- |
| YouTube | 2011(Y11) · 조회일의 도움말(Y8 ~ Y10) | 낮은 화질 먼저(Y9) · 구간으로 나눠 여러 기계에서 인코딩(Y11 「We split a single video into small chunks and process each chunk simultaneously on different machines.」) | 업로드와 인코딩을 겹침(Y11). 2011 년 글이라 지금 구조는 확인 안 함 |
| Facebook SVE | 2017(Y22) | 키프레임 단위 구간 · 작업 그래프 · 다시 시도(21 번까지) | 업로드와 인코딩을 겹침. 클라이언트가 자름 |
| Facebook | 2021(Y29) | 빠른 기본 인코딩 먼저 · 우선순위 큐 | 우선순위를 시청 예측으로 매김 |
| Instagram | 2022(Y30) | 기본 화질을 싸게 먼저 | 기본 화질을 다른 결과에서 다시 포장 |
| Netflix | 2015(Y24 · Y25) · 2024(Y26 · Y27) | 구간 인코딩 · 이어 붙이기 · 끊긴 작업 다시 주기 | 스튜디오의 원본(사용자 업로드가 아님). 영상마다 사다리 |
| Google VCU | 2021(Y23) | 구간을 나눠 병렬 · 인기의 쏠림 | 전용 가속기 · MOT |
| Mux | 2023(Y31) | 구간을 나눠 병렬 | 미리 인코딩하지 않음(JIT) |
| Vimeo · Cloudflare Stream | 2018(Y21) · 조회일의 문서(Y19 · Y20) | 끊겨도 이어 올리기 | 바이트 위치 방식(tus) |
| Netflix Open Connect · Google Global Cache | 2016(Y47) · 2018(Y44) · 조회일의 문서(Y45 · Y48 ~ Y50) | 재생 쪽 전달(모형 밖) | 미리 채우기(Netflix) 대 요청에 따라 채우기(Google) |

## 8. 구현 코드 절에 쓸 메모

- 집필 전 확인 코드(`system-design-precheck-2026-11-16/video-upload-transcoding.ts`, TypeScript 200줄)를 바탕으로 합니다. 시계는 가상 시계이고 사건은 (시각, 등록 순서)로 처리하며 난수를 쓰지 않습니다(명세 SD26). 세 언어가 같은 출력을 내도록 정수 시각만 씁니다.
- **고칠 곳.** (1) 화질 이름 480p 를 540p 로 바꿉니다. 비용 0.5 는 그대로입니다(4-8). (2) 시나리오 2 의 출력에 영상마다 「업로드 끝 → 세 화질 모두」의 최대를 더해 4행을 출력으로 확인합니다(5절 2). (3) 시나리오 3 에 멱등 저장을 끈 변형 한 줄(저장 34번)을 더합니다(5절 4). (4) 시나리오 1 의 출력에 세그먼트 수(구간 10개 × 10 = 화질마다 100개)를 계산해 적을지는 줄 수를 보고 정합니다. (5) 코드와 출력은 크기를 `400MB` · `CHUNK_MB=8` 로 적지만 이 노트의 계산은 MiB 이므로, 가이드 코드의 이름과 출력도 MiB 로 맞춥니다(값은 그대로).
- **줄 수 어림(판단).** 위 (2) · (3) 이 약 15줄이라 TypeScript 가 약 215줄입니다. Rust 는 앞 편들에서 TypeScript 의 1.02 ~ 1.24배였으므로 220 ~ 267줄이 됩니다(계산). 300줄 안입니다.
- 「이 모형에서는」을 붙일 자리: 인코딩 자체(걸리는 시간만 가정값으로 둠) · 업로드 서버와 세션 기록(받은 조각 번호만 기억하는 객체 하나) · 객체 저장소(없음) · 스케줄러와 작업 기록(`Farm` 한 객체. `doneKeys` 가 작업 기록의 조건부 쓰기를 흉내 냄) · 업로드(조각을 차례대로 하나씩 보냄. 병렬 업로드는 다루지 않음) · 끊김(조각 하나가 사라지고 10초 뒤 다시 이어짐) · 워커 멈춤(정해진 워커가 정해진 시각 뒤 잡은 작업에서 600초 늦어짐) · 패키징(2초짜리 작업 하나. 세그먼트 파일은 만들지 않음) · 재생과 전달(다루지 않음).
- **출력에 고정할 값(판단).** 시나리오 1: 업로드 끝 100초 · 540p 재생 가능 162초 · 세 화질 492초. 시나리오 2: 들어온 차례 평균 2,737.0초 · 최대 2,762초 · 마지막 2,982초 / 540p 먼저 평균 204.3초 · 최대 352초 · 마지막 2,968초(+ 4행 확인 값). 시나리오 3: 처음부터 71개 · 152초 / 빠진 것만 51개 · 112초 / 점유 만료 뒤 이어받음 완료 보고 34번 · 저장 33번 · 524초(+ 멱등 끔 저장 34번). 바꾼 뒤의 값은 다시 실행해 확인합니다. 이 노트의 값은 집필 전 확인의 출력입니다.

## 9. 미해결 질문

1. 낮은 화질이 보이기까지의 목표 시간(3행의 10분)과 모든 화질의 목표(4행의 1시간): 출처 없음. YouTube 는 「several hours」와 4K · 60분 장면의 「up to 4 hours」만 적음(Y9).
2. 지금 YouTube 가 2011 년 글처럼 업로드와 인코딩을 겹치는지: 확인 안 함.
3. 1절 (가) 업로드 끝 뒤 인코딩과 업로드 중 인코딩 가운데 무엇을 가이드의 기본으로 둘지. 노트는 업로드 끝 뒤(판단).
4. 1절 (나) 엄격한 우선순위에서 높은 화질이 늦어지는 것을 막는 방법의 1차 자료: 찾지 못함. 기다린 시간으로 우선순위를 올리는 것은 이 노트의 판단.
5. 실제 워커 비용(원본 1초당 화질별 처리 시간)과 점유 만료의 실제 값: 확인 안 함. Netflix · Facebook 글에 수치 없음.
6. 가장 낮은 화질을 Wi-Fi 기본 2,000 kbit/s(540p)로 둘지, 이동통신 기본 730 kbit/s 를 사다리에 더할지(Y37 1.32b).
7. YouTube 의 「256 GB」가 10⁹ 바이트인지 2³⁰ 바이트인지: 확인 안 함. 3절 [2] 의 규칙은 영향을 받지 않음.
8. 객체 저장소와 작업 기록의 지속성 수치(5 · 6행의 허용 0 이 기대는 값): 확인 안 함.
9. 인코더가 같은 입력과 설정에서 같은 바이트를 내는지(4-6 의 「두 번 써도 하나」): 확인 안 함.
10. Hello Interview 는 S3 의 완료 알림이 「exactly once per object」라 적지만(Y1, 교육용), S3 문서에서 그 문장을 확인하지 않았습니다. 가이드는 이 문장을 쓰지 않습니다.
11. 『The Netflix Cosmos Platform』(2021)의 내용: 열지 않음.

## 10. 원문 대조

대조 날짜는 모두 2026-12-08 입니다. 「글자 그대로」는 원문 페이지를 다시 받아 태그를 벗긴 텍스트(PDF 는 `pdftotext`, Apple 문서는 문서 JSON 을 텍스트로 바꾼 것)에서 문자열을 찾은 것입니다. 따옴표 모양 · 공백 · 백틱 · 밑줄 · 별표 · 줄표만 맞췄습니다. PDF 텍스트에서는 합자(fi · fl 등)가 알아볼 수 없는 글자(U+FFFD)로, × 가 ⇥ 로 바뀌고 ≤ · ≥ 가 빠지므로, 대조 도구는 합자 자리를 따로 세고 ⇥ 를 × 로 되돌려 찾았습니다. 부등호가 빠진 문장(SVE 의 속도 향상 「2배 ~ 9배」)은 인용하지 않고 풀어 썼습니다. Netflix 2015 년 두 편은 브라우저 창에서 옮겨 적은 발췌, 2024 년 두 편은 복사본 사이트의 텍스트에서 찾았습니다(머리말 정정 (4) · (5)). 노트를 쓴 뒤 노트 안의 「…」 가운데 라틴 문자 12자 이상인 인용을 모두 다시 뽑아 원문 52편 전체에서 찾았습니다(`quotecheck.py`, 결과는 이 절 끝).

| 출처 | 대조 방법 | 본문에 쓸 수 있는 것 | 세기 | 장면 | 대상 · 같은 글 안의 다른 값 |
| --- | --- | --- | --- | --- | --- |
| Y1 HI YouTube | 글자 그대로 | 요구 · 하루 ~1M · 10s of GBs · 조각 ~5-10MB · DAG · presigned URL · 재생 목록 파일 | ~ · should | 교육용 요구와 가정 | 게시 2024-07-10. 「exactly once per object」는 쓰지 않음(9절 10) |
| Y2 ByteByteGo | 글자 그대로 | 기능 요구 · GOP 분할 · 재시도용 임시 저장 | Assume | 교육용 가정(5 million DAU · 10% · 300 MB) | 날짜 확인 안 함. 사례 목록의 XU1 |
| Y3 DesignGurus | 글자 그대로 | 잃지 않음 · 원본을 큐에 넣지 않음 · 처리 큐 · 이어 올리기 흐름 · 평균 약 2분 | must never · Assume · about | 교육용 요구와 계산 | 게시 2022-11-09 · 수정 2026-11-29 |
| Y4 Educative | 글자 그대로(열린 부분) | 요구(잃거나 손상되지 않음) | must not | 교육용 요구 | 자원 추정 절은 열리지 않음. 날짜 확인 안 함 |
| Y5 · Y6 · Y7 · Y52 YouTube 규모 | 글자 그대로 | 하루 2,000만 편 넘음 · 분당 500시간 넘음 · 분당 60시간 · 15분 한도로 늘림 | over · more than | 평균(Y5) · 공개 행사 발표의 2차 보도(Y6) · 2012 년 측정(Y7) · 2010 년 제품 공지(Y52) | 시점이 모두 다름 |
| Y8 ~ Y10 YouTube 도움말 | 글자 그대로 | 256 GB · 12 시간 · 기본 15분 · 낮은 화질 먼저 · several hours · up to 4 hours | whichever is less · up to · may seem | 제품 한도 · 제품 설명 · **예(4K · 30fps · 60분)** | 71674 「upload process」 · 58134 「upload flow」 |
| Y11 YouTube 2011 | 글자 그대로 | 업로드와 인코딩 겹치기 · 구간 병렬(Hydra) · 2008 년보다 7배 | very quickly · seven times | 2011 년 회사의 서술 | 지금 구조는 확인 안 함 |
| Y12 YouTube API | 글자 그대로 | 308 · Range · 256 KB 배수 · 조각 방식 권하지 않음 · 세션 만료 | must · rarely · discouraged · finite | 규격 | 세션 길이는 적지 않음 |
| Y13 · Y14 GCS | 글자 그대로 | 이어 올리기 권고 · 일주일 · 완료 전에는 버킷에 없음 · 받은 바이트는 버림 · 조각 256 KiB 배수 · 예 8388608 | must(버퍼) · should(조각) · within a week | 규격 · 예(8388608) | 머리말 정정 (3) |
| Y15 tus | 글자 그대로 | Upload-Offset · 409 · Concatenation 확장 | MUST · MAY | 규격(1.0.0) | 2016-03-25 |
| Y16 ~ Y18 S3 | 글자 그대로 | 아무 차례 · 실패한 조각만 다시 · 같은 번호 덮어씀 · 만료 없음 · 100 MB 권고 · 10,000 개 · 5 MiB ~ 5 GiB · 7 days | best practice · no expiry | 규격 · 예(7 days) | 최대 객체 크기 48.8 TiB(조회일 판) |
| Y19 Cloudflare | 글자 그대로 | 200 MB 넘으면 tus · 조각 5,242,880 B 이상 · 209,715,200 B 이하 · 256 KiB 로 나눠짐 | must | 규격 | 원문 「must be be」 오타 · 링크 뒤 화살표 기호 |
| Y20 · Y21 Vimeo | 글자 그대로 | tus 로 진행 막대 · Vimeo 업로드 API 가 tus 기반 | | 제품 설명 · 2차(Transloadit 글) | Y21 2018-02-08 |
| Y22 SVE | 글자 그대로(PDF) | 겹치기 · GOP 구간 · DAG 꼴 · 21 번 · 성공률 · 업로드 시간 측정 · tens of millions | as low as · as many as · over | 측정(2017-06) · 설명 | 머리말 정정 (1). 속도 향상 2배 ~ 9배는 부등호가 빠져 인용하지 않음 |
| Y23 VCU | 글자 그대로(PDF) | 분당 수백 시간 · minutes to hours · closed GOP · SOT · MOT · 인기의 쏠림 · 20-33x | multiple hundreds | 설명 · 측정(가속기) | 2021-04 |
| Y24 · Y25 Netflix 2015 | 브라우저 발췌 · 문단 해시 | 작업 나누기 · 끊긴 작업 다시 주기 · days → few hours · 99.99% or better · 100 kbps ~ 16 Mbps · 고정 사다리와 Per-Title | or better · within a few hours | 2015 년 회사의 서술 | 스튜디오 원본. 2015-12-09 · 2015-12-14 |
| Y26 · Y27 Netflix 2024 | 복사본 + 원래 글 문장 확인 | Reloaded(2014 ~) · 품질 계산 분리 · 구간 인코딩 필수 · Splitter · Assembler | must | 회사의 서술 | 2024-01-10 · 2024-04-09 |
| Y28 Netflix InfoQ | 글자 그대로 | 구간 30초 ~ 몇 분 · 병렬 인코딩 | usually | 강연 정리 | 2021-05-21 |
| Y29 · Y30 Facebook · Instagram | 글자 그대로 | 빠른 기본 인코딩 먼저 · 우선순위 큐 · 94 percent · 33 percent | as soon as possible | 회사의 서술 · 측정 | 2021-04-05 · 2022-11-04 |
| Y31 Mux | 글자 그대로 | JIT · 10초 구간 예 | say | 예 · 제품 설명 | 2023-04-27 |
| Y32 ~ Y34 SQS | 글자 그대로 | 점유 만료 기본 30초 · 12 시간까지 · 두 번 전달 · 멱등 권고 | doesn't guarantee · rare occasions | 규격 | |
| Y35 · Y36 Pub/Sub | 글자 그대로 | 기본 10초 · 10 ~ 600 · 확인 뒤에도 다시 전달 · at-least-once 기본 | not guaranteed · might | 규격 · 예제 주석(10 ~ 600) | |
| Y37 Apple HLS 저작 규격 | 글자 그대로(문서 JSON) | 6초 · 2초 · IDR 로 시작 · one possible set · 2000 kbit/s 기본 · 200% | SHOULD · MUST | 규격 · **표는 예(one possible set)** | 개정 기록 최신 2025-06-26. 1.32 와 1.32a · 1.32b 가 함께 있음 |
| Y38 RFC 8216 | 글자 그대로 | 목표 길이는 세그먼트 길이의 상한 · 넘으면 멈춤 | MUST | 규격 | 2017-08 |
| Y39 · Y40 · Y41 CMAF · DASH-IF · Akamai | 글자 그대로 | CMAF 가 HLS 와 DASH 를 함께 · 2016-09 부터 · 두 벌 저장 · 경계 50% | will likely · MAY | 규격 · 설명 | Y41 은 라이브 인코더 문서. Y40 2024-10-24 |
| Y42 BBA | 글자 그대로(PDF) | 끊김 10-20% 줄임 · 붐빌 때도 유지 | | 측정(2013 년 실험) | 2014 |
| Y43 Krishnan · Sitaraman | 글자 그대로(PDF) | 2초 넘으면 떠남 · 1초마다 5.8% · 끊김 1% 면 5.02% 덜 봄 | more than · roughly | 측정 | 초록 5% · 본문 5.02% (머리말 정정 (2)) |
| Y44 ~ Y47 Netflix 전달 | 글자 그대로 | 100% · close to 90%(2016) · close to 95%(2018) · 미리 채우기 · 한 서버 90 Gbps(2016) | close to · over | 회사의 서술 | Y44 는 2차 |
| Y48 ~ Y51 GGC · CloudFront | 글자 그대로 | 요청에 따라 채움 · 70-90% · Origin Shield | Typically · will vary | 제품 설명 | |

노트를 다 쓴 뒤 다시 뽑은 결과: 서로 다른 인용 177개가 모두 원문에서 글자 그대로 찾아졌습니다(OK 177 · 합자 자리 0 · 공백 차이 0 · 못 찾음 0). 처음 돌렸을 때 못 찾은 2개는 워커가 잘못 옮긴 문장을 보여 준 자리(머리말 정정 (1))와 열지 않은 글의 제목이었고, 둘을 인용 표기에서 빼고 다시 돌렸습니다. 그와 따로, 10절 앞까지의 「…」 인용 187곳마다 앞뒤에 적은 출처 번호의 원문에 그 인용이 있는지 맞췄고 모두 맞았습니다(`attrcheck.py`, 처음에는 출처 번호가 문장 뒤에 몰린 6곳이 걸려 번호를 인용 바로 뒤로 옮김). 버린 VQS 복사본은 대조 폴더에서 뺀 뒤 돌렸습니다.

## 11. 출처

- Y1. Evan King · Design a Video Sharing Platform Like YouTube (Hello Interview) — https://www.hellointerview.com/learn/system-design/problem-breakdowns/youtube (게시 2024-07-10 · 조회 2026-12-08) · 교육용 · 사례 목록의 HI youtube
- Y2. ByteByteGo · Design YouTube (System Design Interview) — https://bytebytego.com/courses/system-design-interview/design-youtube (날짜 확인 안 함 · 조회 2026-12-08) · 교육용 · 사례 목록의 XU1
- Y3. DesignGurus · Designing Youtube or Netflix (Grokking the System Design Interview) — https://www.designgurus.io/course-play/grokking-the-system-design-interview/doc/designing-youtube-or-netflix (게시 2022-11-09 · 수정 2026-11-29 · 조회 2026-12-08) · 교육용 · 사례 목록의 DG
- Y4. Educative · Requirements of YouTube's Design (Grokking Modern System Design Interview) — https://www.educative.io/courses/grokking-the-system-design-interview/lta/requirements-of-youtubes-design (날짜 확인 안 함 · 조회 2026-12-08) · 교육용 · 열린 부분 · 사례 목록의 GM
- Y5. YouTube for Press — https://blog.youtube/press/ (조회일의 현재 판 · 조회 2026-12-08)
- Y6. James Hale · More Than 500 Hours Of Content Are Now Being Uploaded To YouTube Every Minute (Tubefilter) — https://www.tubefilter.com/2019/05/07/number-hours-video-uploaded-to-youtube-per-minute/ (2019-05-07 · 조회 2026-12-08) · 2차
- Y7. The YouTube Team · Holy Nyans! 60 hours per minute and 4 billion views a day on YouTube — https://blog.youtube/news-and-events/holy-nyans-60-hours-per-minute-and-4/ (2012-01-23 · 조회 2026-12-08)
- Y8. YouTube 도움말 · Upload videos longer than 15 minutes — https://support.google.com/youtube/answer/71673?hl=en (조회 2026-12-08)
- Y9. YouTube 도움말 · Low video quality after upload — https://support.google.com/youtube/answer/71674?hl=en (조회 2026-12-08)
- Y10. YouTube 도움말 · Troubleshoot audio or video issues with uploads on YouTube — https://support.google.com/youtube/answer/58134?hl=en (조회 2026-12-08)
- Y11. Krishna Gadepalli · Wendy Tobagus · Speed Thrills - Tackling the YouTube video processing challenge — https://blog.youtube/news-and-events/speed-thrills-tackling-youtube-video/ (2011-02-14 · 조회 2026-12-08)
- Y12. YouTube Data API · Resumable Uploads — https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol (조회 2026-12-08)
- Y13. Google Cloud Storage 문서 · Resumable uploads — https://cloud.google.com/storage/docs/resumable-uploads (조회 2026-12-08)
- Y14. Google Cloud Storage 문서 · Perform resumable uploads — https://cloud.google.com/storage/docs/performing-resumable-uploads (조회 2026-12-08)
- Y15. tus resumable upload protocol 1.0.0 — https://github.com/tus/tus-resumable-upload-protocol (Date 2016-03-25 · 조회 2026-12-08)
- Y16. Amazon S3 사용자 안내서 · Uploading and copying objects using multipart upload — https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html (조회 2026-12-08)
- Y17. Amazon S3 사용자 안내서 · Amazon S3 multipart upload limits — https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html (조회 2026-12-08)
- Y18. Amazon S3 사용자 안내서 · Configuring a bucket lifecycle configuration to delete incomplete multipart uploads — https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpu-abort-incomplete-mpu-lifecycle-config.html (조회 2026-12-08)
- Y19. Cloudflare Stream 문서 · Resumable and large files (tus) — https://developers.cloudflare.com/stream/uploading-videos/resumable-uploads (마지막 수정 2026-10-30 · 조회 2026-12-08)
- Y20. Vimeo 도움말 · Generate an upload progress bar — https://help.vimeo.com/hc/en-us/articles/12427791654033-Generate-an-upload-progress-bar (날짜 확인 안 함 · 조회 2026-12-08)
- Y21. A.J. van Loon · Video-sharing giant Vimeo adopts resumable uploads by 'Tus' (Transloadit) — https://transloadit.com/casestudies/2018/02/vimeo/ (2018-02-08 · 조회 2026-12-08) · 2차
- Y22. Qi Huang 외 · SVE: Distributed Video Processing at Facebook Scale (SOSP '17) — https://www.cs.princeton.edu/~wlloyd/papers/sve-sosp17.pdf (2017-10-28 · 조회 2026-12-08)
- Y23. Parthasarathy Ranganathan 외 · Warehouse-Scale Video Acceleration: Co-design and Deployment in the Wild (ASPLOS '21) — https://saeed.github.io/CS8803_DNS_Spring2024/assets/vcu_asplos2021.pdf (2021-04 · 조회 2026-12-08)
- Y24. Netflix Technology Blog · High Quality Video Encoding at Scale — https://netflixtechblog.com/high-quality-video-encoding-at-scale-d159db052746 (2015-12-09 · 조회 2026-12-08) · 브라우저 창 발췌
- Y25. Anne Aaron 외 · Per-Title Encode Optimization (Netflix Technology Blog) — https://netflixtechblog.com/per-title-encode-optimization-7e99442b62a2 (2015-12-14 · 조회 2026-12-08) · 브라우저 창 발췌
- Y26. Netflix Technology Blog · Rebuilding Netflix Video Processing Pipeline with Microservices — https://netflixtechblog.com/rebuilding-netflix-video-processing-pipeline-with-microservices-4e5e6310e359 · 복사본 https://noise.getoto.net/2024/01/11/rebuilding-netflix-video-processing-pipeline-with-microservices/ (2024-01-10 · 조회 2026-12-08)
- Y27. Netflix Technology Blog · The Making of VES: the Cosmos Microservice for Netflix Video Encoding — https://netflixtechblog.com/the-making-of-ves-the-cosmos-microservice-for-netflix-video-encoding-946b9b3cd300 · 복사본 https://noise.getoto.net/2024/04/10/the-making-of-ves-the-cosmos-microservice-for-netflix-video-encoding/ (2024-04-09 · 조회 2026-12-08)
- Y28. InfoQ · Improving Video Encoding System Efficiency @Netflix — https://www.infoq.com/presentations/video-encoding-netflix/ (2021-05-21 · 조회 2026-12-08) · 강연 정리
- Y29. Meta Engineering · How Facebook encodes your videos — https://engineering.fb.com/2021/04/05/video-engineering/how-facebook-encodes-your-videos/ (2021-04-05 · 조회 2026-12-08)
- Y30. Ryan Peterman · Haixia Shi · Reducing Instagram's basic video compute time by 94 percent — https://engineering.fb.com/2022/11/04/video-engineering/instagram-video-processing-encoding-reduction/ (2022-11-04 · 조회 2026-12-08)
- Y31. Jon Dahl · How to transcode video 100x faster; or, a Gordian knot cut (Mux) — https://www.mux.com/blog/how-to-transcode-video-100x-faster-or-a-gordian-knot-cut (2023-04-27 · 조회 2026-12-08)
- Y32. Amazon SQS 개발자 안내서 · Amazon SQS visibility timeout — https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html (조회 2026-12-08)
- Y33. Amazon SQS 개발자 안내서 · Configuring queue parameters using the Amazon SQS console — https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-configure-queue-parameters.html (조회 2026-12-08)
- Y34. Amazon SQS 개발자 안내서 · Amazon SQS at-least-once delivery — https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html (조회 2026-12-08)
- Y35. Google Cloud Pub/Sub 문서 · Extend ack time with lease management — https://cloud.google.com/pubsub/docs/lease-management (조회 2026-12-08)
- Y36. Google Cloud Pub/Sub 문서 · Subscription overview — https://cloud.google.com/pubsub/docs/subscription-overview (조회 2026-12-08)
- Y37. Apple · HTTP Live Streaming (HLS) authoring specification for Apple devices — https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices (개정 기록 최신 2025-06-26 · 조회 2026-12-08)
- Y38. R. Pantos · W. May · RFC 8216 HTTP Live Streaming — https://www.rfc-editor.org/rfc/rfc8216.txt (2017-08 · 조회 2026-12-08)
- Y39. Apple · About the Common Media Application Format with HTTP Live Streaming (HLS) — https://developer.apple.com/documentation/http-live-streaming/about-the-common-media-application-format-with-http-live-streaming-hls (조회 2026-12-08)
- Y40. DASH-IF implementation guidelines: restricted timing model — https://dashif.org/Guidelines-TimingModel/ (2024-10-24 · 조회 2026-12-08)
- Y41. Akamai 문서 · CMAF requirements (Media Services Live) — https://techdocs.akamai.com/msl/docs/cmaf-requirements (마지막 수정 2026-04-20 · 조회 2026-12-08)
- Y42. Te-Yuan Huang 외 · A Buffer-Based Approach to Rate Adaptation: Evidence from a Large Video Streaming Service (SIGCOMM '14) — http://yuba.stanford.edu/~nickm/papers/sigcomm2014-video.pdf (2014 · 조회 2026-12-08)
- Y43. S. Shunmuga Krishnan · Ramesh K. Sitaraman · Video Stream Quality Impacts Viewer Behavior: Inferring Causality Using Quasi-Experimental Designs (IEEE/ACM ToN 21(6)) — https://groups.cs.umass.edu/ramesh/wp-content/uploads/sites/3/2019/12/Video-stream-quality-impacts-viewer-behavior-inferring-causality-using-quasi-experimental-designs.pdf (2013-12 · 조회 2026-12-08)
- Y44. Netflix content distribution through Open Connect (APNIC Blog) — https://blog.apnic.net/2018/06/20/netflix-content-distribution-through-open-connect/ (2018-06-20 · 조회 2026-12-08) · 2차 · 사례 목록의 D18
- Y45. Netflix · Open Connect Overview — https://openconnect.netflix.com/Open-Connect-Overview.pdf (날짜 확인 안 함 · 조회 2026-12-08)
- Y46. Netflix · Open Connect Appliances — https://openconnect.netflix.com/en/appliances/ (조회 2026-12-08)
- Y47. Ken Florance · How Netflix Works With ISPs Around the Globe to Deliver a Great Viewing Experience — https://about.netflix.com/en/news/how-netflix-works-with-isps-around-the-globe-to-deliver-a-great-viewing-experience (2016-03-17 · 조회 2026-12-08)
- Y48. Google Interconnect 도움말 · Introduction to GGC — https://support.google.com/interconnect/answer/9058809?hl=en (조회 2026-12-08)
- Y49. Google Interconnect 도움말 · Content Served — https://support.google.com/interconnect/answer/7658599?hl=en (조회 2026-12-08)
- Y50. Google Interconnect 도움말 · Cache-Fill — https://support.google.com/interconnect/answer/7658593?hl=en (조회 2026-12-08)
- Y51. Amazon CloudFront 개발자 안내서 · Use Amazon CloudFront Origin Shield — https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/origin-shield.html (조회 2026-12-08)
- Y52. Joshua Siegel · Upload limit increases to 15 minutes for all users (YouTube Blog) — https://blog.youtube/news-and-events/upload-limit-increases-to-15-minutes/ (2010-07-29 · 조회 2026-12-08)
