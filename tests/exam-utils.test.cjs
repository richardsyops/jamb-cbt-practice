const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateResults, validateQuestionBank } = require("../exam-utils.js");

const sampleQuestions = [
  { subject: 0, text: "One?", options: ["A", "B", "C", "D"], answer: 0 },
  { subject: 0, text: "Two?", options: ["A", "B", "C", "D"], answer: 1 },
  { subject: 1, text: "Three?", options: ["A", "B", "C", "D"], answer: 2 },
  { subject: 1, text: "Four?", options: ["A", "B", "C", "D"], answer: 3 }
];

test("calculates correct, wrong and unanswered totals", () => {
  assert.deepEqual(
    calculateResults(sampleQuestions, [0, 0, null, 3]),
    {
      correct: 2,
      wrong: 1,
      unanswered: 1,
      totalPoints: 5,
      maxPoints: 10,
      percentage: 50
    }
  );
});

test("preserves half-point scores instead of rounding them away", () => {
  const result = calculateResults(sampleQuestions.slice(0, 1), [0]);
  assert.equal(result.totalPoints, 2.5);
  assert.equal(result.maxPoints, 2.5);
});

test("validates four-option question structure and answer indexes", () => {
  assert.deepEqual(validateQuestionBank(sampleQuestions), {
    valid: true,
    errors: [],
    subjectCounts: [2, 2, 0, 0]
  });

  const invalid = validateQuestionBank([
    { subject: 8, text: "", options: ["A", "B"], answer: 3 }
  ]);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errors.length, 4);
});

test("rejects answer arrays that do not match the question count", () => {
  assert.throws(() => calculateResults(sampleQuestions, [0]), RangeError);
});

test("rejects answer indexes outside the available options", () => {
  assert.throws(() => calculateResults(sampleQuestions, [0, 9, null, 3]), RangeError);
});
