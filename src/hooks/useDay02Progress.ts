import { useEffect, useMemo, useState } from "react";

export type Day02TaskId =
  | "usd-model"
  | "prim-path"
  | "config-spawn"
  | "run-lab"
  | "observe-physics"
  | "change-color"
  | "change-position"
  | "quiz-done";

export type Day02Difficulty = "none" | "usd" | "spawner" | "runtime" | "physics";

export interface Day02Progress {
  tasks: Record<Day02TaskId, boolean>;
  quizAnswers: Record<string, string>;
  quizScore: number | null;
  confidence: number;
  difficulty: Day02Difficulty;
  notes: string;
}

export const day02TaskIds: Day02TaskId[] = [
  "usd-model",
  "prim-path",
  "config-spawn",
  "run-lab",
  "observe-physics",
  "change-color",
  "change-position",
  "quiz-done",
];

const STORAGE_KEY = "isaaclab-learn-day02-v1";
const emptyTasks = Object.fromEntries(day02TaskIds.map((id) => [id, false])) as Record<Day02TaskId, boolean>;
const initialProgress: Day02Progress = {
  tasks: emptyTasks,
  quizAnswers: {},
  quizScore: null,
  confidence: 3,
  difficulty: "none",
  notes: "",
};

function loadProgress(): Day02Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Day02Progress> | null;
    if (!saved) return initialProgress;
    return { ...initialProgress, ...saved, tasks: { ...emptyTasks, ...saved.tasks } };
  } catch {
    return initialProgress;
  }
}

export function useDay02Progress() {
  const [progress, setProgress] = useState<Day02Progress>(loadProgress);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)), [progress]);

  const completed = useMemo(() => day02TaskIds.filter((id) => progress.tasks[id]).length, [progress.tasks]);
  const percentage = Math.round((completed / day02TaskIds.length) * 100);
  const allComplete = completed === day02TaskIds.length;

  const toggleTask = (id: Day02TaskId) => {
    if (id === "quiz-done") return;
    setProgress((current) => ({ ...current, tasks: { ...current.tasks, [id]: !current.tasks[id] } }));
  };

  const setQuiz = (answers: Record<string, string>, score: number) => {
    setProgress((current) => ({
      ...current,
      quizAnswers: answers,
      quizScore: score,
      tasks: { ...current.tasks, "quiz-done": score === 3 },
    }));
  };

  const setReflection = (patch: Partial<Pick<Day02Progress, "confidence" | "difficulty" | "notes">>) => {
    setProgress((current) => ({ ...current, ...patch }));
  };

  return { progress, completed, percentage, allComplete, toggleTask, setQuiz, setReflection };
}
