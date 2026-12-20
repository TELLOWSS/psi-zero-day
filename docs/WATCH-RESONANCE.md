# Signal Watch • Resonance

The remaster opens from the original briefing or `/?watch=remaster`. The mission selector provides immediate access to all six operations. Only the selected 3D scene loads, with thumbnails requested on opening the selector.

## Run design

Each link freezes the timer for a three-way equipment draft. Press 1–3 or tap a card. Pair Split + Boost for faster dual targeting, Capacitor + Scanner for a site-wide pulse, or Boots + Shield to replenish protection on a dodge. An operator can finish with any build. The three-per-site stars are awarded on successful extraction. The first is for extraction, the second objective is guiding a stranded worker to a relay or the gate, and the third is engaging the remote controls. Equipment lasts one mission. The best star total and score on each site advance independently. Three more stars unlock the next alternating health or initial-charge bonus.

Storage keys are confined to `psi.watch.remaster.*`. The previous West Gate high score remains visible. The original 50-stage mode does not consume these records.

## Original score and sound

Web Audio schedules the site's score ahead of the game render loop. Music, effects and environmental sounds have separate gain controls. The motif, tempo, transposition and chord progression vary with the operation. Settings and mute preference are local. Touch the audio icon to preview when autoplay is restricted.

| Operation | Track | BPM | Hazard | Heavy pattern |
| --- | --- | ---: | --- | --- |
| West Gate | 블루 아워 | 112 | Downpour | Alternating cross |
| Deep Line | 지하의 맥박 | 96 | Blackout | Tunnel line |
| High Rise | 상승 기류 | 126 | Lateral wind | Spiral |
| Green Flare | 잔류 신호 | 118 | Leak | Triangle and gas |
| Dust Fall | 분진의 춤 | 132 | Debris | Staggered impact |
| Black Tide | 심해의 파동 | 140 | Surge | Broadside |

The soundtrack is synthesized locally from the original notes and instrumentation in `src/ui/watch-remaster/score.ts`. No audio samples or services are required. Tests in `tests/watch-campaign.test.ts` use movement, equipment and pulse input to reach a three-star clear on each site.

## Environment plates

These five original plates were generated with built-in imagegen and encoded as WebP at quality 87. The 3D set, character motion, live reflections, weather, indicators and lighting are rendered separately. West Gate sources remain in [the first release notes](WATCH-REMASTER.md).

### public/watch-remaster/tunnel.webp

Wide 16:9 realistic cinematic original AAA industrial action game environment background. Horizontal camera looking straight forward at eye level, crisp spectacular film lighting, enormous scale, dark shadows, precise material detail, painted realistic concept art. No people, no UI, no text, no borders. Entire frame is a distant scenic vista used behind a realtime 3D deck; keep all important structures in middle 55% of frame. Inside a huge underground subway tunnel under construction with repeated nested circular ribs receding to a vanishing point in exact middle. Cables, glowing amber maintenance light bars on both walls, red flashing utility lights, cyan-white fog in the distance, tracks, wet reflections, concrete. Enclosed ceiling with no sky.

### public/watch-remaster/tower.webp

Wide 16:9 realistic cinematic original AAA industrial action game environment background. Horizontal camera looking straight forward at eye level, crisp spectacular film lighting, enormous scale, dark shadows, precise material detail, painted realistic concept art. No people, no UI, no text, no borders. Entire frame is a distant scenic vista used behind a realtime 3D deck; keep all important structures in middle 55% of frame. High over dense Korean downtown under construction, glowing violet twilight sky and blood pink sunset, banks of high rise windows glowing electric gold, two enormous close tower crane silhouettes at left and right, dramatic sea of thin clouds BELOW us among the dark towers. No balcony, no ground.

### public/watch-remaster/plant.webp

Wide 16:9 realistic cinematic original AAA industrial action game environment background. Horizontal camera looking straight forward at eye level, crisp spectacular film lighting, enormous scale, dark shadows, precise material detail, painted realistic concept art. No people, no UI, no text, no borders. Entire frame is a distant scenic vista used behind a realtime 3D deck; keep all important structures in middle 55% of frame. Massive petrochemical refinery seen from very close at deep night, dozens of towering striped steel distillation columns covered with ladders and pipework, thousands of gold lights, toxic glowing emerald green steam interlaced with the architecture in emerald dusk. Fill the frame with glowing industry.

### public/watch-remaster/demolition.webp

Wide 16:9 realistic cinematic original AAA industrial action game environment background. Horizontal camera looking straight forward at eye level, crisp spectacular film lighting, enormous scale, dark shadows, precise material detail, painted realistic concept art. No people, no UI, no text, no borders. Entire frame is a distant scenic vista used behind a realtime 3D deck; keep all important structures in middle 55% of frame. Epic orange smoke backlit by the low sun billowing between massive concrete shells of half-demolished apartment buildings under controlled demolition. Jagged floors, twisted rebar silhouettes against fire amber light, cranes and a huge excavator boom, sparks and volumetric construction dust, desolate copper-red atmosphere. No visible fire.

