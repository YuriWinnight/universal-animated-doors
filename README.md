# Universal Animated Doors

Foundry VTT v11 module that draws animated textured doors with client-side
light and sight blockers synchronized to each leaf.

## Install

In Foundry VTT 11, use Add-on Modules > Install Module with this manifest URL:

https://github.com/YuriWinnight/universal-animated-doors/releases/latest/download/module.json

Existing installations using this URL can use Check for Update.
For a manual installation or migration from the old module:

1. Disable the old `v11-animated-doors` module in every world where it is active.
2. Remove the old `Data/modules/v11-animated-doors` folder.
3. Extract the release ZIP into `Data/modules/universal-animated-doors/` so that `module.json` is directly inside that folder.
4. Restart Foundry VTT.
5. Enable `Universal Animated Doors` in the world.
6. Hard-refresh the browser page with Ctrl+F5.

Existing door flags from `v11-animated-doors` are still read, so configured
doors keep their textures and animation settings after the package rename.

## 0.9.8

- Centre the 48 wide FA frames on wall endpoints.
- Adjust post width along the wall, height across it, and symmetric offset in
  scene pixels. Positive values spread the posts; negative values bring them
  together. These controls do not move the door, its shadow, or the wall.

## 0.9.7

- Fit the visible edges of all 174 frame textures to the door wall, including
  mirrored gate posts. Leaf offsets no longer move the stationary frame.

## 0.9.6

- Double-click a slider to restore the default. Drag or use arrow keys to adjust.
- Chain through libWrapper for door sounds, preserving PF1e Ru playback and filtering.
- Keep Lock & Key and Monk's trigger fields together on one wall sheet tab.

## 0.9.5

- Star items in the door, damage and frame libraries. Favorites are client-local.
- Add 174 optional stationary FA door frames. Leave the frame empty or clear it with the X.
- Local playback follows the listening token, sound-blocking walls and Levels
  floors. At 20 grid cells or three floors the door is inaudible. A GM without
  a token listens to the selected floor. Sound previews are not attenuated.
- Wall hiding keeps the initial multi-selection intact for preview and batch edits.

## 0.9.4

- GM: check "Скрыть стены" under the door preview to hide wall guides locally.
  Uncheck or close the sheet to restore them. No wall data is changed.

## 0.9.3

- With Levels enabled, artwork, rubble, previews and controls follow one
  current perspective. The selected token takes precedence over the GM floor.
- The wall sheet previews all edit targets. Editing just door artwork or
  animation settings preserves the other properties of each selected door.
- Double doors scale from their shared center without moving the wall.
- GM: hover the hammer and click an arrow to knock the door toward that
  side of the wall. The hammer itself still uses the normal opening side.
  Repair clears the selected fall direction.

## 0.9.2

- FA Metal Gray/Rusty E3 has its handle on the opposite edge. Automatic
  pivots account for that and mirroring. Single swing doors also have a
  per-wall hinge override (start or end of the wall).
- Break volume is adjustable from 0 to 100% per door, default 75%.
  Preview uses the same level. Glass (FA glassbreak) and organic (local
  Magic Sound Effects Bundle impact and rip) are included in automatic
  material detection and the sound picker.

## 0.9.1

- Automatic break sounds, per-wall override, custom audio, mute and local preview.
  Wood uses the original FA wood_break.ogg from the Caravan Road scene. Stone
  combines the local collapse recording and FA DirtCollapse. Steel combines
  FA metalhit and heavysmash. The included audio is not licensed for standalone
  redistribution by this release.
- Separate native-style hover states for the door and hammer. Wall sheets
  start at 92% of viewport height and remember manual resizes per client.

## 0.9.0

- GM: hover a normal or secret door and click the hammer to break it. Click
  the wrench to restore the prior closed, locked, or open state. Players see
  the debris, not a clickable door. No walls are created or removed.
- The wall sheet accepts an optional damage image. Clear it to match the
  original FA artwork automatically. Custom doors default to broken boards.
- Includes 225 fallen or damaged assets and 82 debris presets from the
  Forgotten Adventures Dungeondraft packs.

## 0.8.6

- Animated closing takes 400 ms, including in the preview. Opening uses the
  configured duration. Zero still disables both. Light and sight follow the leaf.

## 0.8.5

