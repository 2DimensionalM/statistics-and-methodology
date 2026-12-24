// Chapter quizzes 1.6–6.6 and the final exam 7.3.
import { mountQuiz } from "../quiz.js";
import { CH1 } from "../quiz_data_ch1.js";
import { CH2 } from "../quiz_data_ch2.js";
import { CH3 } from "../quiz_data_ch3.js";
import { CH4 } from "../quiz_data_ch4.js";
import { CH5 } from "../quiz_data_ch5.js";
import { CH6 } from "../quiz_data_ch6.js";
import { FINAL } from "../quiz_data_final.js";

function chapterQuiz(id, num, questions) {
  return (container, onComplete, jumpTo) => mountQuiz({
    container,
    id,
    badge: { en: num + " Chapter Quiz", zh: num + " 本章测验" },
    questions,
    resultTitle: { en: num + " Chapter Quiz · Result", zh: num + " 本章测验 · 成绩" },
    onComplete,
    jumpTo,
  });
}

export const mountW1Quiz = chapterQuiz("w1_quiz", "1.6", CH1);
export const mountW2Quiz = chapterQuiz("w2_quiz", "2.6", CH2);
export const mountW3Quiz = chapterQuiz("w3_quiz", "3.6", CH3);
export const mountW4Quiz = chapterQuiz("w4_quiz", "4.6", CH4);
export const mountW5Quiz = chapterQuiz("w5_quiz", "5.6", CH5);
export const mountW6Quiz = chapterQuiz("w6_quiz", "6.6", CH6);

export function mountW7Final(container, onComplete, jumpTo) {
  return mountQuiz({
    container,
    id: "w7_final",
    badge: { en: "7.3 Final Exam", zh: "7.3 最终考试" },
    questions: FINAL,
    chapters: [1, 2, 3, 4, 5, 6],
    resultTitle: { en: "7.3 Final Exam · Result", zh: "7.3 最终考试 · 成绩" },
    onComplete,
    jumpTo,
  });
}
