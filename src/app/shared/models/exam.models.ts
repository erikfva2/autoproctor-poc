/**
 * Exam question model for POC demo
 */
export interface ExamQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer?: number; // Index of correct answer (optional for demo)
}

/**
 * User's answer to a question
 */
export interface ExamAnswer {
  questionId: number;
  selectedOption: number;
  timestamp: Date;
}

/**
 * Complete exam session
 */
export interface ExamSession {
  testAttemptId: string;
  startTime: Date;
  endTime?: Date;
  answers: ExamAnswer[];
  score?: number;
}