- Closing now mirrors opening for token sight, illumination and lights granting
  vision, including Levels line-of-sight checks. The moving leaf occludes the
  view until the door lands. The fixed wall resumes blocking on the last frame.
- Movement and sound still use the native door state. No new settings or edits
  to scene restrictions. Doors with animated shadows disabled are unchanged.

## 0.8.4

- During closing, ordinary light follows the moving leaf until it reaches the
  doorframe. Native sight, movement, sound and lights granting vision keep
  their immediate restrictions. No door settings or scene walls are rewritten.
- Restore the fixed doorway in the last frame and when interrupted, including
  doors with custom texture offsets and widths. Opening timing is unchanged.

## 0.8.3

- Move the leaf and its shadow together before the v11 perception tick, with
  eased acceleration and braking. Keep the final open-door blocker in place.
- No temporary scene document writes during animation. The native door state
  remains authoritative, including immediate sight blocking on close.
- Check old and new segments against light radius, current light polygons,
  unrestricted vision LOS and known Wall Height bounds. Update each affected
  source at most once per tick across all doors. Foundry still handles its
  normal door-state refresh and redraws the shared visibility mask as needed.
- Only test intersections against nearby indexed walls and scene boundaries.
  Keep cleanup for legacy temporary documents left by older versions.

## 0.8.2

- Swing doors default to 1.2 strength (108 degrees). Existing overrides are preserved.
- Keep Tagger with the scrolling controls, leaving just the submit button in the footer.
- Limit resizing at the screen edge without moving the window origin.

## 0.8.1

- Open swing, swivel and sliding doors keep sight and light restrictions along
  their final position without adding persistent scene walls.
- Wall settings scroll independently from the footer with Lock & Key and
  Monk's Active Tile Triggers. The resize handle has its own space.
- Neutral collection button, wood-tone filtering and one/two-cell widths.

## 0.8.0

- 419 grid-aligned door textures from Forgotten Adventures (FA).
  The included artwork is not licensed for standalone redistribution by this release.
- Filter by material, type and cell width. Hover or focus to inspect the artwork.
- Preview scale, offsets and animation on the canvas without modifying the wall.
- Separate door and window sound groups, resizable wall sheet and library.
- Frame-paced, batched updates for temporary light walls.

## 0.7.5

- Replaced ordinary wood, heavy wood, metal and modern window opening/closing
  with new source recordings. Ordinary wood preserves a longer movement; heavy
  wood uses wooden shutter movement instead of squeaky hinges. Metal uses an
  actual aluminum window instead of a prison-door impact. Modern uses a different
  window recording instead of the previous isolated handle snippets.
- Eight cues retain consecutive recorded actions, with short edge fades and
  peak normalization. No added impacts, reversed actions or pitch shifting.
- Creaky wood, the five preset IDs/names, locking and all animation code are
  unchanged. New audio filenames bypass cached 0.7.4 sounds.

## 0.7.4

- Replaced the window sound menu with five distinct sets: creaky wooden,
  ordinary wooden, heavy wooden, metal, and ordinary modern. Each has separate
  opening/closing cues (0.82-1.10 seconds), plus lock, unlock and locked-test sounds.
- The existing three saved IDs continue to resolve: wood becomes ordinary wood,
  shutters becomes creaky wood, and the legacy modern ID remains heavy wood as
  in 0.7.2-0.7.3. Metal and ordinary modern are new choices. No scene data migration
  or manual reselection is required for existing windows.
- Opening and closing use different gestures, with material-specific filtering,
  layering and timing. Ordinary wood has no added hinge creak, heavy wood uses
  low wooden impacts, metal has a resonant latch/slide, and modern uses handle clicks.

## 0.7.3

- Redesigned all six window opening/closing sounds as short layered game cues
  (0.45-0.62 seconds): latch and movement for opening, movement and a firm impact
  for closing. Shutters have staggered wooden impacts; heavy casements have a
  lower hinge/body sound. Removed long creaks and field-recording pauses.
- Added short fades, gentle compression and matched peak levels. Existing preset
  IDs, names and lock/unlock/test behavior remain unchanged. New audio filenames
  ensure browsers load the redesigned cues.

## 0.7.2

- Replaced all three window presets with distinct medieval-style wooden
  casement, oak shutter and heavy forged-hinge sounds. Each preset uses separate
  opening and closing audio, with trimmed pauses and matched peak levels.
