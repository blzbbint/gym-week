# Gym week

A 7-day beginner gym plan for back, glutes and waist. Every exercise is an interactive 3D scene: turn it, scrub it, and see the working muscle in red and the parts you touch in blue. Includes tap-to-tick sets and a weight log.

Plain HTML, CSS and JavaScript modules. No build step.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. It needs a local server, because browsers block modules when `index.html` is opened directly.

## Files

| File | What it holds |
|---|---|
| `plan.js` | Days, exercises, sets, reps and text. Edit this to change the plan. |
| `gym.js` | The 16 movements (pose at each moment), the machines, camera angles and labels. |
| `athlete.js` | Loads the body, colours clothing and muscles, and solves poses from hand and foot targets. |
| `stage.js` | Lighting and rendering. One WebGL renderer serves every card. |
| `app.js` | Page, players, ticked sets and weight log. |
| `assets/body.json` | The body mesh, made by `tools/build_body.py`. |
| `assets/stills/` | Pictures shown while 3D loads, or if a device can't run it. |

Weights and ticked sets stay in the visitor's browser (`localStorage`). Nothing is sent anywhere.

## Rebuild the body

```sh
git clone --depth 1 https://github.com/makehumancommunity/makehuman
pip install numpy scipy scikit-image fast-simplification
python3 tools/build_body.py makehuman/makehuman/data assets
```

## Credits

- Exercises: [glutes and hamstrings](https://www.youtube.com/shorts/i58lU4-nntk) (Calisthenics For Beginners), [hip thrust machine](https://www.youtube.com/shorts/e7_zkMK53AU) (Sarahndorough), [back workout](https://www.youtube.com/watch?v=jmAKeW0Wssc) (MDJ FITNESS). The core exercises, weekly order, hip thrust sets and lighter first two weeks were added.
- Body: [MakeHuman](https://github.com/makehumancommunity/makehuman) assets, CC0.
- 3D library: [three.js](https://threejs.org) r180, MIT. See `vendor/three-LICENSE.txt`.

General fitness information, not medical advice.
