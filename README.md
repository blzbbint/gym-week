# Gym week

A 7-day beginner gym plan for back, glutes and waist. Every exercise has an animated figure, setup steps, sets and reps, tap-to-tick sets and a weight log.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works.

## Files

| File | What it holds |
|---|---|
| `plan.js` | Days, exercises, sets, reps and text. Edit this to change the plan. |
| `figure.js` | The animated figure and machines. Each exercise is a start pose and a finish pose. |
| `app.js` | Day switching, animation player, ticked sets and weight log. |
| `styles.css` | Layout, light and dark colours. |

Weights and ticked sets stay in the visitor's browser (`localStorage`). Nothing is sent anywhere.

## Sources

Exercises come from three videos: [glutes and hamstrings](https://www.youtube.com/shorts/i58lU4-nntk) (Calisthenics For Beginners), [hip thrust machine](https://www.youtube.com/shorts/e7_zkMK53AU) (Sarahndorough) and [back workout](https://www.youtube.com/watch?v=jmAKeW0Wssc) (MDJ FITNESS). The core exercises, weekly order, hip thrust sets and lighter first two weeks were added. Illustrations are original.

General fitness information, not medical advice.