- Preserved preset IDs, including the former modern-window ID, so existing
  windows automatically use the new recordings. New asset paths avoid old cached
  audio. Original audio files remain available for direct-path compatibility.
- All three presets retain wooden lock, unlock and locked-test sounds.

## 0.7.1

- Fixed `door: 3 is not a valid choice` when saving windows or changing sounds.
  The WallConfig patch now resolves v11's global lexical class and normalizes
  the UI-only Window value in both form serialization and submission.
- Windows now support the native Locked state and GM right-click locking.
  GMs see a locked-window icon; players see a closed window and cannot open it.
- Window presets include native Foundry lock/unlock/test sounds: wooden latches
  for wood and shutters, metal hardware for modern windows.

## 0.7.0

- Added Window to Door Configuration, with distinct open/closed control icons
  and two states. Uses a regular v11 door plus the `isWindow` module flag;
  native wall restrictions, permissions and animation settings still apply.
- The Window wall tool now creates an interactive window automatically, keeping
  Foundry's default window sight/light thresholds. Existing walls are unchanged.
- Added wooden window, creaky wooden shutter and modern window sound presets,
  with separate opening and closing clips. Credits are in `sounds/LICENSES.md`.
- Added a GM-only lightbulb toggle in the Walls toolbar. It changes the animation
  Light checkbox (`refractLight`) on all doors, secret doors and windows in the
  viewed scene in one batch. It does not change wall sight/light restrictions.
  When settings are mixed the button is inactive; clicking enables all.
- Restored Foundry's native resize handle in Wall Configuration.

## 0.6.20

- Swapped the opening-direction behavior behind `Обычное` and `Обратное`
  without renaming the options. `Обычное` now uses the previous reverse-side
  opening direction.

## 0.6.19

- Temporary light-refraction walls no longer inherit Wall Height's degenerate
  `0-0` bounds from ordinary doors. Their shadows now block light at every
  viewing height, while real Levels ranges continue to be copied unchanged.

## 0.6.18

- Doors on ordinary scenes remain visible to players and token vision when
  Levels is disabled or the wall only has Wall Height's degenerate `0-0`
  bounds. Real Levels ranges such as `0-10` and `10-20` keep their existing
  floor visibility and render elevation behavior.

## 0.6.17

- Mirrored swing-door textures now keep a matching hinge side. When `Flip`
  moves the handle to the opposite side, the swing origin moves to the opposite
  end of the wall segment instead of opening from the handle side. This applies
  to single and double swing doors while preserving the visual texture mirror.

## 0.6.16

- Door artwork now renders slightly above the wall's lower Levels elevation
  while keeping the wall, click control, and light-refraction geometry on the
  original wall. This keeps doors on ranges like `10-20` visible above same-level
  floor tiles without putting them above higher-elevation roof or wall art.
- Levels visibility now uses range overlap instead of requiring the door range
  to be fully contained in the selected UI range. This avoids boundary issues at
  exact split points such as `0-10` and `10-20`.

## 0.6.15

- When the Levels UI is open for a GM, animated door texture visibility now
  follows the currently selected Levels range before considering selected
  tokens or active vision sources. This prevents doors placed on higher levels
  from disappearing just because a token or vision source is still on elevation
  0.

## 0.6.14

- Wall create/update/delete hooks are now scoped to the currently rendered
  Scene, including async texture-load completion. Animated door textures from
  other maps no longer appear on the active map, even when wall IDs overlap or
  a scene changes while a texture is loading.
- Added Levels and Wall Height range handling for animated door artwork and
  temporary light-refraction walls. Door textures follow the wall's configured
  height range instead of always behaving like zero-elevation artwork, and their
  visibility updates when the Levels UI, perspective token, or token elevation
  changes.

## 0.6.13

- Closing doors no longer temporarily set the real wall's `sight` and `light`
  restrictions to `None`. Foundry blocks vision and light immediately according
  to the wall settings as soon as the door closes, unless those settings are
  intentionally set to `None`.
- Legacy cleanup for old restore flags remains, so walls affected by older
  builds can still be repaired on scene load.

## 0.6.12

- Added a fail-safe restore for the real wall's `sight` and `light`
  restrictions after closing-door light refraction. If Foundry drops or delays
  the normal animation cleanup, the wall no longer remains stuck as
  `None/None`, so players should not see through a closed door.

