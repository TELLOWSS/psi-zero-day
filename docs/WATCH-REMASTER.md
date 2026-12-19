# Signal Watch • West Gate

Open `/?watch=remaster` or use the 리마스터 플레이 button in the Signal Watch briefing. One independent run uses WebGL 2, a locally bundled Three.js chunk and two local textures. It never grants campaign credits, writes a campaign clear, or imports another game's save. The highest successful run score is stored under `psi.watch.remaster.west.v1`. If WebGL 2 or asset loading fails, the back button remains available.

- WASD, arrows or drag to move. The partner drone automatically stops nearby malfunctioning drones. Space or Shift dodges, E triggers a charged pulse. P or Escape pauses.
- Stay in one relay circle for 1.2 seconds. The blue cross restores health. The amber bolt charges the pulse and increases the firing rate for the run. Evade the red warnings, stop the heavy drone and reach the north gate.
- Run `npx vitest run tests/watch-remaster.test.ts` for all eight input routes, interrupted holds, lockout, bounds and terminal states. Browser checks should cover a direct visit, mobile touch, return to the original mode, retry, pause and resumption.

## Image sources

Both originals were generated with the built-in imagegen tool for this project and encoded locally as WebP at quality 91. Geometry, moving characters, particles, lighting, reflections and UI are drawn at runtime.

### public/watch-remaster/harbor.webp

Use case game-art. Create a cinematic background environment plate for an original 3D Korean action game set in a stormy industrial cargo terminal. Wide LANDSCAPE 16:9. Looking horizontally straight out across the harbor, the far bank entire width full of layered industrial port facilities, dramatic giant dark silhouetted ship-to-shore gantry cranes, oblique steel trusses, floodlights, orange lit steelworks, stacks venting tall luminous blue-white steam. A giant backlit orange dock crane dominates on the right. Rich atmospheric perspective, beautifully art directed AAA cinematic game concept painting realistic, wet blue hour, moody petrol navy and glowing cyan mist with scattered hot sodium amber industrial lights and red aviation dots. Sky turbulent with luminous clouds at top, no lightning. Skyline occupies middle 60 percent, horizon very low at 83 percent height, bottom thin strip of dark harbor water with vertical light reflections. This is a distant parallax layer, absolutely no objects in foreground, no road, no characters, no text, no logos or HUD, no raindrops on lens, no borders, full bleed, crisp gorgeous and intricate.

### public/watch-remaster/floor.webp

Use case game-art. Square seamless tileable PBR albedo game terrain texture, pure orthographic exact overhead scan of the ground at an industrial Korean shipyard. Entire square ONLY cool slate neutral grey worn cast concrete pavement made of 4 x 4 enormous square concrete slabs, extremely subtle thin dark expansion joints at regular intervals. Every surface has delicious photoreal macro microtexture and relief, chipped aggregate, pockmarks, scratches, patches of darker water stains and faint black industrial wide tread tire skid arcs, hints of mineral grime in the grooves. This must look used, realistic and detailed, moderately bright for in-game relighting, even ambient lighting. NO dramatic directional lighting, NO reflections, NO objects, NO labels, NO paint markings, NO border, NO grass, NO perspective, NO text. All 4 edges seamless.
