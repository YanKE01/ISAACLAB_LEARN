import { useEffect, useMemo, useState } from "react";
import { taskIds } from "../data/day01";
import type { CourseProgress, Difficulty, TaskId } from "../types";

const STORAGE_KEY = "isaaclab-learn-day01-v1";

const emptyTasks = Object.fromEntries(taskIds.map((id) => [id, false])) as Record<TaskId, boolean>;

const initialProgress: CourseProgress = {
  tasks: emptyTasks,
  quizAnswers: {},
  quizScore: null,
  confidence: 3,
  difficulty: "none",
  notes: "",
  lastUpdated: new Date().toISOString(),
};

function loadProgress(): CourseProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialProgress;
    const saved = JSON.parse(raw) as Partial<CourseProgress>;
    return {
      ...initialProgress,
      ...saved,
      tasks: { ...emptyTasks, ...saved.tasks },
    };
  } catch {
    return initialProgress;
  }
}

export function useCourseProgress() {
  const [progress, setProgress] = useState<CourseProgress>(loadProgress);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...progress, lastUpdated: new Date().toISOString() }));
  }, [progress]);

  const completed = useMemo(() => taskIds.filter((id) => progress.tasks[id]).length, [progress.tasks]);
  const percentage = Math.round((completed / taskIds.length) * 100);
  const allComplete = completed === taskIds.length;

  const toggleTask = (id: TaskId) => {
    if (id === "quiz-done") return;
    setProgress((current) => ({
      ...current,
      tasks: { ...current.tasks, [id]: !current.tasks[id] },
    }));
  };

  const setQuiz = (answers: Record<string, string>, score: number) => {
    setProgress((current) => ({
      ...current,
      quizAnswers: answers,
      quizScore: score,
      tasks: { ...current.tasks, "quiz-done": score === 3 },
    }));
  };

  const setReflection = (patch: { confidence?: number; difficulty?: Difficulty; notes?: string }) => {
    setProgress((current) => ({ ...current, ...patch }));
  };

  return { progress, completed, percentage, allComplete, toggleTask, setQuiz, setReflection };
}