## 0.6.11

- Secret doors now keep their animated door texture visible to players while
  still relying on Foundry's native secret-door behavior for the hidden wall and
  door-control icon. The module's artwork remains non-interactive.

## 0.6.10

- Replaced the huge city metal gate preset with the user-provided
  `254762661_nw_prev.m4a` audio file, bundled as
  `sounds/huge-city-metal-gate.m4a`.

## 0.6.9

- Replaced the huge city metal gate preset with an original medieval-style
  portcullis/city-gate WAV. It no longer uses the modern industrial sliding
  door sound.
- Added per-door visual texture offsets: `offsetX` and `offsetY`, in scene
  pixels. These move only the animated door artwork; the Foundry Wall document,
  clickable door control, secret-door state, and light-refraction wall remain
  anchored to the original wall coordinates.

## 0.6.8

- Door artwork now renders in Foundry's primary canvas group instead of inside
  the Walls layer. Foreground images, roof tiles, and wall-art tiles can now
  occlude animated door textures by normal Foundry elevation/sort rules, so
  door textures no longer draw through higher wall art.
- Door artwork keeps a low primary sort value at its wall elevation. It stays
  above the scene background but below same-elevation tiles with normal tile
  sort values.
- Keeps the 0.6.7 native `doorSound` registration for the bundled sound
  presets.

## 0.6.7

- Registers the five bundled door sounds as standard Foundry `doorSound`
  choices, so they appear in the native Wall Configuration sound dropdown and
  work with Foundry's built-in preview button.
- Removed the separate module-specific sound selector from the animated-door
  fieldset. Door sounds now use the same field as every other Foundry door
  sound preset.
- Kept legacy module sound flags harmlessly ignored; existing animation,
  texture, secret-door, and light-refraction settings are not reset.

## 0.6.6

- Reverted the 0.6.5 vertical texture stretching. Door textures are again only
  fitted down to the grid height when they are too tall; they are not enlarged
  to wall-height or levels data.
- Keeps wall geometry rebuilds, but elevation/height flags are now used only for
  door texture sorting, not for sprite scaling.
- Door sounds now use the module socket with local playback fallback instead of
  relying only on `AudioHelper.play(..., true)`, so selected presets should play
  for connected clients more reliably.
- Sound playback is restricted to bundled preset paths.

## 0.6.5

- Secret doors now use the same animated-door path as normal doors. Saving a
  secret door no longer disables or clears the module's door flags.
- Door textures now scale to the wall's visual height. Native scenes use the
  grid size; wall-height/levels-style elevation flags are used when present.
- Rebuilds the door overlay when wall geometry changes, so moved or resized
  walls no longer keep stale texture dimensions.
- Added bundled door sound presets: heavy wooden sliding door, heavy stone
  sliding door, heavy metal sliding door, heavy prison cell door, and huge city
  metal gate. Sounds are off by default per door.
- Bundled sound source attribution is in `sounds/LICENSES.md`.

## 0.6.4

- Added a real requestAnimationFrame frame monitor for light refraction. The
  module now reacts to actual client FPS drops instead of only measuring Wall
  document update latency.
- Rebalanced the default light-wall cadence to a smoother-but-safer target of
  roughly 16 light positions for a 500 ms door animation.
- Adaptive throttling now starts backing off when frames repeatedly exceed the
  smooth-frame budget, so scenes dropping toward the 30-40 FPS range reduce Wall
  update pressure automatically.
- Recovery is intentionally slower than slowdown, preventing rapid interval
  oscillation while a door is moving.

## 0.6.3

- Rebalanced light refraction toward smoothness again. Standard 500 ms door
  animations now target roughly 18 light-wall positions instead of the visibly
  stepped 0.6.2 cadence.
- Made adaptive throttling less abrupt: normal overload now needs repeated slow
  updates before the interval backs off, while severe stalls still trigger a
  protective slowdown.
- Shortened predictive light sampling so shadows no longer jump unnaturally far
  ahead of the visible door texture.
- Kept pending-coordinate coalescing and duplicate perception-refresh removal
  from 0.6.2, so the smoother cadence still avoids stale update backlogs.

## 0.6.2

- Reduced the default temporary light-wall cadence to a player-safer 48-130 ms
  range while keeping the visible door texture animation on requestAnimationFrame.
