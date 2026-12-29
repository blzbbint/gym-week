# Gym week

A free gym plan maker for beginners, women and men. Answer five questions (body, goal, focus muscles, days a week, body weight) and get a weekly plan with exercises, sets, reps, rest and a careful starting weight for each exercise. All 58 exercises are interactive 3D scenes: turn them, scrub them, see the working muscle in red and the parts you touch in blue. In Mongolian (default) and English.

Plain HTML, CSS and JavaScript modules. No build step, no accounts, no server.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. It needs a local server, because browsers block modules when `index.html` is opened directly.

## Files

| File | What it holds |
|---|---|
| `plan.js` | The plan maker: goals, splits, which exercises can fill each place, starting weights. |
| `moves.js`, `moves-mn.js` | The exercises in English and Mongolian. |
| `lang.js` | Every other text in both languages, and English for the page text. |
| `index.html` | Page layout and the Mongolian page text. |
| `gym.js`, `gym-upper.js`, `gym-lower.js`, `gym-cardio.js` | The 3D scenes: pose at each moment, machine, camera and labels. |
| `kit.js` | Machine parts: pads, weight stacks, cables, dumbbells. |
| `surface.js` | Materials from photo textures (rubber floor, vinyl, worn metal, cloth), soft shadows, and the gym hall around the athlete. |
| `film.js` | What a camera adds: contact shade, lamp glow, haze, film colours, grain. |
| `athlete.js` | Loads a body, draws skin, cloth and muscles, and solves poses from hand and foot targets. |
| `stage.js` | Lamps, camera and labels. One WebGL renderer serves every card. |
| `app.js` | Setup, plan, library, set ticks, rest timer and weights. |
| `assets/female.json`, `assets/male.json` | The body meshes, made by `tools/build_body.py`. |
| `assets/tex` | Photo textures, skin, shoes, hair and the gym hall. |
| `assets/stills/f`, `assets/stills/m` | Pictures shown while 3D loads, in lists, or if a device can't run it. |

On a slow phone the 3D gives up some sharpness first, then contact shade and lamp glow. If WebGL is missing, the pictures stay.

Answers, weights and ticked sets stay in the visitor's browser (`localStorage`). Nothing is sent anywhere.

## How the plan is made

- 2 or 3 days: full body. 4 days: upper and lower body, twice each. 5 days: the same plus one lighter day.
- Every big muscle group comes up at least twice a week, as the [ACSM](https://acsm.org/resistance-training-guideline/) advises.
- A focus muscle gets one more exercise on two days, near the start, and one more set.
- Losing weight adds 20 minutes of cardio and shorter rests. Getting stronger means fewer reps and longer rests.
- Women and men get the same exercises for the same answers.

## Where the starting weights come from

`load` in `moves.js` holds what a new lifter can usually do once, for a 75 kg man and a 60 kg woman. Most numbers are the "Beginner" level from [Strength Level](https://strengthlevel.com/strength-standards). It is user-submitted data, not a study. `plan.js` takes 55% of it and scales it to body weight. Leg press, hack squat, incline press and high row start with no plates, and the Smith machine starts with the empty bar.

These have no good source, so they are estimates: `pallof`, `kick`, `sumo`, `sdip`, the woman's number for `rear`, `ohtri` and `abm`, and the share of help for `pull` and `dip`.

## Languages

The site opens in Mongolian. The МН / EN switch is at the top, and the choice is remembered in the browser. To send a link that opens in English, add `?lang=en`:

```
https://blzbbint.github.io/gym-week/?lang=en
```

Links to one page: `#exercises`, `#basics`, `#ex-lat` (any exercise id from `moves.js`).

## After any change

```sh
node tools/check_lang.mjs   # is every exercise and text complete in both languages?
node tools/stamp.mjs        # gives the files a new version
```

Always run the second one before you push. Without it, visitors can get the new page with old scripts from their browser's cache for a few minutes.

## Rebuild the 3D assets

Only needed to change a body, a texture, the hall or a scene's picture. Each script says at the top what it reads.

```sh
git clone --depth 1 https://github.com/makehumancommunity/makehuman
npm pack ara3d-data @pmndrs/assets aframe-enviropacks fitout-assets      # unpack each one
pip install numpy scipy scikit-image fast-simplification pillow playwright
python3 tools/build_body.py makehuman/makehuman/data ara3d-data/package/assets assets female     # then male
python3 tools/build_textures.py <textures folder> assets/tex
python3 -m http.server 8101 &
python3 tools/build_room.py hall.npy       # hdri/hall.exr from @pmndrs/assets, saved as a float32 array
python3 tools/build_stills.py female 0 1   # then male
```

## Credits

- First exercises: [glutes and hamstrings](https://www.youtube.com/shorts/i58lU4-nntk) (Calisthenics For Beginners), [hip thrust machine](https://www.youtube.com/shorts/e7_zkMK53AU) (Sarahndorough), [back workout](https://www.youtube.com/watch?v=jmAKeW0Wssc) (MDJ FITNESS). The rest were added.
- Bodies, skin, hair, shoes: [MakeHuman](https://github.com/makehumancommunity/makehuman) and its community, CC0. The shoe photo's maker's marks are painted out.
- Photo textures: [Poly Haven](https://polyhaven.com) (gym hall light, leather), [ambientCG](https://ambientcg.com) (cloth, metal), [pmndrs/assets](https://github.com/pmndrs/assets) (folds and weave). All CC0.
- 3D library: [three.js](https://threejs.org) r180, MIT. See `vendor/three-LICENSE.txt`.

General fitness information, not medical advice. Not checked by a trainer.
