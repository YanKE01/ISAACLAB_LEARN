import type { Difficulty, TaskId } from "../types";

export const currentCourseDay = 2 as const;

export const courseDays = [
  {
    day: 1,
    title: "启动第一个仿真",
    subtitle: "认识技术栈与最小仿真循环",
    status: "completed" as const,
  },
  {
    day: 2,
    title: "生成第一个物体",
    subtitle: "USD Stage、Prim 与配置驱动生成",
    status: "current" as const,
  },
];

export const taskIds: TaskId[] = [
  "mental-model",
  "activate-env",
  "import-isaaclab",
  "gpu-check",
  "read-help",
  "launch-scene",
  "read-loop",
  "quiz-done",
];

export const quizAnswers: Record<string, string> = {
  q1: "b",
  q2: "a",
  q3: "c",
};

export const difficultyLabels: Record<Difficulty, string> = {
  none: "暂时没有明显卡点",
  environment: "环境或依赖报错",
  launch: "仿真窗口无法启动",
  concept: "概念关系不清楚",
  code: "Python / 代码阅读吃力",
};

export const missionSteps = [
  { number: "01", time: "10 MIN", title: "建立地图", text: "知道 Isaac Lab 在技术栈中的位置。" },
  { number: "02", time: "15 MIN", title: "检查座舱", text: "验证仓库、Python 与 GPU 环境。" },
  { number: "03", time: "25 MIN", title: "点火启动", text: "运行第一个空场景并观察输出。" },
  { number: "04", time: "25 MIN", title: "拆解循环", text: "读懂 App、Context、reset 与 step。" },
];
