# Door Sound Sources

## Revised window recordings in 0.7.5

Eight `window-v5-*.ogg` files replace four presets. Creaky wood remains v4.
Each cue is a consecutive excerpt, converted to mono, high/low-pass filtered,
given 8 ms entrance and 75 ms exit fades and peak-normalized to about -4 dBFS.
Some excerpts are time-scaled without changing pitch. No author endorses this
module. Times refer to the Freesound high-quality MP3 previews.

- Ordinary wood: "Sliding_Wooden_Cabinet_Door_2 (of 2)" by Rudmer_Rotteveel.
  https://freesound.org/people/Rudmer_Rotteveel/sounds/364103/
  CC0: https://creativecommons.org/publicdomain/zero/1.0/
  Open: 0-1.32 s, original tempo; close: 3.48-5.28 s, 1.25x tempo.
- Heavy wood: "Sliding wooden shutter with a clunk.wav" by ross_sinc.
  https://freesound.org/people/ross_sinc/sounds/444793/
  CC0: https://creativecommons.org/publicdomain/zero/1.0/
  Open: 9.21-10.77 s, original tempo; close: 11.06-12.70 s, 1.05x tempo.
- Metal: "Window open close" by copyc4t.
  https://freesound.org/people/copyc4t/sounds/799448/
  CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
  Open: 0.30-1.30 s, 0.90x tempo; close: 1.52-2.249 s, 0.85x tempo.
- Modern: "WindowOpenClose.wav" by maaaks.
  https://freesound.org/people/maaaks/sounds/521157/
  CC0: https://creativecommons.org/publicdomain/zero/1.0/
  Open: 0.09-1.42 s, original tempo; close: 5.08-6.75 s, 1.10x tempo.

The wooden labels describe intended sound-design roles, not the type of window
in the recording. Lock/unlock/test references and older direct-path assets remain.

## Five window sets in 0.7.4

Ten `window-v4-*-open.ogg` / `window-v4-*-close.ogg` files replace the current
menu presets. They are layered, trimmed edits with material-specific high/low-pass
filtering, pitch/time changes, edge fades, mild compression and peak normalization.
No source author endorses the module. Earlier files remain for direct-path compatibility.

- `creaky`: Garuda1982 (CC BY 4.0) and IENBA (CC0), credited under 0.7.2 below.
  Opening uses a latch at 0.94-1.13 s and a hinge at 0.82-1.65 s; closing uses
  hinge 5.56-6.21 s and wooden impact 8.72-8.98 s.
- `wood`: Garuda1982 (CC BY 4.0), credited under 0.7.2 below.
  Opening: 0.94-1.24 and 1.59-1.95 s; closing: 8.08-8.53 and 8.72-9.07 s.
- `heavy`: Vrymaa (CC0), credited under 0.7.2 below.
  Opening: 0.29-0.53, 5.50-6.14 and 7.07-7.30 s; closing: 8.05-8.60,
  15.49-15.83 and 19.77-20.02 s. Lowered pitch and 2800 Hz low-pass for a heavier body.
- `metal`: Mixkit "Metallic door sliding" (1534) and "Prison metal door close"
  (201), credited with their license below. Opening layers slide 0.37-1.20 s
  with latch 0.17-0.37 s; closing layers slide 1.22-1.76 s with impact 0.16-0.82 s.
- `modern`: "Window with handle (open & close)", Sound #497030 by Phil Strahl
  (PixelProphecy), CC BY 4.0. https://freesound.org/people/PixelProphecy/sounds/497030/
  https://creativecommons.org/licenses/by/4.0/
  Opening: 0.13-0.64 and 1.82-2.15 s; closing: 5.51-6.10, 8.04-8.35 and 9.36-9.68 s.

Wooden sets use native Foundry `woodBasic` lock/unlock/test sounds; metal and
modern sets use native `metal`. Core audio is referenced, not redistributed.

## Short game cues in 0.7.3

`window-game-*.ogg` are layered edits of the three recordings credited in 0.7.2
below. All original attribution and license links apply. These edits combine
short transient/hinge excerpts, change pitch and timing, filter at 100-5800 Hz,
apply edge fades and gentle compression, and normalize peaks near -3.5 dBFS.
They have no added reverberation. Source excerpt times and layer placement:

| Output | Sources and excerpts (seconds); placement |
| --- | --- |
| casement-open | Garuda1982 0.94-1.14 at 0; IENBA 0.83-1.14 at 0.10 |
| casement-close | Garuda1982 8.32-8.53 at 0; 8.72-8.99 at 0.12 |
| oak-shutters-open | Vrymaa 0.29-0.51 at 0; 0.93-1.14 at 0.13; IENBA 1.25-1.56 at 0.15 |
| oak-shutters-close | IENBA 5.65-5.88 at 0; Vrymaa 2.31-2.56 at 0.10; 6.45-6.70 at 0.21 |
| ironbound-open | IENBA 4.12-4.40 at 0; 0.83-1.20 at 0.12 |
| ironbound-close | IENBA 5.65-5.90 at 0; Vrymaa 15.49-15.75 at 0.16; IENBA 4.12-4.40 at 0.18 |

