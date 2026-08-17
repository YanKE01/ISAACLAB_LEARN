import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { courseDays, currentCourseDay, difficultyLabels, missionSteps, quizAnswers, taskIds } from "./data/day01";
import { useCourseProgress } from "./hooks/useCourseProgress";
import Day02 from "./pages/Day02";
import type { Difficulty, TaskId } from "./types";

const repoPath = "/home/yanke/IsaacLab";
const envPath = "/home/yanke/env_isaaclab";

function Logo() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 36 36"><path d="M6 26 18 5l12 21-12 6L6 26Z" /><path d="m11 25 7-12 7 12-7 3.5L11 25Z" /></svg>
    </span>
  );
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>;
}

type CourseDay = 1 | 2;

function DaySwitcher({ activeDay, onSelectDay }: { activeDay: CourseDay; onSelectDay: (day: CourseDay) => void }) {
  const [open, setOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!switcherRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div className="day-switcher" ref={switcherRef}>
      <button className="day-switcher-trigger" type="button" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((value) => !value)}>
        <span>课程日历</span><b>DAY {String(activeDay).padStart(2, "0")}</b><i aria-hidden="true">⌄</i>
      </button>
      <div className={`day-menu ${open ? "open" : ""}`} aria-hidden={!open}>
        <div className="day-menu-head"><div><span>COURSE DAYS</span><b>课程日历</b></div><small>2 DAYS 已解锁</small></div>
        <div className="day-menu-list">
          {courseDays.map((item) => (
            <button className={`day-menu-item ${activeDay === item.day ? "current" : ""} ${item.status}`} type="button" onClick={() => { onSelectDay(item.day as CourseDay); setOpen(false); }} key={item.day}>
              <span className="day-index">{String(item.day).padStart(2, "0")}</span>
              <span><b>{item.title}</b><small>{item.subtitle}</small></span>
              <em>{activeDay === item.day ? "正在查看" : item.status === "completed" ? "已完成" : "继续学习"}</em>
            </button>
          ))}
        </div>
        <p className="day-menu-foot">后续 Day 会在完成学习复盘后逐步加入，不预先堆满课程。</p>
      </div>
    </div>
  );
}

function Header({ dark, activeDay, onTheme, onSelectDay }: { dark: boolean; activeDay: CourseDay; onTheme: () => void; onSelectDay: (day: CourseDay) => void }) {
  return (
    <header className="topbar">
      <a className="brand" href="#top"><Logo /><span>ISAAC LAB <b>学习</b></span></a>
      <nav aria-label="主导航"><a href="#lesson">学习内容</a><a href="#debrief">学习复盘</a></nav>
      <div className="topbar-actions">
        <DaySwitcher activeDay={activeDay} onSelectDay={onSelectDay} />
        <button className="icon-button" onClick={onTheme} type="button" aria-label="切换深浅色主题">{dark ? "☀" : "◐"}</button>
      </div>
    </header>
  );
}

function RobotSketch() {
  return (
    <svg viewBox="0 0 440 210" aria-hidden="true">
      <g className="sketch-grid"><path d="M20 170h400M40 145h360M80 120h280" /><path d="M80 90v100M140 60v130M200 35v155M260 60v130M320 90v100" /></g>
      <g className="sketch-lines"><circle cx="220" cy="82" r="29" /><path d="M202 77h36M205 91h30M220 111v29M180 146l40-6 42 6M180 146l-33 30M262 146l31 30M191 144l-8 43M250 144l9 43" /><circle cx="146" cy="177" r="5" /><circle cx="294" cy="177" r="5" /><path d="m196 64 24-18 24 18" /></g>
      <g className="sketch-accent"><circle cx="211" cy="78" r="3" /><circle cx="229" cy="78" r="3" /><path d="M103 108h34M303 108h34" /></g>
    </svg>
  );
}

