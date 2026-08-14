export type TaskId =
  | "mental-model"
  | "activate-env"
  | "import-isaaclab"
  | "gpu-check"
  | "read-help"
  | "launch-scene"
  | "read-loop"
  | "quiz-done";

export type Difficulty = "none" | "environment" | "launch" | "concept" | "code";

export interface QuizAnswer {
  questionId: "q1" | "q2" | "q3";
  value: string;
}

export interface CourseProgress {
  tasks: Record<TaskId, boolean>;
  quizAnswers: Record<string, string>;
  quizScore: number | null;
  confidence: number;
  difficulty: Difficulty;
  notes: string;
  lastUpdated: string;
}
