# KeyFlow

A browser-based typing trainer for measuring speed, improving accuracy and practising difficult keys. KeyFlow runs locally in the browser and can be installed as a standalone desktop web app.

**HTML · CSS · JavaScript · Chart.js**

## Features

- Timed typing sessions of 15, 30 or 60 seconds.
- Immediate green/red character feedback, live WPM and accuracy.
- Keyboard heatmap showing missed keys.
- Personal bests by duration and practice mode.
- Performance charts and the latest 100 attempts, stored locally.
- Words, punctuation and numbers, and adaptive weak-key practice modes.
- Light and dark themes, focus mode and CSV export.
- Progressive Web App support with offline caching.

## Getting started

Clone the repository or download and extract the source. Open `index.html` for basic practice, or serve the directory locally for installation and offline support:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). On Windows, `Start KeyFlow.cmd` provides the same local launch workflow. Python is only used to serve static files; there is no application backend.

To install KeyFlow, open it on localhost or HTTPS in Chrome or Edge and select the browser's app installation option when available.

## Using KeyFlow

Choose a duration and mode, then start typing. The timer begins with the first input. Backspace lets you correct the passage, and Escape starts a new test. At the end of a session, review your results, missed keys and performance history. Weak-key mode uses previous errors to select practice words.

## How scoring works

- **WPM:** `(correct characters / 5) / elapsed minutes`, rounded to the nearest integer.
- **Accuracy:** `correct insertion attempts / total insertion attempts × 100`. Correcting a mistake does not remove it from the attempt count.
- **Heatmap:** counts the expected keys missed during the session.

The timer uses elapsed wall-clock time rather than counting interval ticks. Session results and preferences are stored in `localStorage`. Chart.js renders performance trends when available; a canvas fallback is provided for offline use.

## Project structure

```text
index.html            Application layout
style.css             Themes and responsive layout
app.js                Typing sessions, history and analytics
metrics.js            Scoring functions
desktop.js            Installation and connection handling
manifest.webmanifest  App metadata
sw.js                 Service worker and offline caching
icons/                Application icons
test.js               Scoring tests
.github/workflows/    Continuous integration
```

## Testing

With Node.js installed, run:

```sh
node test.js
```

GitHub Actions runs the scoring tests and JavaScript syntax checks on pushes and pull requests. See [VERIFICATION.md](VERIFICATION.md) for browser checks and current limitations.

## Deployment

In GitHub repository settings, enable Pages and choose **Deploy from a branch**, then select `main` and `/ (root)`. No build step or API key is needed. Chart.js is loaded from a CDN; core practice has a local fallback.

## Data and privacy

Typing results and preferences remain in the browser's local storage. Export history as CSV to retain a separate copy. Clearing site data removes locally stored results. No account or database is required.

### Version 3: training club

Six replayable challenges, code and precision practice, XP and ranks, and four achievement milestones. XP and achievements are calculated from the locally retained last 100 sessions; clearing history resets progression. Challenge targets are evaluated against completed sessions. Both themes use the original icon with a theme-aware text wordmark.

## Version 4
Transparent keyboard header mark, revised amber/slate themes, 15 missions, eight practice modes, 120-second rounds and a local top-ten leaderboard filtered by mode and duration. Scores are personal records on this browser, not online multiplayer. Existing history is retained under the same storage key (up to 100 sessions). Clearing history also clears ranks and mission progress.

## Arcade update (5.0)
Four arcade selections: free play, configurable simulated ghost race, UTC daily seeded passage, and 50-character combo challenge. Two new practice modes (capital letters and technology vocabulary) and five additional missions bring the mission count to 20. Combo counts consecutive correct insertion keystrokes; backspace does not earn points. Ghost is a simulated constant pace, not another player. Daily passage is deterministic for the same UTC date and version. Scores remain local; no shared leaderboard or account service is included.
