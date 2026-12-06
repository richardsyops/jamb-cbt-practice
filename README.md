# JAMB CBT Practice Simulator

A browser-based CBT practice interface built with HTML, CSS and vanilla JavaScript. It is a personal practice project and is **not an official JAMB product**.

## Features

- Resumes an in-progress practice attempt after a page refresh in the same browser tab.
- Validates restored answer/flag state before reusing it.
- Keeps the scoring calculation in a small tested core module.
- Checks the question bank for duplicate questions/options, missing fields, invalid answer indexes and subject-count drift.

- 60 sample questions across English Language, Mathematics, Physics and Chemistry.
- A two-hour countdown timer with session-scoped attempt restoration.
- Previous/next question navigation and direct question selection.
- Answer selection, question flagging and review navigation.
- Candidate registration and login-style screens.
- Browser-based storage for demo candidate profiles.
- Resumable practice attempts within the current browser tab session.
- Installable app shell with offline caching after the first successful online load.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Browser `localStorage`

## Run locally

No package installation or build step is required.

1. Clone the repository.
2. Open a terminal in the project directory.
3. Start a local static server:

   ```bash
   python -m http.server 8000
   ```

4. Visit [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly in a browser, but a local server is recommended.

## Demo login

The interface includes a sample candidate account for trying the login flow. The credentials are displayed on the login screen itself.

## Offline use

The service worker caches the local app shell after the first successful visit on HTTPS or localhost. Open the app once while online before trying it offline. External resources, if added later, are not guaranteed to work offline.

## Question bank checks

Run the integrity checker before adding or editing questions:

```bash
node check-question-bank.cjs
```

It verifies that the current sample bank contains 60 questions, 15 per subject, four distinct non-empty options per question, no duplicate question text and a valid correct-answer index. This is a structural check only; it does not establish that the questions or answers are academically correct. A subject-matter review is still required.

## Scoring

The 60-question sample attempt is normalized to a maximum practice score of 400. This is an illustrative scoring model for this simulator, not an official JAMB result calculation or prediction.

## Important limitations

- This is a practice/demo simulator, not an official JAMB examination platform.
- Candidate records are stored in the browser's `localStorage`; this is not secure authentication and must not be used for real candidate data.
- The question set is a small sample bank. Verify every question and answer before using it for serious exam preparation.
- There is no server-side account system or protected exam backend.

## License

No license has been specified in this repository. Ask the repository owner before reusing or redistributing the code.