function Hero({ percentage }: { percentage: number }) {
  return (
    <section className="hero">
      <div className="hero-grid" /><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
      <div className="hero-content">
        <p className="eyebrow"><span /> CURRENT LESSON · 当前课程</p>
        <h1><span className="day-heading"><b>DAY</b> 01 <small>第一天</small></span>先让仿真<br /><em>真正跑起来。</em></h1>
        <p className="hero-lead">不赶进度，不背 API。今天只建立一个可靠的最小闭环：认识 Isaac Lab、确认环境、启动空场景，并读懂仿真循环。</p>
        <div className="hero-actions">
          <a className="button primary" href="#lesson">开始 Day 01 <ArrowIcon /></a>
          <span className="time-chip"><b>75</b> 分钟 · 4 个小节</span>
        </div>
      </div>
      <aside className="hero-panel" aria-label="今日目标">
        <div className="panel-top"><span>MISSION / 01</span><span className="status-dot">READY</span></div>
        <div className="robot-sketch"><RobotSketch /></div>
        <div className="panel-metric"><span>今日完成度</span><strong>{percentage}%</strong></div>
        <div className="progress-track"><span style={{ width: `${percentage}%` }} /></div>
        <p>{percentage ? "很好，继续完成下一个检查点。" : "从第一个检查点开始，进度会自动保存在浏览器中。"}</p>
      </aside>
    </section>
  );
}

function SectionHeading({ inverse = false, children, aside }: { inverse?: boolean; children: ReactNode; aside: string }) {
  return <div className={`section-heading ${inverse ? "inverse" : ""}`}><div>{children}</div><p>{aside}</p></div>;
}

function LessonHeader({ number, meta, title }: { number: string; meta: string; title: string }) {
  return <header className="part-header"><div className="part-number">{number}</div><div><p>{meta}</p><h2>{title}</h2></div></header>;
}