- Added adaptive light-wall pacing. If Foundry wall updates or the client event
  loop start taking too long, the module backs off automatically instead of
  forcing the scene to recalculate lighting too often.
- Coalesced pending light-wall coordinates now drain on the same adaptive
  cadence, so slow scenes do not immediately start another heavy wall update as
  soon as the previous one finishes.
- Keeps predictive light sampling so the shadow still follows fast 500 ms door
  swings without needing high-frequency Wall document updates.
- Removed duplicate explicit perception refreshes from normal door open/close
  cleanup. Foundry already queues lighting and vision recalculation for Wall
  create/update/delete operations; the manual refresh remains only for old
  temporary-wall cleanup.

## 0.6.1

- Removed the 0.6.0 virtual quadtree light-wall path because it could freeze the
  Foundry canvas while UI controls still responded.
- Restored the stable temporary Wall document light-refraction workflow.
- Kept latest-coordinate coalescing while a previous wall update is still in
  flight, so the module avoids building a backlog of stale movement updates.
- Uses a conservative 30-60 ms light-wall cadence with adaptive lead sampling to
  reduce texture/shadow lag without returning to unsafe local quadtree mutation.

## 0.6.0

- Reworked light refraction to use local virtual light walls registered in the
  Foundry wall quadtree instead of creating and moving temporary Wall documents.
- Light-wall movement no longer sends per-step scene document updates or socket
  traffic; each client computes the animated blocker locally.
- Closing doors now locally relax the real wall's light/sight restriction during
  the animation and restore it at the end, so light fades with the moving
  virtual wall without mutating the world document.
- Virtual walls maintain nearby intersection data against existing walls and
  scene bounds, then clean those intersections when they move or are removed.
- Kept cleanup for temporary Wall documents and restore flags left behind by
  older 0.4-0.5 builds.

## 0.5.4

- Synced temporary light-wall sampling to the same animation timeline used by
  the visible door texture.
- Removed update-response latency from the light animation timer. The timer now
  keeps moving at its target cadence while Foundry document updates are sent in
  order.
- Collapses queued light-wall movement updates to the newest coordinates when a
  previous Foundry wall update is still in flight.
- Adds adaptive lead compensation based on measured wall-update latency so fast
  500 ms door swings keep the shadow closer to the texture.
- Increased the target light-wall movement density to 24-45 ms steps.

## 0.5.3

- Made light refraction updates denser again while keeping the stable
  document-backed temporary wall workflow.
- Removed forced lighting and vision refresh calls from every intermediate
  light-wall movement step; Foundry's own wall update pipeline now batches the
  required perception refresh.
- Started the first temporary light-wall movement update immediately after the
  wall documents are available, so light motion stays aligned with the visible
  door animation instead of jumping after the first interval.
- Skipped unchanged rounded wall coordinates to avoid redundant scene updates.
- Removed the unused local quadtree light-wall experiment from the package.

## 0.5.2

- Disabled the local quadtree light-wall animation path because it could freeze
  the Foundry canvas on heavy scenes.
- Restored the stable document-backed temporary light-wall workflow.
- Limited light-wall movement updates to 45-90 ms steps to avoid canvas stalls
  while keeping door texture animation smooth.

## 0.5.1

- Prevented client freezes by throttling expensive Foundry lighting/vision
  recomputation during light refraction.
- Removed per-frame wall intersection rebuilds for local temporary light walls.
- Kept visual door movement on `requestAnimationFrame` while limiting heavy
  perception updates to a safe cadence.

## 0.5.0

- Reworked light refraction to use local client-side temporary walls in the
  Foundry wall quadtree instead of creating and updating Wall documents.
- Light refraction now runs independently on every connected client.
- Closing doors temporarily relax their real light/sight restriction locally
  while the animated temporary wall moves into place, then restore it.
- Removed per-frame scene database writes from the animation path.

## 0.4.0

- Renamed the package folder and manifest id to `universal-animated-doors`.
- Renamed the displayed module title to `Universal Animated Doors`.
- Increased temporary light-wall update frequency for smoother light refraction.
- Added smooth light disappearance while doors close.
- Restores a real wall's original `sight` and `light` values after closing.
- Cleans up temporary light walls and unfinished closing restore flags on scene load.
