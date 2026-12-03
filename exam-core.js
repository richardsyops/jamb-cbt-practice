(function (root) {
  "use strict";
  function createAttempt(questionCount, durationSeconds) {
    if (!Number.isInteger(questionCount) || questionCount < 1) throw new TypeError("questionCount must be a positive integer");
    if (!Number.isInteger(durationSeconds) || durationSeconds < 1) throw new TypeError("durationSeconds must be a positive integer");
    return { version: 1, answers: Array(questionCount).fill(null), flagged: Array(questionCount).fill(false), currentQuestion: 0, timeLeft: durationSeconds, completed: false };
  }
  function restoreAttempt(raw, questionCount, durationSeconds) {
    const fallback = createAttempt(questionCount, durationSeconds);
    if (!raw) return fallback;
    try {
      const saved = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (!saved || saved.version !== 1 || saved.completed === true) return fallback;
      if (!Array.isArray(saved.answers) || !Array.isArray(saved.flagged) || saved.answers.length !== questionCount || saved.flagged.length !== questionCount) return fallback;
      const answers = saved.answers.map(value => Number.isInteger(value) && value >= 0 && value <= 3 ? value : null);
      const flagged = saved.flagged.map(value => value === true);
      const currentQuestion = Number.isInteger(saved.currentQuestion) && saved.currentQuestion >= 0 && saved.currentQuestion < questionCount ? saved.currentQuestion : 0;
      const timeLeft = Number.isInteger(saved.timeLeft) && saved.timeLeft >= 0 && saved.timeLeft <= durationSeconds ? saved.timeLeft : durationSeconds;
      return { version: 1, answers, flagged, currentQuestion, timeLeft, completed: false };
    } catch {
      return fallback;
    }
  }
  function calculateResult(questions, answers, pointsPerQuestion = 2.5) {
    if (!Array.isArray(questions) || !Array.isArray(answers) || questions.length !== answers.length) throw new TypeError("Questions and answers must be arrays of equal length");
    if (!Number.isFinite(pointsPerQuestion) || pointsPerQuestion < 0) throw new TypeError("pointsPerQuestion must be a non-negative number");
    let correct = 0, wrong = 0, unanswered = 0;
    questions.forEach((question, index) => {
      const answer = answers[index];
      if (answer === null || answer === undefined) unanswered++;
      else if (answer === question.answer) correct++;
      else wrong++;
    });
    const total = Number((correct * pointsPerQuestion).toFixed(1));
    const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    return { correct, wrong, unanswered, total, percent, questionCount: questions.length, pointsPerQuestion };
  }
  function createAttemptStorageKey(candidateId) {
    const value = String(candidateId || "guest").trim().toUpperCase();
    let hash = 2166136261;
    for (let index = 0; index < value.length; index++) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return "jamb-cbt-active-attempt:" + (hash >>> 0).toString(36);
  }
  function formatTime(seconds) {
    const safe = Math.max(0, Math.floor(Number(seconds) || 0));
    const hours = Math.floor(safe / 3600), minutes = Math.floor((safe % 3600) / 60), remainder = safe % 60;
    return [hours, minutes, remainder].map(value => String(value).padStart(2, "0")).join(":");
  }
  const api = { createAttempt, restoreAttempt, createAttemptStorageKey, calculateResult, formatTime };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ExamCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
