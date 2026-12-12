# GymWeb

A personal week of training and meals, animated exercise demos, recipes with the numbers worked out, and a BMI calculator.
React (Vite) with Firebase Auth and Realtime Database. No API keys are needed.

## Run it

```
npm ci
npm start
```

The app opens at http://localhost:3000.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Development server |
| `npm run build` | Production build in `build/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the tests |
| `npm run lint` | Run ESLint |

## Structure

| Folder | Contents |
|---|---|
| `src/pages` | One component per route |
| `src/components` | Shared components |
| `src/context` | Signed-in user and their saved items |
| `src/data` | Exercises, ingredients, recipes and muscle groups |
| `src/lib` | Filtering, nutrition, meal plans, BMI and Firebase |
| `scripts` | Rebuilds the data files (see `buildData.mjs`) |

## Data

- **Exercises:** text from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense).
  Its photos are not used because their licence is unknown; the muscle diagrams are original.
- **Demos:** animated in `src/data/movements.js`, drawn by `src/lib/figure.js`. Each movement lists the
  exact exercises it fits; the tests check limb lengths, reach and names.
- **Nutrition:** [USDA FoodData Central](https://fdc.nal.usda.gov/) SR Legacy (CC0).
- **Recipes:** in `src/data/recipes.js`. Nutrition, diets and allergens are calculated from the
  ingredients, so to add an ingredient put it in `scripts/ingredients.json` and rebuild.

## Plans

`src/lib/weekPlan.js` turns a profile into a week, using rules only:

- **Targets** (`targets.js`): Mifflin-St Jeor energy, activity, goal, and safe lower limits.
- **Training** (`workoutPlan.js`): curated exercises in `src/data/planExercises.js`, filtered by equipment,
  experience and sore areas.
- **Meals** (`mealPlan.js`): recipes filtered by diet and allergens, portioned to the targets.

Nobody under 18, or who says they need medical advice, gets a plan.

Weekly check-ins on the Progress page (`src/lib/progress.js`) adjust the plan in small, capped steps: up to
±300 kcal from the weight trend over at least 12 days, and one set more or less from how training felt. People
can swap any exercise or meal on My plan for another that passes the same filters (`src/lib/swap.js`). Profiles and plans are stored at
`users/{uid}/profile` and `users/{uid}/plan`.

## AI planning

"Tailor with AI" on the plan page calls the `tailorPlan` Firebase Function (`functions/`). It sends the
person's profile answers and notes (never their name or email) to Claude (`claude-opus-5-5`), which picks
exercises and recipes **by id from lists the rules have already filtered**. `src/lib/aiPlan.js` then checks
every answer: allowed ids only, the right number of sessions and exercises, sensible sets, reps and rest,
and meals within 10% of the calorie target once code has sized the portions. Any part that fails falls back to
the rules plan. Only people who tick the consent box can use it, at most 5 times a day each.

### Set it up

1. In the Firebase console, move the project to the **Blaze** (pay as you go) plan and set a budget alert.
2. Create an API key in the [Claude Console](https://platform.claude.com/), and set a monthly spend limit there.
3. From this folder:

   ```
   npm install -g firebase-tools
   firebase login
   npm --prefix functions install
   firebase functions:secrets:set ANTHROPIC_API_KEY
   firebase deploy --only functions
   ```

   The secrets command asks for the key, so it never goes into a file or the code.
4. Deploy the database rules too (`firebase deploy --only database`) after comparing them with your live
   rules. They stop people writing the usage counter at `aiUsage/`.

Each tailored plan costs roughly US$0.05 to $0.15 in Claude usage (estimated, not yet measured).

## Continuous integration

`.github/workflows/ci.yml` (at the repository root) installs, lints, tests and builds the app and the function
on every push and pull request.
