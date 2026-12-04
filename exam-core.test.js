const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createAttempt, restoreAttempt, createAttemptStorageKey, calculateResult, formatTime } = require("./exam-core.js");

test("creates a clean attempt with one answer slot per question", () => {
  const attempt = createAttempt(3, 7200);
  assert.deepEqual(attempt.answers, [null, null, null]);
  assert.deepEqual(attempt.flagged, [false, false, false]);
  assert.equal(attempt.timeLeft, 7200);
  assert.equal(attempt.completed, false);
});

test("restores valid answers, flags, navigation and remaining time", () => {
  const restored = restoreAttempt(JSON.stringify({version:1,answers:[2,null,1],flagged:[false,true,false],currentQuestion:2,timeLeft:3599}),3,7200);
  assert.deepEqual(restored.answers,[2,null,1]);
  assert.deepEqual(restored.flagged,[false,true,false]);
  assert.equal(restored.currentQuestion,2);
  assert.equal(restored.timeLeft,3599);
});

test("rejects corrupt or mismatched saved state safely", () => {
  assert.deepEqual(restoreAttempt("{broken",2,60),createAttempt(2,60));
  assert.deepEqual(restoreAttempt({version:1,answers:[0],flagged:[false]},2,60),createAttempt(2,60));
  assert.deepEqual(restoreAttempt({version:1,answers:[0,9],flagged:[true,"yes"],currentQuestion:99,timeLeft:999},2,60),{
    version:1,answers:[0,null],flagged:[true,false],currentQuestion:0,timeLeft:60,completed:false
  });
});

test("does not resume a completed attempt", () => {
  assert.deepEqual(restoreAttempt({version:1,answers:[1],flagged:[false],completed:true},1,60),createAttempt(1,60));
});

test("calculates a normalized 400-point practice score", () => {
  const questions = Array.from({ length: 60 }, (_, index) => ({ answer: index % 4 }));
  const answers = questions.map((question, index) => index < 30 ? question.answer : null);
  const result = calculateResult(questions, answers, 400);
  assert.deepEqual(result,{correct:30,wrong:0,unanswered:30,total:200,percent:50,questionCount:60,maxScore:400});
});

test("a perfect 60-question attempt reaches the 400-point practice maximum", () => {
  const questions = Array.from({ length: 60 }, (_, index) => ({ answer: index % 4 }));
  const result = calculateResult(questions, questions.map(question => question.answer));
  assert.equal(result.total, 400);
  assert.equal(result.percent, 100);
});

test("formats timer boundaries without negative values", () => {
  assert.equal(formatTime(7200),"02:00:00");
  assert.equal(formatTime(61),"00:01:01");
  assert.equal(formatTime(-5),"00:00:00");
});

test("uses separate session keys for different candidates without exposing their IDs", () => {
  const first = createAttemptStorageKey("21/7654321EF");
  const second = createAttemptStorageKey("21/1234567AB");
  assert.notEqual(first, second);
  assert.ok(first.startsWith("jamb-cbt-active-attempt:"));
  assert.ok(!first.includes("7654321"));
});

test("rejects invalid maximum scores", () => {
  assert.throws(() => calculateResult([{ answer: 0 }], [0], -1), TypeError);
});

test("score report includes an accessible performance feedback element", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.match(html, /id="result-message"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /TOTAL PRACTICE SCORE \/ 400/);
  assert.match(html, /<div class="r-logo">UTME<\/div>/);
});

test("question bank contains 60 questions with 15 per subject and four options each", () => {
  const source = fs.readFileSync("main.js", "utf8");
  const subjects = [...source.matchAll(/\{\s*subject:\s*(\d+),/g)].map(match => Number(match[1]));
  assert.equal(subjects.length, 60);
  for (let subject = 0; subject < 4; subject++) {
    assert.equal(subjects.filter(value => value === subject).length, 15);
  }
  assert.equal((source.match(/options:\s*\[/g) || []).length, 60);
  assert.equal((source.match(/answer:\s*[0-3]\s*,/g) || []).length, 60);
  assert.doesNotMatch(source, /answer:\s*[4-9]/);
});

test("attempt creation rejects invalid durations and question counts", () => {
  assert.throws(() => createAttempt(0, 60), TypeError);
  assert.throws(() => createAttempt(3, 0), TypeError);
  assert.throws(() => calculateResult([], [0]), TypeError);
});

test("offline app shell references existing local files", () => {
  const serviceWorker = fs.readFileSync("sw.js", "utf8");
  const assets = [...serviceWorker.matchAll(/"\.\/([^"]+)"/g)].map(match => match[1]);
  assert.ok(assets.length >= 5);
  for (const asset of assets) assert.ok(fs.existsSync(asset), "missing app-shell file: " + asset);
  assert.ok(fs.existsSync("manifest.webmanifest"));
});

test("candidate and attempt persistence fail safely when browser storage is blocked", () => {
  const source = fs.readFileSync("main.js", "utf8");
  assert.match(source, /function saveUsers\(\)[\s\S]*?try \{/);
  assert.match(source, /function persistAttempt\(completed = false\)[\s\S]*?try \{/);
  assert.match(source, /window\.sessionStorage\.setItem/);
});