function TaskCheck({ id, title, detail, checked, disabled = false, onToggle }: {
  id: TaskId; title: ReactNode; detail: ReactNode; checked: boolean; disabled?: boolean; onToggle: (id: TaskId) => void;
}) {
  return (
    <label className={`task-check ${disabled ? "disabled" : ""}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={() => onToggle(id)} />
      <span className="checkmark" /><span><b>{title}</b><small>{detail}</small></span>
    </label>
  );
}

function CommandBlock({ label, command, featured = false, onCopied }: { label: string; command: string; featured?: boolean; onCopied: () => void }) {
  const copy = async () => {
    await navigator.clipboard.writeText(command);
    onCopied();
  };
  return (
    <div className={`command-block ${featured ? "featured" : ""}`}>
      <div className="command-head"><span>{label}</span><button className="copy-button" type="button" onClick={copy}>复制</button></div>
      <pre><code><span className="prompt">$</span> {command}</code></pre>
    </div>
  );
}

function ConceptLesson({ checked, onToggle }: { checked: boolean; onToggle: (id: TaskId) => void }) {
  return (
    <article className="lesson-part" id="part-1">
      <LessonHeader number="01" meta="10 MIN · CONCEPT" title="Isaac Lab 是什么？" />
      <p className="lead-copy">把它看作一座建在 Isaac Sim 之上的“机器人学习实验室”，而不是另一个独立模拟器。</p>
      <div className="layer-stack" aria-label="Isaac Lab 技术栈层级">
        <div className="layer accent"><span>你写的任务</span><b>环境 · 奖励 · 观测 · 动作</b></div>
        <div className="layer"><span>Isaac Lab</span><b>机器人学习工作流与批量环境</b></div>
        <div className="layer"><span>Isaac Sim</span><b>物理 · USD · RTX 传感器</b></div>
        <div className="layer"><span>计算平台</span><b>Python · PyTorch · GPU</b></div>
      </div>
      <div className="callout"><b>今天的心智模型</b><p>AppLauncher 打开“实验室”；SimulationContext 控制实验时间；USD Stage 是实验场地；Prim 是场地中的节点。</p></div>
      <TaskCheck id="mental-model" checked={checked} onToggle={onToggle} title="我能用自己的话说出 Isaac Lab 与 Isaac Sim 的关系" detail="不用完整，能说清“上层工作流”和“底层仿真”即可。" />
    </article>
  );
}

function EnvironmentLesson({ tasks, onToggle, onCopied }: { tasks: Record<TaskId, boolean>; onToggle: (id: TaskId) => void; onCopied: () => void }) {
  return (
    <article className="lesson-part" id="part-2">
      <LessonHeader number="02" meta="15 MIN · CHECK" title="环境健康检查" />
      <p>打开终端，逐段执行。你的仓库与虚拟环境路径已经写入命令，无需替换。</p>
      <CommandBlock label="01 / 进入仓库并激活环境" command={`cd ${repoPath}\nsource ${envPath}/bin/activate`} onCopied={onCopied} />
      <TaskCheck id="activate-env" checked={tasks["activate-env"]} onToggle={onToggle} title="终端提示符中出现了虚拟环境" detail={<span>通常会看到 <code>(env_isaaclab)</code>。</span>} />
      <CommandBlock label="02 / 验证 Isaac Lab 导入" command={'./isaaclab.sh -p -c "import isaaclab; print(isaaclab.__file__)"'} onCopied={onCopied} />
      <p className="expected"><span>预期</span>输出路径指向 <code>/home/yanke/IsaacLab/source/isaaclab</code> 附近。</p>
      <TaskCheck id="import-isaaclab" checked={tasks["import-isaaclab"]} onToggle={onToggle} title="isaaclab 可以正常导入" detail="如果报错，把完整错误保留到页面末尾的复盘区。" />
      <CommandBlock label="03 / 看一眼 GPU" command="nvidia-smi" onCopied={onCopied} />
      <TaskCheck id="gpu-check" checked={tasks["gpu-check"]} onToggle={onToggle} title="能看到 NVIDIA GPU 与驱动信息" detail="今天只确认可见，不分析性能指标。" />
    </article>
  );
}

function LaunchLesson({ tasks, onToggle, onCopied }: { tasks: Record<TaskId, boolean>; onToggle: (id: TaskId) => void; onCopied: () => void }) {
  return (
    <article className="lesson-part" id="part-3">
      <LessonHeader number="03" meta="25 MIN · RUN" title="启动第一个空场景" />
      <p>先让程序告诉你它支持什么参数，再真正启动。这是阅读陌生命令行工具最可靠的方式之一。</p>
      <CommandBlock label="先查看帮助" command="./isaaclab.sh -p scripts/tutorials/00_sim/create_empty.py --help" onCopied={onCopied} />
      <div className="two-column-note">
        <div><span className="note-icon">A</span><p><b><code>./isaaclab.sh -p</code></b>使用 Isaac Lab 配好的 Python 运行后面的脚本。</p></div>
        <div><span className="note-icon">B</span><p><b><code>--viz kit</code></b>选择 Kit 窗口；<code>--viz none</code>则不显示。</p></div>
      </div>
      <CommandBlock label="点火：打开可视化窗口" command="./isaaclab.sh -p scripts/tutorials/00_sim/create_empty.py --viz kit" featured onCopied={onCopied} />
      <div className="callout warning"><b>如何结束</b><p>关闭仿真窗口，或回到启动命令的终端按 <code>Ctrl + C</code>。首次启动较慢很常见，先观察终端是否仍在加载。</p></div>
      <TaskCheck id="read-help" checked={tasks["read-help"]} onToggle={onToggle} title={<>我查看了脚本的 <code>--help</code></>} detail={<>至少找到 <code>--viz</code> 或 <code>--visualizer</code> 参数。</>} />
      <TaskCheck id="launch-scene" checked={tasks["launch-scene"]} onToggle={onToggle} title="我看到了空场景，或无界面模式成功持续运行" detail={<>无显示环境可将参数改为 <code>--viz none</code>。</>} />
    </article>
  );
}

type CodeTab = "launch" | "context" | "loop";
const codeContent: Record<CodeTab, { label: string; code: string; title: string; text: ReactNode }> = {
  launch: { label: "1. 启动", code: `from isaaclab.app import AppLauncher\n\nAppLauncher.add_app_launcher_args(parser)\nargs_cli = parser.parse_args()\napp_launcher = AppLauncher(args_cli)\nsimulation_app = app_launcher.app`, title: "为什么必须最先启动？", text: "Isaac Sim 的许多模块只有在应用启动后才可用，所以仿真相关 import 会放在它后面。" },
  context: { label: "2. 上下文", code: `from isaaclab.sim import SimulationCfg, SimulationContext\n\nsim_cfg = SimulationCfg(dt=0.01)\nsim = SimulationContext(sim_cfg)\nsim.set_camera_view([2.5, 2.5, 2.5], [0.0, 0.0, 0.0])`, title: "dt=0.01 是什么？", text: "每个物理步推进 0.01 秒，即每个仿真秒包含 100 个物理步。" },
  loop: { label: "3. 循环", code: `sim.reset()\n\nwhile simulation_app.is_running():\n    sim.step()\n\nsimulation_app.close()`, title: "顺序很重要", text: <><code>reset()</code> 初始化物理句柄并启动时间线；<code>step()</code> 反复推进仿真；最后 <code>close()</code> 释放应用。</> },
};

function LoopLesson({ checked, onToggle }: { checked: boolean; onToggle: (id: TaskId) => void }) {
  const [tab, setTab] = useState<CodeTab>("launch");
  const current = codeContent[tab];
  return (
    <article className="lesson-part" id="part-4">
      <LessonHeader number="04" meta="25 MIN · READ" title="读懂最小仿真循环" />
      <p>不用记住全部代码。今天只沿着“启动 → 配置 → 重置 → 步进 → 关闭”这条主线阅读。</p>
      <div className="code-study">
        <div className="code-tabs" role="tablist">{(Object.keys(codeContent) as CodeTab[]).map((key) => <button className={`code-tab ${tab === key ? "active" : ""}`} onClick={() => setTab(key)} type="button" key={key}>{codeContent[key].label}</button>)}</div>
        <div className="code-panel"><pre><code>{current.code}</code></pre><p><b>{current.title}</b>{current.text}</p></div>
      </div>
      <div className="flow-strip"><span>Launch</span><i>→</i><span>Configure</span><i>→</i><span>Reset</span><i>→</i><span className="loop-step">Step ↻</span><i>→</i><span>Close</span></div>
      <TaskCheck id="read-loop" checked={checked} onToggle={onToggle} title="我能按顺序解释最小仿真的五个阶段" detail="Launch → Configure → Reset → Step → Close。" />
    </article>
  );
}

const questions = [
  { id: "q1", text: "Isaac Lab 和 Isaac Sim 的关系更接近哪一个？", options: [["a", "两个完全独立的模拟器"], ["b", "Isaac Lab 在 Isaac Sim 之上组织机器人学习工作流"], ["c", "Isaac Lab 只是一个渲染器"]] },
  { id: "q2", text: "第一次调用 sim.step() 之前，关键操作是什么？", options: [["a", "sim.reset()"], ["b", "sim.close()"], ["c", "再创建一个 AppLauncher"]] },
  { id: "q3", text: "SimulationCfg(dt=0.01) 表示什么？", options: [["a", "相机每 0.01 秒移动一次"], ["b", "程序只能运行 0.01 秒"], ["c", "每个物理步推进 0.01 仿真秒"]] },
];

function Quiz({ saved, passed, onCheck }: { saved: Record<string, string>; passed: boolean; onCheck: (answers: Record<string, string>, score: number) => void }) {
  const [answers, setAnswers] = useState(saved);
  const [checked, setChecked] = useState(false);
  const score = useMemo(() => Object.entries(quizAnswers).filter(([id, answer]) => answers[id] === answer).length, [answers]);
  return (
    <article className="checkpoint" id="checkpoint">
      <div className="checkpoint-title"><p>FINAL CHECKPOINT</p><h2>用 3 道题确认今天真的学会了</h2></div>
      {questions.map((question, index) => (
        <fieldset className="quiz" key={question.id}>
          <legend><span>0{index + 1}</span>{question.text}</legend>
          {question.options.map(([value, label]) => <label key={value}><input type="radio" name={question.id} value={value} checked={answers[question.id] === value} onChange={() => { setAnswers((current) => ({ ...current, [question.id]: value })); setChecked(false); }} /><span>{label}</span></label>)}
          {checked && <p className={`quiz-feedback ${answers[question.id] === quizAnswers[question.id] ? "correct" : "wrong"}`}>{answers[question.id] === quizAnswers[question.id] ? "回答正确" : "再回看上面的课程内容，然后重试。"}</p>}
        </fieldset>
      ))}
      <button className="button primary wide" type="button" onClick={() => { setChecked(true); onCheck(answers, score); }}>{Object.keys(answers).length < 3 ? "请先完成全部题目" : "检查答案"}</button>
      {checked && <p className="score-line">本次得分：<b>{score} / 3</b>{score === 3 ? " · 已通过" : " · 可以修改答案后重试"}</p>}
      <TaskCheck id="quiz-done" checked={passed} disabled onToggle={() => undefined} title="测验通过" detail="答对 3 道题后自动完成。" />
    </article>
  );
}

function Debrief({ completed, allComplete, progress, onReflection, onReport }: {
  completed: number; allComplete: boolean; progress: ReturnType<typeof useCourseProgress>["progress"];
  onReflection: ReturnType<typeof useCourseProgress>["setReflection"]; onReport: () => void;
}) {
  return (
    <section className="debrief section-shell" id="debrief">
      <SectionHeading inverse aside="记录今天真实的体感。下节课会根据卡点决定继续巩固，还是进入 USD 场景与 Prim。"><p className="kicker">LEARNING DEBRIEF</p><h2>你的进度决定 Day 02</h2></SectionHeading>
      <div className="debrief-grid">
        <div className="reflection-card">
          <label htmlFor="confidence">今天的理解程度 <output>{progress.confidence} / 5</output></label>
          <input id="confidence" type="range" min="1" max="5" value={progress.confidence} onChange={(event) => onReflection({ confidence: Number(event.target.value) })} />
          <div className="range-labels"><span>还很模糊</span><span>可以讲给别人</span></div>
          <label htmlFor="difficulty">最卡的地方</label>
          <select id="difficulty" value={progress.difficulty} onChange={(event) => onReflection({ difficulty: event.target.value as Difficulty })}>{Object.entries(difficultyLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>
          <label htmlFor="notes">学习笔记 / 错误信息</label>
          <textarea id="notes" rows={6} value={progress.notes} onChange={(event) => onReflection({ notes: event.target.value })} placeholder="例如：--viz kit 启动成功；还不理解 reset 和 play 的区别……" />
          <p className="autosave"><span /> 自动保存在当前浏览器</p>
        </div>
        <div className={`next-card ${allComplete ? "unlocked" : ""}`}>
          <div className="next-label">NEXT MISSION</div>
          <span className="lock-icon">{allComplete ? "✓" : "⌁"}</span>
          <p>DAY 02 · 尚未生成</p>
          <h3>{allComplete ? "已准备好生成学习报告" : "完成今天后，生成学习报告"}</h3>
          <p>报告包含完成度、测验结果、理解程度与卡点。把它发回对话，我们再共同决定下一步。</p>
          <button className="button report-button" type="button" disabled={!allComplete} onClick={onReport}>{allComplete ? "生成 Day 01 学习报告" : `还剩 ${taskIds.length - completed} 个检查点`}</button>
          <p className="privacy-note">所有进度只存于你的浏览器，不会上传服务器。</p>
        </div>
      </div>
    </section>
  );
}

function App() {
  const course = useCourseProgress();
  const [activeDay, setActiveDay] = useState<CourseDay>(() => {
    const savedDay = Number(localStorage.getItem("isaaclab-active-day-v2"));
    return savedDay === 1 || savedDay === 2 ? savedDay : currentCourseDay;
  });
  const [dark, setDark] = useState(() => localStorage.getItem("isaaclab-learn-theme") === "dark");
  const [toast, setToast] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [report, setReport] = useState("");

  useEffect(() => { document.documentElement.dataset.theme = dark ? "dark" : "light"; localStorage.setItem("isaaclab-learn-theme", dark ? "dark" : "light"); }, [dark]);
  useEffect(() => { document.title = `Isaac Lab 学习 · Day ${String(activeDay).padStart(2, "0")}`; }, [activeDay]);
  const selectDay = (day: CourseDay) => {
    setActiveDay(day);
    localStorage.setItem("isaaclab-active-day-v2", String(day));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 1800); };
  const buildReport = () => {
    const text = `# Isaac Lab 学习报告 · Day 01\n\n- 完成度：${course.completed}/${taskIds.length}（${course.percentage}%）\n- 测验：${course.progress.quizScore ?? 0}/3\n- 理解程度：${course.progress.confidence}/5\n- 最大卡点：${difficultyLabels[course.progress.difficulty]}\n- 学习笔记：${course.progress.notes.trim() || "暂无"}\n\n请根据这份报告为我设计 Day 02。如果掌握不牢，请先安排巩固；如果掌握良好，再进入 USD Stage、Prim 和生成第一个物体。`;
    setReport(text); dialogRef.current?.showModal();
  };
  const copyReport = async () => { await navigator.clipboard.writeText(report); notify("学习报告已复制"); };
  const downloadReport = () => {
    const url = URL.createObjectURL(new Blob([report], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "isaaclab-day01-report.md"; link.click(); URL.revokeObjectURL(url);
  };

  return (
    <>
      <a className="skip-link" href="#lesson">跳到课程内容</a>
      <Header dark={dark} activeDay={activeDay} onTheme={() => setDark((value) => !value)} onSelectDay={selectDay} />
      {activeDay === 2 ? <Day02 notify={notify} /> : <main id="top">
        <Hero percentage={course.percentage} />
        <section className="course-meta" id="overview"><div><span>COURSE</span><strong>Isaac Lab 从零开始</strong></div><div><span>LOCAL VERSION</span><strong>3.0.0 Beta 2</strong></div><div><span>ENVIRONMENT</span><strong>Python 3.12 · Isaac Sim 6.0</strong></div><div><span>MODE</span><strong>滚动式 · 按进度生成</strong></div></section>
        <section className="today-map section-shell">
          <SectionHeading aside="Day 01 只建立一个可靠的最小闭环。每一步都有明确的完成证据，遇到问题先记录，不必跳过理解。"><p className="kicker">DAY 01 / LEARNING PATH</p><h2>Day 01 · 建立最小仿真闭环</h2></SectionHeading>
          <div className="map-grid">{missionSteps.map((step) => <article className="map-card" key={step.number}><span>{step.number}</span><div><small>{step.time}</small><h3>{step.title}</h3><p>{step.text}</p></div></article>)}</div>
        </section>
        <section className="lesson-layout section-shell" id="lesson">
          <aside className="lesson-nav"><div className="lesson-nav-head"><span>DAY 01</span><strong>{course.completed} / {taskIds.length}</strong></div><ol><li><a href="#part-1"><span>01</span>Isaac Lab 是什么</a></li><li><a href="#part-2"><span>02</span>环境健康检查</a></li><li><a href="#part-3"><span>03</span>运行空场景</a></li><li><a href="#part-4"><span>04</span>读懂仿真循环</a></li><li><a href="#checkpoint"><span>✓</span>今日检查点</a></li></ol><div className="nav-note"><span>原则</span><p>先观察，再解释；先跑通，再修改。</p></div></aside>
          <div className="lesson-content">
            <ConceptLesson checked={course.progress.tasks["mental-model"]} onToggle={course.toggleTask} />
            <EnvironmentLesson tasks={course.progress.tasks} onToggle={course.toggleTask} onCopied={() => notify("命令已复制")} />
            <LaunchLesson tasks={course.progress.tasks} onToggle={course.toggleTask} onCopied={() => notify("命令已复制")} />
            <LoopLesson checked={course.progress.tasks["read-loop"]} onToggle={course.toggleTask} />
            <Quiz saved={course.progress.quizAnswers} passed={course.progress.tasks["quiz-done"]} onCheck={course.setQuiz} />
          </div>
        </section>
        <Debrief completed={course.completed} allComplete={course.allComplete} progress={course.progress} onReflection={course.setReflection} onReport={buildReport} />
      </main>}
      <footer><div className="footer-brand">ISAAC LAB <b>学习</b></div><p>为你的本地环境定制 · 课程会随着实践持续生长</p><a href="https://isaac-sim.github.io/IsaacLab/develop/" target="_blank" rel="noreferrer">官方文档 ↗</a></footer>
      <dialog ref={dialogRef}><div className="dialog-head"><div><p>DAY 01 / DEBRIEF</p><h2>学习报告已生成</h2></div><button className="icon-button" type="button" onClick={() => dialogRef.current?.close()}>×</button></div><p>复制下面的报告并发给我，我会据此设计 Day 02。</p><textarea rows={14} readOnly value={report} /><div className="dialog-actions"><button className="button secondary" type="button" onClick={downloadReport}>下载 .md</button><button className="button primary" type="button" onClick={copyReport}>复制学习报告</button></div></dialog>
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </>
  );
}

export default App;
