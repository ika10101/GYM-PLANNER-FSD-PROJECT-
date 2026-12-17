# The Fit Journal

**The Fit Journal** is a gym planner web app. It helps you plan your training week, learn
exercises with photo demos, log your workouts, track your progress and work out your daily
calorie and macro targets, all in one place.

It is a full-stack project built with plain **HTML, CSS and JavaScript**: the front end is a
single-page app and the back end is a set of **Vercel serverless functions**. It uses no
frameworks and no npm packages.

---

## What it does

### Dashboard
A quick look at your week: today's planned workout, how many workouts you've done compared with
your plan, your weekly streak, total training volume, current body weight and your most recent
sessions.

### Planner
A 7-day workout plan.
- **Generate a plan:** choose your goal (strength, muscle, fat loss or general fitness), how many
  days a week you can train, your experience level and the equipment you have (full gym, home
  dumbbells and kettlebells, or bodyweight only). The server then builds a balanced split, such
  as full body, upper/lower or push/pull/legs.
- **Edit it yourself:** add, remove and reorder exercises, and change sets and reps for any day.

### Exercises
A library of **74 exercises** for every muscle group. Each one has:
- a **photo demo** of real people (women and men) that loops from the start to the finish
  position; click it to pause,
- short how-to instructions,
- tags for muscle, equipment and difficulty,
- a **Watch video** button that opens video tutorials for that exercise,
- an **Add to plan** button.

You can search the library or filter it by muscle, equipment and level.

### Log workout
Record each session set by set (reps × weight), or load today's planned workout in one click.
Your full history shows the volume and best set of each session.

### Progress
- Estimated one-rep max over time for any exercise
- Weekly training volume for the last 8 weeks
- Body-weight tracker
- Personal records

### Nutrition
Enter your weight, height, age, sex, activity level and goal (lose, maintain or gain). You get
your BMI, BMR, maintenance and target calories, a protein / carbs / fat split and a daily water
target.

### Your data
There are no accounts. Your plan, workouts and body weight are saved in your own browser
(`localStorage`). Use **Export data** / **Import data** on the Planner page to back them up as a
JSON file or move them to another device.

---

## How it works

```
Browser (index.html + css + js)            Vercel
┌───────────────────────────────┐          ┌──────────────────────────────┐
│ Single-page app, #/routes      │  fetch   │ /api/exercises      (GET)    │
│ Views, charts, forms           │ ───────► │ /api/generate-plan  (POST)   │
│ localStorage for your data     │ ◄─────── │ /api/nutrition      (POST)   │
└───────────────────────────────┘   JSON   │ /api/health         (GET)    │
                                           └──────────────────────────────┘
```

- **Front end:** static files. `js/app.js` switches between the six pages using the URL hash.
  The charts are drawn on a `<canvas>` by hand (`js/chart.js`).
- **Back end:** every file in `api/` is a serverless function. They share logic from `lib/`:
  the exercise data, the plan generator and the nutrition formulas.
- **Storage:** your own data stays in the browser, so no database is needed.

## Tech stack

| Part | Used |
|---|---|
| Front end | HTML5, CSS3 (custom properties, grid, flexbox), vanilla JavaScript (ES modules) |
| Back end | Node.js serverless functions on Vercel |
| Charts | Canvas API (no library) |
| Tests | Node's built-in test runner |
| Hosting | Vercel |

## Project structure

```
index.html              The single page that holds all views
css/styles.css          Styling (pastel palette, responsive layout)
js/
  app.js                Router and the six pages
  api.js                Calls to the back end
  store.js              Saving, export and import (localStorage)
  chart.js              Line and bar charts
  utils.js              Small shared helpers
api/                    Serverless functions (one file = one endpoint)
  exercises.js
  generate-plan.js
  nutrition.js
  health.js
lib/                    Back-end logic used by the functions
  exercises.js          Exercise library
  planner.js            Workout plan generator
  nutrition.js          BMI, calorie and macro calculations
  http.js               JSON response helpers
media/exercises/        Exercise demo photos
tests/api.test.js       Back-end tests
vercel.json             Vercel settings
```

---

## Deploying

The app runs on Vercel. You don't need to install anything.

1. Sign in at [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New → Project** and import this repository.
3. Keep the default settings (Framework Preset: **Other**, no build command) and click **Deploy**.

After a minute you get a live link like `https://<project-name>.vercel.app`. Every push to
`main` redeploys automatically. To check that the back end is running, open
`/api/health` on your link.

## API

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/exercises` | Lists exercises. Optional filters: `muscle`, `equipment`, `level`, `q` (search), `id` |
| POST | `/api/generate-plan` | Builds a weekly plan |
| POST | `/api/nutrition` | Calculates calorie and macro targets |
| GET | `/api/health` | Checks that the API is up |

**Example: generate a plan**
```json
POST /api/generate-plan
{ "goal": "muscle", "daysPerWeek": 4, "level": "beginner", "equipment": "gym" }
```
- `goal`: `strength`, `muscle`, `fat_loss`, `general`
- `daysPerWeek`: 2 to 6
- `level`: `beginner`, `intermediate`, `advanced`
- `equipment`: `gym`, `home`, `bodyweight`

**Example: nutrition targets**
```json
POST /api/nutrition
{ "weightKg": 70, "heightCm": 170, "age": 25, "sex": "female", "activity": "moderate", "goal": "maintain" }
```
- `activity`: `sedentary`, `light`, `moderate`, `active`, `athlete`
- `goal`: `lose`, `maintain`, `gain`

Bad input returns `400` with an error message; a wrong HTTP method returns `405`.

## Tests

With Node 18 or newer:

```
npm test
```

The tests check the exercise data and photos, every plan-generator option, input validation
and the nutrition maths.

---

## Credits

- Most exercise photos come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db)
  (public domain).
- Some photos, mostly of women, come from [Wikimedia Commons](https://commons.wikimedia.org)
  under CC BY 2.0, CC BY-SA 3.0 or public domain. The photographer is credited on each
  exercise card.
- Font: [Nunito](https://fonts.google.com/specimen/Nunito) from Google Fonts.
- Colour palette: [Color Hunt](https://colorhunt.co/palette/774d78af8eb1b7d0ccf1e3c4).