### public/watch-remaster/offshore.webp

Wide 16:9 realistic cinematic original AAA industrial action game environment background. Horizontal camera looking straight forward at eye level, crisp spectacular film lighting, enormous scale, dark shadows, precise material detail, painted realistic concept art. No people, no UI, no text, no borders. Entire frame is a distant scenic vista used behind a realtime 3D deck; keep all important structures in middle 55% of frame. Open raging cobalt ocean during a violent storm with huge white curling waves, enormous offshore steel drilling platforms dotted with lit red beacons and bright gold lights on the left and right in the middle distance, vivid fork of lightning in middle of a brooding dark blue sky, horizon centered.

## 캐릭터와 난이도 선택

리마스터 작전 준비 화면에서 **캐릭터 · 난이도**를 열고 캐릭터와 난이도를 선택한 뒤 **선택 완료**를 누른다. 돌아가기를 누르면 변경을 취소한다. 선택한 조합은 현장을 바꾸거나 다시 도전해도 유지된다.

| 캐릭터 | 특성 |
| --- | --- |
| 안전관리자 | 회복 중계 시 펄스 20% 추가 충전 |
| 강태식 | 최대 체력 30 증가 |
| 윤성호 | 5m 안에서 광선 피해 1 증가 |
| 이재훈 | 자동 사격 간격 15% 단축 |
| 임준호 | 이동 속도 15% 증가, 회피 대기 2초 |
| 안전감시단 | 중계에 필요한 시간 0.9초 |

| 난이도 | 받는 피해 | 대형 드론 체력 | 드론 출현 및 보스 공격 간격 | 점수 배율 |
| --- | ---: | ---: | ---: | ---: |
| 현장 입문 | 65% | 80% | 125% | 0.8 |
| 표준 | 100% | 100% | 100% | 1.0 |
| 고난도 | 120% | 120% | 88% | 1.3 |
| 극한 | 145% | 145% | 76% | 1.6 |

기존 리마스터의 별, 점수, 영구 강화는 표준 난이도에 유지한다. 나머지 난이도는 각자 독립적으로 기록을 쌓는다. 같은 난이도에서는 캐릭터를 바꿔도 기록을 공유한다. 선택 정보는 `psi.watch.remaster.crew.v1`에만 저장하며, 기존 50개 현장의 기록은 읽거나 쓰지 않는다.

## 장비 최종 진화

첫 중계에는 사격·펄스·기동 계열이 하나씩 등장한다. 두 번째 중계에서 짝을 완성하면 세 번째 중계에서 두 종류의 최종 진화와 일반 장비를 함께 제시한다. 두 계열을 따로 골랐다면 마지막에 각각의 짝을 선택할 수 있다. 다른 장비를 고르면 앞서 얻은 진화 효과가 유지된다. 세 장비를 다른 순서로 모아도 효과는 같다.

| 기본 조합 | 진화 | 세 번째 장비 | 최종 효과 |
| --- | --- | --- | --- |
| 다중 조준 + 고출력 코일 | 연쇄 사격 | 광역 탐지기 | 삼중 조준으로 드론 3대 동시 대응 |
| 축전 장치 + 광역 탐지기 | 광역 펄스 | 고출력 코일 | 과충전 펄스로 전 범위 50 피해, 보호가 풀린 보스 약점 1.6초 노출 |
| 기동 부츠 + 충격 흡수복 | 재생 보호막 | 축전 장치 | 회생 보호막으로 회피 시 펄스 25% 충전 |
| 다중 조준 + 고출력 코일 | 연쇄 사격 | 축전 장치 | 유도 일제사격으로 펄스 사용 시 가까운 드론 최대 4대에 추가 피해 10 |
| 축전 장치 + 광역 탐지기 | 광역 펄스 | 충격 흡수복 | 정지장으로 펄스 사용 시 2초 정지, 보호막 및 충전량 20% 회수 |
| 기동 부츠 + 충격 흡수복 | 재생 보호막 | 광역 탐지기 | 반격 회피 시 6m 이내에 피해 9, 일반 드론 0.85초 정지 |

## 전투와 보스 대응

기존 6개 현장에서 접근 방향과 편대 구성이 바뀐다. 입문은 단독 추격 위주이고, 표준부터 특수 드론이 등장한다. 고난도와 극한은 분산·포위·측면 협공을 섞고 보스 체력이 절반에 도달하면 증원을 부른다. 극한에서 동시에 출현할 수 있는 일반 드론은 최대 24대다. 중계 진행도에 따라 한 편대가 2~5대로 커진다. 일반 드론 처치 시 펄스 충전량은 입문과 표준 9%, 고난도 5%, 극한 3%다.