The two casement cues include Garuda1982's CC BY 4.0 material; the other four
use CC0 material. Descriptive preset names indicate intended fantasy use.

## Medieval window replacements in 0.7.2

The names describe fantasy sound-design roles, not historical provenance or
verified wood species. Opening and closing use separate recorded actions.
All files use mono Ogg Vorbis, 75 Hz high-pass / 6500 Hz low-pass filtering,
12 ms entrance / 60 ms exit fades and normalization to approximately -4 dBFS.
Source times refer to Freesound high-quality MP3 previews. No author endorses
this module. The earlier audio files below are retained for direct-path compatibility.

- `window-casement-open.ogg` / `window-casement-close.ogg`:
  "open close small old wooden window sound effect" by Garuda1982.
  https://freesound.org/people/Garuda1982/sounds/564662/
  CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
  Opening: 0.65-2.30 s; closing: 8.02-10.65 s. Trimmed, filtered and normalized.
- `window-oak-shutters-open.ogg` / `window-oak-shutters-close.ogg`:
  "Cupboard - Shutters, open close" by Vrymaa.
  https://freesound.org/people/Vrymaa/sounds/735344/
  CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/
  Opening: 0-2.05 s; closing: 2.28-3.40 s. Playback rate/pitch scaled to 94%,
  trimmed, filtered and normalized.
- `window-ironbound-open.ogg` / `window-ironbound-close.ogg`:
  "Door Creak" by IENBA (Animation and Video Games students, National School
  of Arts of Uruguay, Sound Design Workshop 2021).
  https://freesound.org/people/IENBA/sounds/607912/
  CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/
  Opening: 0.42-3.02 s; closing: creak 5.45-6.40 s followed by clunk 4.02-4.64 s.
  Closing was edited to finish on the impact. Playback rate/pitch scaled to 78%,
  trimmed, filtered and normalized.

All current window presets reference native Foundry `woodBasic` lock/unlock/test
sounds. Those core assets are not redistributed.

## Window locking in 0.7.1

Lock, unlock and locked-test interactions reference the installed Foundry v11
core presets `woodBasic` (wooden windows and shutters) and `metal` (modern
windows). These core assets are not copied or redistributed with the module.

## Window sounds added in 0.7.0

The window clips were trimmed from the following recordings, high-pass filtered
at 70 Hz, faded at their edges and encoded as Ogg Vorbis. Authors do not endorse
this module. Times below refer to the downloaded high-quality MP3 previews.
The quiet shutter opening clip also has a 12 dB gain adjustment.

- `window-wood-open.ogg` (0.45-2.05 s), `window-wood-close.ogg` (4.85-6.60 s):
  "Old window open & close" by xkeril, CC0 1.0.
  https://freesound.org/people/xkeril/sounds/757653/
  https://creativecommons.org/publicdomain/zero/1.0/
- `window-shutters-open.ogg` (2.65-4.35 s), `window-shutters-close.ogg` (9.25-11.20 s):
  "Pivoting Shutters Opening and Closing .wav" by ross_sinc, CC0 1.0.
  https://freesound.org/people/ross_sinc/sounds/444799/
  https://creativecommons.org/publicdomain/zero/1.0/
- `window-modern-open.ogg` (0-2.25 s), `window-modern-close.ogg` (5.48-9.93 s):
  "Window with handle (open & close)", Sound #497030 by Phil Strahl (PixelProphecy).
  https://freesound.org/people/PixelProphecy/sounds/497030/
  Licensed under Creative Commons Attribution 4.0 International:
  https://creativecommons.org/licenses/by/4.0/

## Existing door sounds

The bundled door sound presets are downloaded from Mixkit Sound Effects and are
included under the Mixkit Sound Effects Free License:

https://mixkit.co/license/

Sources:

- `heavy-wooden-sliding-door.wav` - Mixkit "Wooden long sliding door", SFX 191
  https://assets.mixkit.co/active_storage/sfx/191/191.wav
- `heavy-stone-sliding-door.wav` - Mixkit "Magical stone slide", SFX 1528
  https://assets.mixkit.co/active_storage/sfx/1528/1528.wav
- `heavy-metal-sliding-door.wav` - Mixkit "Metallic door sliding", SFX 1534
  https://assets.mixkit.co/active_storage/sfx/1534/1534.wav
- `heavy-prison-cell-door.wav` - Mixkit "Prison metal door close", SFX 201
  https://assets.mixkit.co/active_storage/sfx/201/201.wav
- `huge-city-metal-gate.m4a` - user-provided city gate sound, copied from
  `254762661_nw_prev.m4a` for this module build.
