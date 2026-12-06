"use strict";

const fs = require("node:fs");
const source = fs.readFileSync("main.js", "utf8");
const blocks = [...source.matchAll(/\{\s*subject:\s*(\d+),\s*text:\s*"((?:\\\\.|[^"\\\\])*)",\s*options:\s*\[([\s\S]*?)\],\s*answer:\s*(\d+),?\s*\}/g)];

const errors = [];
const expectedSubjects = [15, 15, 15, 15];
const seenQuestions = new Set();

if (blocks.length !== 60) errors.push(`Expected 60 question records; found ${blocks.length}.`);

const subjectCounts = [0, 0, 0, 0];
blocks.forEach((match, index) => {
  const number = index + 1;
  const subject = Number(match[1]);
  const question = match[2].replace(/\\\\(["\\\\])/g, "$1").trim();
  const optionSource = match[3];
  const options = [...optionSource.matchAll(/"((?:\\\\.|[^"\\\\])*)"/g)]
    .map(option => option[1].replace(/\\\\(["\\\\])/g, "$1").trim());
  const answer = Number(match[4]);

  if (!Number.isInteger(subject) || subject < 0 || subject > 3) {
    errors.push(`Question ${number}: subject index must be between 0 and 3.`);
  } else {
    subjectCounts[subject]++;
  }

  if (!question) errors.push(`Question ${number}: question text is empty.`);
  const normalizedQuestion = question.toLowerCase().replace(/\s+/g, " ");
  if (seenQuestions.has(normalizedQuestion)) errors.push(`Question ${number}: duplicate question text.`);
  seenQuestions.add(normalizedQuestion);

  if (options.length !== 4) errors.push(`Question ${number}: expected four options; found ${options.length}.`);
  if (options.some(option => !option)) errors.push(`Question ${number}: an option is empty.`);
  const normalizedOptions = options.map(option => option.toLowerCase().replace(/\s+/g, " "));
  if (new Set(normalizedOptions).size !== normalizedOptions.length) {
    errors.push(`Question ${number}: duplicate answer options.`);
  }
  if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
    errors.push(`Question ${number}: answer index is outside the available options.`);
  }
});

expectedSubjects.forEach((expected, subject) => {
  if (subjectCounts[subject] !== expected) {
    errors.push(`Subject ${subject}: expected ${expected} questions; found ${subjectCounts[subject]}.`);
  }
});

if (errors.length) {
  console.error(errors.map(error => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log("Question bank integrity passed: 60 unique questions, 15 per subject, four unique options and valid answer indexes.");
