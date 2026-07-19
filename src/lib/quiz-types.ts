export type QuizOptionInput = {
  text: string;
  isCorrect: boolean;
};

export type QuizQuestionInput = {
  text: string;
  options: QuizOptionInput[];
};
