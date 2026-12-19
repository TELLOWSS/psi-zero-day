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
