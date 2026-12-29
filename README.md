# Gym week

A 7-day beginner gym plan for back, glutes and waist. Every exercise is an interactive 3D scene: turn it, scrub it, and see the working muscle in red and the parts you touch in blue. Includes tap-to-tick sets and a weight log. In Mongolian (default) and English.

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
| `lang.js` | Mongolian for the exercises and days, English for the page text, and all button text. |
| `index.html` | Page layout and the Mongolian page text. |
| `gym.js` | The 19 movements (pose at each moment), the machines, camera angles and labels. |
| `athlete.js` | Loads the body, colours clothing and muscles, and solves poses from hand and foot targets. |
| `stage.js` | Lighting and rendering. One WebGL renderer serves every card. |
| `app.js` | Page, players, ticked sets and weight log. |
| `assets/body.json` | The body mesh, made by `tools/build_body.py`. |
| `assets/stills/` | Pictures shown while 3D loads, or if a device can't run it. |

Weights and ticked sets stay in the visitor's browser (`localStorage`). Nothing is sent anywhere.

## Languages

The site opens in Mongolian. The МН / EN switch is at the top of the page, and the choice is remembered in the browser. To send someone a link that opens in English, add `?lang=en`:

```
https://blzbbint.github.io/gym-week/?lang=en
```

## After any change

```sh
node tools/check_lang.mjs   # is every text in both languages?
node tools/stamp.mjs        # gives the files a new version
```

Always run the second one before you push. Without it, visitors can get the new page with old scripts from their browser's cache for a few minutes, which breaks things like the language switch.

## Rebuild the body

```sh
git clone --depth 1 https://github.com/makehumancommunity/makehuman
pip install numpy scipy scikit-image fast-simplification
python3 tools/build_body.py makehuman/makehuman/data assets
```

## Credits

- Exercises: [glutes and hamstrings](https://www.youtube.com/shorts/i58lU4-nntk) (Calisthenics For Beginners), [hip thrust machine](https://www.youtube.com/shorts/e7_zkMK53AU) (Sarahndorough), [back workout](https://www.youtube.com/watch?v=jmAKeW0Wssc) (MDJ FITNESS). The leg press, chest press, core exercises, weekly order, hip thrust sets and lighter first two weeks were added.
- Body: [MakeHuman](https://github.com/makehumancommunity/makehuman) assets, CC0.
- 3D library: [three.js](https://threejs.org) r180, MIT. See `vendor/three-LICENSE.txt`.

General fitness information, not medical advice.
