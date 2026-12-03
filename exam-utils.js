(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.ExamUtils = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function validateQuestionBank(questions, subjectCount = 4) {
    const errors = [];
    const subjectCounts = Array.from({ length: subjectCount }, () => 0);

    if (!Array.isArray(questions) || questions.length === 0) {
      return { valid: false, errors: ["Question bank must contain at least one question."], subjectCounts };
    }

    questions.forEach((question, index) => {
      const label = "Question " + (index + 1);

      if (!question || typeof question !== "object") {
        errors.push(label + " must be an object.");
        return;
      }

      if (typeof question.text !== "string" || !question.text.trim()) {
        errors.push(label + " is missing question text.");
      }

      if (!Array.isArray(question.options) || question.options.length !== 4 ||
          question.options.some((option) => typeof option !== "string" || !option.trim())) {
        errors.push(label + " must have exactly four non-empty text options.");
      }

      if (!Number.isInteger(question.subject) || question.subject < 0 ||
          question.subject >= subjectCount) {
        errors.push(label + " has an invalid subject index.");
      } else {
        subjectCounts[question.subject] += 1;
      }

      if (!Number.isInteger(question.answer) || !Array.isArray(question.options) ||
          question.answer < 0 || question.answer >= question.options.length) {
        errors.push(label + " has an answer index outside its options.");
      }
    });

    return { valid: errors.length === 0, errors, subjectCounts };
  }

  function calculateResults(questions, answers, pointsPerQuestion = 2.5) {
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new TypeError("Questions must be a non-empty array.");
    }
    if (!Array.isArray(answers) || answers.length !== questions.length) {
      throw new RangeError("Answers must contain exactly one entry per question.");
    }
    if (!Number.isFinite(pointsPerQuestion) || pointsPerQuestion < 0) {
      throw new RangeError("Points per question must be a non-negative number.");
    }

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    questions.forEach((question, index) => {
      const selected = answers[index];
      if (selected === null || selected === undefined) {
        unanswered += 1;
        return;
      }
      if (!Number.isInteger(selected) || !Array.isArray(question.options) ||
          selected < 0 || selected >= question.options.length) {
        throw new RangeError("Answer " + (index + 1) + " is not a valid option index.");
      }
      if (selected === question.answer) correct += 1;
      else wrong += 1;
    });

    const totalPoints = Number((correct * pointsPerQuestion).toFixed(1));
    const maxPoints = Number((questions.length * pointsPerQuestion).toFixed(1));

    return {
      correct,
      wrong,
      unanswered,
      totalPoints,
      maxPoints,
      percentage: Math.round((correct / questions.length) * 100)
    };
  }

  return Object.freeze({ validateQuestionBank, calculateResults });
});
