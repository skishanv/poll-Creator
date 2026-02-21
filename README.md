# InsightPoll MVP

A lightweight, browser-based MVP for an intelligence-first polling platform.

## What this build includes

- Session + poll creation
- Audience join/response form
- Optional metadata capture (age, gender, profession)
- Real-time overall and segment-level breakdowns
- Automatic plain-language insight generation from segment gaps
- Basic cross-session trend snapshot via local browser storage

## Run locally

No build step is required.

```bash
python3 -m http.server 8000
```

Then open:

- `http://localhost:8000/app/`

## Files

- `app/index.html` — UI structure
- `app/styles.css` — basic styling and chart bars
- `app/app.js` — session state, analytics engine, and insight generation logic
- `insightpoll_blueprint.md` — full product blueprint used to guide implementation