- 주황색 돌진 드론은 0.86초 동안 경로를 표시한다. 경로를 고정한 뒤 옆으로 피한다.
- 보라색 포격 드론은 거리를 유지하며 원형 경보를 만든다. 원 밖으로 벗어나거나 펄스로 경보를 제거한다.
- 노란 장갑 드론은 이동이 느리고 내구도와 접촉 피해가 높다.
- 극한의 보스는 체력 절반에서 청록색 연결 드론 두 대가 보호한다. 연결 드론을 모두 정지시키면 보스의 약점이 1.6초 동안 열리고 펄스가 20% 충전된다.

| 현장 | 첫 공격 | 후속 공격 두 가지 |
| --- | --- | --- |
| 서측 하역장 | 십자 폭격 | 양쪽 협공, 포위망 |
| 지하 터널 | 선로 폭격 | 갈림길 폭격, 연속 횡단 |
| 초고층 골조 | 나선 폭격 | 포위망, 부채꼴 폭격 |
| 석유화학 플랜트 | 삼각 폭격 | 진로 예측, 양쪽 협공 |
| 야간 철거장 | 연쇄 낙하 | 연속 횡단, 진로 예측 |
| 해상 건설기지 | 횡대 포격 | 부채꼴 폭격, 갈림길 폭격 |

`npx vitest run tests/watch-remaster.test.ts tests/watch-campaign.test.ts tests/watch-crew.test.ts tests/watch-encounters.test.ts`로 캐릭터별 특성, 난이도, 진화와 게이트 구조 판정을 확인한다. 6명 × 4단계 × 6개 현장마다 최대 5개의 시드에서 입력만으로 최종 진화와 별 3개를 얻는 경로가 하나 이상 있는지 검사한다. 이 검사는 이용자의 실제 승률을 추정하지 않는다.

## 작전실과 연쇄 경보

기존 6개 현장과 작전당 세 번의 선택, 별 18개 성장 규칙은 유지한다. 시작 화면의 작전실에서 동료를 고르고 연구와 현장 기록을 확인한다. 새 기록은 기존 난이도별 캠페인 키에 `.legacy.v1`을 붙인 별도 키에 저장한다. 기존 기록만으로는 과거에 어떤 장비나 동료를 사용했는지 알 수 없으므로 추정하지 않는다. 장비 선택은 여전히 매 작전 새로 시작한다.

- 중계, 드론 제압, 숨은 신호로 궁극기를 충전하고 Q 또는 궁극기 버튼으로 발동한다. 전면 작업중지, 철벽 방어선, 충격파 반격, 다중 표적 제압, 연속 회피, 전장 위험 예측은 각 캐릭터의 기존 특성에 추가된다.
- 구조에 성공해 탈출하면 현장별 동료가 합류한다. 첫 동료는 자동 배치된다. 선택한 동료 한 명은 조건을 충족할 때 한 번 지원하며, 자막에 실제 지원 내용을 표시한다.
- 주황색 부품이 있는 쪽으로 이동해 보스를 사격하면 부품이 분리되고 2.4초간 약점이 열린다. 이후 공격 간격은 0.45초 길어진다. 극한의 연결 드론 보호는 유지한다.
- 각 최종 장비로 한 현장을 완주하면 다음부터 해당 장비를 완성할 때 전설 보조기가 출격한다. 서로 다른 세 현장 완주와 연결 부품으로 각성한다. 작업 실패 시 누적 해금은 변하지 않는다.
- 첫 중계부터 보라색 신호를 회수할 수 있다. 같은 난이도에서 6개 현장 별 3개, 동료 6명과 신호 6개를 달성하면 어느 현장에서나 연쇄 경보에 도전할 수 있다. 이동 컨테이너, 정전, 발판 이탈, 누출, 붕괴, 침수가 5초 간격으로 발생한다. 마지막 위험까지 지나고 별 3개로 탈출하면 엔딩이 기록된다.

## 음향

사운드 설정에서 원래의 현장별 6개 테마와 5개 편곡을 선택해 들을 수 있다. 한국어 무전은 기존 시그널 워치 음성 버전 설정을 읽고, 3개 버전 중 선택한 뱅크의 상황별 파일만 불러온다. 동료별 대사는 자막이다. 별도 무전 음량과 시험 재생을 지원한다. 겹치는 대사는 우선순위에 따라 중단 또는 생략한다. 사용 중인 음성 및 효과음의 기존 승인 범위가 유지되며 실기기 청취 승인 또는 외부 공급자 상업 사용권 검증을 의미하지 않는다.

`npx vitest run tests/watch-legacy.test.ts`에는 정상 입력으로 입문 6개 현장을 돌며 동료와 신호를 모은 뒤 해상 기지에서 연쇄 경보를 완주하는 검사가 포함된다.
