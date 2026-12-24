# The Broken String

A 50-second wordless film in the **Ukiyo-e** style from [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar), made entirely in code.

On a sunlit spring morning at Cedar Pier, a child flies a bright beni-red diamond kite against a Prussian-blue bokashi sky. When three escalating coastal gusts snap the taut string into sudden *ma* silence, the red kite breaks straight out past the print's double ink border onto the tan silk mounting scroll—riding an unrolling handscroll through a raging bamboo squall and a dusk harbour watchtower before returning from above the border into a winter alternate impression of the very same Cedar Pier key block. As snowfall washes the woodblock ink back to warm bare washi, only the crimson kite remains, stamping down into the artist's red seal.

- `The Broken String.mp4`: the finished film (1920×1080, 24 fps, −14 LUFS)
- `poster.jpg`: key-art woodblock still
- `index.html`, `main.js`, `prints.js`, `motifs.js`, `print.js`, `story.js`: deterministic Canvas 2D woodblock print & handscroll engine
- `score.py`: original Japanese score (physically modelled shamisen & koto + CC0 shakuhachi, taiko, hyōshigi, and small temple bell)
- `mix.py`: procedural material foley & master mix with two enforced *ma* silences
- `events.json`: sound and timing cues exported from the film page
- `TREATMENT.md`: director's treatment, shot list, cue map, and sound design table
- `CREDITS`: asset licences (CC0 1.0 & SIL OFL 1.1)
- `build.sh`: one-command rebuild script

## Rebuild

From a [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) checkout with `setup.sh deps music` installed:

```sh
LIB=/path/to/lemo-opuscar sh build.sh
```
