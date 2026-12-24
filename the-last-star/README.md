# The Last Star

A 42-second film in the **Neon Tubes** style from [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar), made entirely in code.

It's Christmas Eve and raining. One by one, the neon signs on a wet street strike on: OPEN, a bell, a candy cane, a snowflake, NOEL, a tree. Then the star on the tree flickers, cracks and goes dark. A small turquoise neon bird picks up a spark and hops from sign to sign, up to the top of the tree. The star strikes again, the street plays *Deck the Halls*, and the signs switch off one at a time until only the star is left, reflected in the puddles.

- `The Last Star.mp4`: the finished film (1920×1080, 30 fps)
- `index.html`: the film page; `window.render(t)` draws each frame (canvas 2D)
- `audio.py`: the score and neon sound effects, generated from `events.json`
- `events.json`: sound cues exported from the page

Rebuild (from a Lemo-Opuscar checkout):
```sh
node core/render/events.mjs <this folder>
node core/render/video.mjs <this folder> --fps 30 --out video.mp4
.venv/bin/python <this folder>/audio.py <this folder>/events.json mix.wav
ffmpeg -i video.mp4 -i mix.wav -c:v copy -c:a aac -af loudnorm=I=-14:TP=-1.2 "The Last Star.mp4"
```
