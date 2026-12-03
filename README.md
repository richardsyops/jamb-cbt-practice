# JAMB CBT Practice Simulator

A browser-based UTME practice interface built with vanilla JavaScript, HTML and CSS. It simulates an exam session with candidate profiles stored in the current browser, timed questions, navigation, flagging and a reviewable score report.

## Practice features

- Candidate registration and login using browser-local demo profiles
- 60 practice questions across English, Mathematics, Physics and Chemistry
- 120-minute countdown with automatic submission when time expires
- Previous/next navigation, subject jumps and a question navigator
- Answer selection, flagged-question tracking and unanswered counts
- Keyboard shortcuts for answer selection, navigation and flagging
- Result breakdown with correct, wrong and unanswered totals
- Review mode that highlights the correct option and the candidate's incorrect choice

## Score calculation

The simulator scales the result proportionally to a **400-point practice scale** because this demo contains 60 questions. This is a learning aid, not an official JAMB scoring engine or a claim that this question set matches the current UTME blueprint.

## Run locally

1. Clone the repository.
2. Open the project folder.
3. Start a local static server:

   ```bash
   python -m http.server 8000
   ```

4. Visit [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly, but a local server is more reliable.

## Important limitations

- Candidate profiles are stored in `localStorage` on the current browser. This is demo-only storage, not secure authentication.
- Data is not synchronized between devices or browsers.
- Question content and answer keys require subject-matter review before educational use.
- The question set, timing and scoring are illustrative and should not be represented as an official JAMB examination.
- No backend, administrator dashboard or remote result storage is included.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Browser localStorage

## License

No license has been specified. Ask the repository owner before reusing or redistributing the code.
