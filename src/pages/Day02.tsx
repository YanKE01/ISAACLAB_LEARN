import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  day02TaskIds,
  useDay02Progress,
  type Day02Difficulty,
  type Day02TaskId,
} from "../hooks/useDay02Progress";
import day02LabSource from "../../labs/day02_spawn_prims.py?raw";

const labPath = "/home/yanke/project/isaaclab_learn/labs/day02_spawn_prims.py";
const labDownloadUrl = new URL("../../labs/day02_spawn_prims.py", import.meta.url).href;

const difficultyLabels: Record<Day02Difficulty, string> = {
  none: "暂时没有明显卡点",
  usd: "Stage、Prim 或路径关系",
  spawner: "配置类与 func 生成逻辑",
  runtime: "脚本启动或运行报错",
  physics: "刚体、碰撞或下落现象",
};

const correctAnswers: Record<string, string> = { q1: "b", q2: "c", q3: "a" };

interface Day02Props {
  notify: (message: string) => void;
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>;
}

function CubeSketch() {
  return (
    <svg viewBox="0 0 440 210" aria-hidden="true">
      <g className="sketch-grid"><path d="M30 176h380M65 150h310M100 124h240" /><path d="M90 78v112M155 50v140M220 32v158M285 50v140M350 78v112" /></g>
      <g className="sketch-lines">
        <path d="m220 45 72 39-72 40-72-40 72-39Z" />
        <path d="m148 84 72 40v72l-72-40V84Zm144 0-72 40v72l72-40V84Z" />
        <path d="M220 124v72M148 156l72 40 72-40" />
      </g>
      <g className="sketch-accent"><circle cx="220" cy="45" r="4" /><path d="M113 102h28M299 102h28M220 17v20" /></g>
    </svg>
  );
}

function LessonHeader({ number, meta, title }: { number: string; meta: string; title: string }) {
  return <header className="part-header"><div className="part-number">{number}</div><div><p>{meta}</p><h2>{title}</h2></div></header>;
}

function Day02Task({ id, title, detail, checked, disabled = false, onToggle }: {
  id: Day02TaskId;
  title: ReactNode;
  detail: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onToggle: (id: Day02TaskId) => void;
}) {
  return (
    <label className={`task-check ${disabled ? "disabled" : ""}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={() => onToggle(id)} />
      <span className="checkmark" /><span><b>{title}</b><small>{detail}</small></span>
    </label>
  );
}

function Command({ label, command, featured = false, notify }: { label: string; command: string; featured?: boolean; notify: Day02Props["notify"] }) {
  const copy = async () => {
    await navigator.clipboard.writeText(command);
    notify("命令已复制");
  };
  return (
    <div className={`command-block ${featured ? "featured" : ""}`}>
      <div className="command-head"><span>{label}</span><button className="copy-button" type="button" onClick={copy}>复制</button></div>
      <pre><code><span className="prompt">$</span> {command}</code></pre>
    </div>
  );
}

function Day02Quiz({ saved, passed, onCheck }: {
  saved: Record<string, string>;
  passed: boolean;
  onCheck: (answers: Record<string, string>, score: number) => void;
}) {
  const [answers, setAnswers] = useState(saved);
  const [checked, setChecked] = useState(false);
  const score = useMemo(() => Object.entries(correctAnswers).filter(([id, value]) => answers[id] === value).length, [answers]);
  const questions = [
    { id: "q1", text: "哪一个是 Cube Prim 的绝对路径？", options: [["a", "Cube"], ["b", "/World/Lab/Cube"], ["c", "World.Lab.Cube"]] },
    { id: "q2", text: "CuboidCfg 与 cfg.func 分别负责什么？", options: [["a", "都只负责渲染"], ["b", "前者启动 App，后者推进物理"], ["c", "前者描述属性，后者在路径上生成 Prim"]] },
    { id: "q3", text: "为什么 design_scene() 要放在 sim.reset() 之前？", options: [["a", "先完成场景结构，再初始化物理句柄"], ["b", "reset 后 Python 不能运行"], ["c", "只是代码风格，没有实际区别"]] },
  ];

  return (
    <article className="checkpoint" id="checkpoint">
      <div className="checkpoint-title"><p>DAY 02 / CHECKPOINT</p><h2>确认你理解“路径、配置、生成”</h2></div>
      {questions.map((question, index) => (
        <fieldset className="quiz" key={question.id}>
          <legend><span>0{index + 1}</span>{question.text}</legend>
          {question.options.map(([value, label]) => (
            <label key={value}><input type="radio" name={`day02-${question.id}`} checked={answers[question.id] === value} onChange={() => { setAnswers((current) => ({ ...current, [question.id]: value })); setChecked(false); }} /><span>{label}</span></label>
          ))}
          {checked && <p className={`quiz-feedback ${answers[question.id] === correctAnswers[question.id] ? "correct" : "wrong"}`}>{answers[question.id] === correctAnswers[question.id] ? "回答正确" : "回看对应小节后再试一次。"}</p>}
        </fieldset>
      ))}
      <button className="button primary wide" type="button" onClick={() => { setChecked(true); onCheck(answers, score); }}>{Object.keys(answers).length < 3 ? "请先完成全部题目" : "检查答案"}</button>
      {checked && <p className="score-line">本次得分：<b>{score} / 3</b>{score === 3 ? " · 已通过" : " · 修改后可以重试"}</p>}
      <Day02Task id="quiz-done" checked={passed} disabled onToggle={() => undefined} title="Day 02 测验通过" detail="3 道题全部答对后自动完成。" />
    </article>
  );
}

export default function Day02({ notify }: Day02Props) {
  const course = useDay02Progress();
  const reportDialog = useRef<HTMLDialogElement>(null);
  const [report, setReport] = useState("");
  const tasks = course.progress.tasks;

  const buildReport = () => {
    const text = `# Isaac Lab 学习报告 · Day 02\n\n- 完成度：${course.completed}/${day02TaskIds.length}（${course.percentage}%）\n- 测验：${course.progress.quizScore ?? 0}/3\n- 理解程度：${course.progress.confidence}/5\n- 最大卡点：${difficultyLabels[course.progress.difficulty]}\n- 学习笔记：${course.progress.notes.trim() || "暂无"}\n\n今天完成了 USD Stage、Prim 路径、配置驱动生成，以及第一个刚体方块实验。请根据报告决定 Day 03 是先巩固 USD/物理属性，还是进入 RigidObject 与 Articulation。`;
    setReport(text);
    reportDialog.current?.showModal();
  };
  const copyReport = async () => {
    await navigator.clipboard.writeText(report);
    notify("Day 02 学习报告已复制");
  };

  return (
    <>
      <main id="top">
        <section className="hero day02-hero">
          <div className="hero-grid" /><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-content">
            <p className="eyebrow"><span /> CURRENT LESSON · 当前课程</p>
            <h1><span className="day-heading"><b>DAY</b> 02 <small>第二天</small></span>把第一个物体<br /><em>放进世界。</em></h1>
            <p className="hero-lead">你已经会启动和推进仿真。今天给空场景加入结构：认识 USD Stage 与 Prim，用配置描述物体，再亲眼观察一个刚体方块落到地面。</p>
            <div className="hero-actions"><a className="button primary" href="#lesson">开始 Day 02 <ArrowIcon /></a><span className="time-chip"><b>90</b> 分钟 · 4 个小节</span></div>
          </div>
          <aside className="hero-panel" aria-label="Day 02 学习进度">
            <div className="panel-top"><span>MISSION / 02</span><span className="status-dot">ACTIVE</span></div>
            <div className="robot-sketch"><CubeSketch /></div>
            <div className="panel-metric"><span>Day 02 完成度</span><strong>{course.percentage}%</strong></div>
            <div className="progress-track"><span style={{ width: `${course.percentage}%` }} /></div>
            <p>{course.percentage ? "实验已开始，继续完成下一个检查点。" : "从 USD 的场景结构开始，不需要提前了解复杂 API。"}</p>
          </aside>
        </section>

        <section className="course-meta" id="overview"><div><span>CURRENT DAY</span><strong>Day 02 · USD 与 Prim</strong></div><div><span>PREREQUISITE</span><strong>Day 01 · 已完成</strong></div><div><span>LAB TARGET</span><strong>生成一个刚体方块</strong></div><div><span>DURATION</span><strong>约 90 分钟</strong></div></section>

        <section className="today-map section-shell">
          <div className="section-heading"><div><p className="kicker">DAY 02 / LEARNING PATH</p><h2>从空场景到第一个 Prim</h2></div><p>沿用 Day 01 的生命周期，只在 <code>reset()</code> 之前加入场景设计。今天不碰机器人和强化学习。</p></div>
          <div className="map-grid">
            <article className="map-card"><span>01</span><div><small>20 MIN</small><h3>URDF → USD</h3><p>区分机器人运动学树与场景树。</p></div></article>
            <article className="map-card"><span>02</span><div><small>20 MIN</small><h3>读懂生成</h3><p>区分配置对象与生成函数。</p></div></article>
            <article className="map-card"><span>03</span><div><small>25 MIN</small><h3>运行实验</h3><p>生成地面、灯光与刚体方块。</p></div></article>
            <article className="map-card"><span>04</span><div><small>25 MIN</small><h3>做两次修改</h3><p>改变颜色与初始位置并验证。</p></div></article>
          </div>
        </section>

        <section className="lesson-layout section-shell" id="lesson">
          <aside className="lesson-nav">
            <div className="lesson-nav-head"><span>DAY 02</span><strong>{course.completed} / {day02TaskIds.length}</strong></div>
            <ol><li><a href="#day02-part-1"><span>01</span>URDF、USD 与 Prim</a></li><li><a href="#day02-part-2"><span>02</span>配置驱动生成</a></li><li><a href="#day02-part-3"><span>03</span>运行方块实验</a></li><li><a href="#day02-part-4"><span>04</span>修改并验证</a></li><li><a href="#checkpoint"><span>✓</span>今日检查点</a></li></ol>
            <div className="nav-note"><span>今日主线</span><p>Stage 是世界，Prim 是节点，路径是地址。</p></div>
          </aside>

          <div className="lesson-content">
            <article className="lesson-part" id="day02-part-1">
              <LessonHeader number="01" meta="20 MIN · CONCEPT" title="URDF、USD 与两种“树”" />
              <div className="lesson-question">
                <span>FROM YOUR QUESTION</span>
                <h3>“我们以前用 URDF 描述机器人，USD 又是场景树，它们有什么区别？”</h3>
                <p>它们都使用层级结构，但服务的对象和父子关系的含义并不相同。</p>
              </div>
              <div className="format-compare">
                <article>
                  <div className="format-badge">URDF</div>
                  <p className="format-role">机器人的装配说明书</p>
                  <code>robot → link → joint → link</code>
                  <p>主要描述一个机器人的连杆、关节、惯量、视觉和碰撞模型。父子关系通常表达明确的机械连接。</p>
                </article>
                <article>
                  <div className="format-badge usd">USD</div>
                  <p className="format-role">整个仿真实验室</p>
                  <code>/World → Robot / Ground / Light</code>
                  <p>可以同时组织机器人、环境、相机、灯光、材质和物理属性。父子关系首先表达场景的命名空间。</p>
                </article>
              </div>
              <div className="format-table-wrap">
                <table className="format-table">
                  <thead><tr><th>对比</th><th>URDF</th><th>USD</th></tr></thead>
                  <tbody>
                    <tr><th>主要范围</th><td>一个机器人机构</td><td>完整仿真世界</td></tr>
                    <tr><th>树的含义</th><td>Link 与 Joint 的运动学树</td><td>Prim 的场景命名空间树</td></tr>
                    <tr><th>常见内容</th><td>连杆、关节、惯量、碰撞</td><td>机器人、地面、灯光、相机、材质</td></tr>
                    <tr><th>典型用途</th><td>ROS 与机器人模型交换</td><td>Isaac Sim 场景组合和仿真</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="callout warning format-warning"><b>最容易混淆的地方</b><p>USD 中一个 Prim 位于另一个 Prim 下面，并不自动表示它们通过机械关节连接。关节和刚体行为需要额外的 USD Physics / PhysX 属性与关系来定义。</p></div>
              <div className="asset-pipeline">
                <span>ISAAC LAB 中的机器人工作流</span>
                <div className="pipeline-steps"><b>URDF<br /><small>机器人源文件</small></b><i>→</i><b>URDF Importer<br /><small>导入或转换</small></b><i>→</i><b>USD Asset<br /><small>仿真资产</small></b><i>→</i><b>Robot Prim<br /><small>/World/.../Robot</small></b><i>→</i><b>Articulation<br /><small>Isaac Lab 控制接口</small></b></div>
                <p>可以用 <code>UrdfFileCfg</code> 让导入器处理 URDF，也可以提前转换后用 <code>UsdFileCfg</code> 加载。无论入口是哪一种，机器人进入仿真后都会成为 Stage 中的一组 Prim。</p>
              </div>
              <p className="lead-copy">USD Stage 可以理解成一棵场景树；每个物体或分组都是一个 Prim，并通过唯一的绝对路径定位。</p>
              <div className="usd-tree" aria-label="USD Prim 层级">
                <div><span className="tree-path root">/World</span><b>Stage 的默认根节点</b></div>
                <div className="tree-child"><span className="tree-path">/World/Ground</span><b>地面 Prim</b></div>
                <div className="tree-child"><span className="tree-path">/World/Light</span><b>灯光 Prim</b></div>
                <div className="tree-child"><span className="tree-path">/World/Lab</span><b>用于分组的 Xform Prim</b></div>
                <div className="tree-grandchild"><span className="tree-path accent-path">/World/Lab/Cube</span><b>今天生成的方块 Prim</b></div>
              </div>
              <div className="callout"><b>路径就是身份</b><p><code>/World/Lab/Cube</code> 不是文件路径，而是 Prim 在 Stage 场景树中的地址。斜杠表示父子层级。</p></div>
              <Day02Task id="usd-model" checked={tasks["usd-model"]} onToggle={course.toggleTask} title="我能区分 URDF 运动学树与 USD 场景树" detail="URDF 主要描述机器人机构；USD 组织完整世界，机器人只是其中一棵 Prim 子树。" />
              <Day02Task id="prim-path" checked={tasks["prim-path"]} onToggle={course.toggleTask} title={<>我能读懂 <code>/World/Lab/Cube</code> 的层级</>} detail="Cube 位于 Lab 下，Lab 位于 World 下。" />
            </article>

            <article className="lesson-part" id="day02-part-2">
              <LessonHeader number="02" meta="20 MIN · READ" title="配置描述，func 生成" />
              <p>Isaac Lab 常用“配置对象 + 生成函数”来创建 Prim。先描述它是什么，再决定把它放在哪里。</p>
              <div className="code-study single-code">
                <div className="code-tabs"><span className="static-tab">day02_spawn_prims.py</span></div>
                <div className="code-panel"><pre><code>{`cube_cfg = sim_utils.CuboidCfg(\n    # 方块在 x、y、z 方向的完整尺寸 [m]\n    size=(0.5, 0.5, 0.5),\n\n    # 启用动态刚体：方块会受到重力并产生速度\n    rigid_props=sim_utils.RigidBodyPropertiesCfg(),\n\n    # 设置质量 [kg]；惯量可根据几何与质量计算\n    mass_props=sim_utils.MassPropertiesCfg(mass=1.0),\n\n    # 添加碰撞形状，否则方块会穿过地面\n    collision_props=sim_utils.CollisionPropertiesCfg(),\n\n    # 只改变显示颜色，不影响质量与碰撞\n    visual_material=sim_utils.PreviewSurfaceCfg(\n        diffuse_color=(0.2, 0.8, 0.3)\n    ),\n)\n\n# cfg 描述“生成什么”；func 决定“生成在哪里”\ncube_cfg.func(\n    "/World/Lab/Cube",\n    cube_cfg,\n    # 初始位置 [m]：方块中心位于地面上方 1.5 m\n    translation=(0.0, 0.0, 1.5),\n)`}</code></pre><p><b>读代码时分成两段</b><code>CuboidCfg</code> 描述尺寸、物理与外观；<code>cfg.func</code> 指定路径和初始位姿，真正把 Prim 放入 Stage。</p></div>
              </div>
              <div className="property-grid"><div><span>SIZE</span><b>定义几何尺寸 [m]</b></div><div><span>RIGID PROPS</span><b>启用动态刚体行为</b></div><div><span>MASS PROPS</span><b>设置质量与惯量依据</b></div><div><span>COLLISION PROPS</span><b>添加可碰撞形状</b></div><div><span>VISUAL MATERIAL</span><b>只决定显示外观</b></div><div><span>CFG.FUNC</span><b>在指定路径生成 Prim</b></div></div>
              <details className="full-source">
                <summary><span><b>完整带注释脚本</b><small>内容直接读取自 labs/day02_spawn_prims.py</small></span><i>展开源码</i></summary>
                <div className="full-source-head"><span>FULL SOURCE · PYTHON</span><button type="button" onClick={async () => { await navigator.clipboard.writeText(day02LabSource); notify("完整脚本已复制"); }}>复制完整代码</button></div>
                <pre><code>{day02LabSource}</code></pre>
              </details>
              <Day02Task id="config-spawn" checked={tasks["config-spawn"]} onToggle={course.toggleTask} title="我能区分配置与生成两个步骤" detail="配置负责描述；func 负责在指定路径创建。" />
            </article>

            <article className="lesson-part" id="day02-part-3">
              <LessonHeader number="03" meta="25 MIN · LAB" title="运行第一个方块实验" />
              <p>实验脚本在学习网站仓库中，不会修改 Isaac Lab 源码。它沿用 Day 01 的 App → Context → Reset → Step 主线。</p>
              <Command label="进入 Isaac Lab 并激活环境" command={`cd /home/yanke/IsaacLab\nsource /home/yanke/env_isaaclab/bin/activate`} notify={notify} />
              <Command label="运行 Day 02 实验" command={`./isaaclab.sh -p ${labPath} --viz kit`} featured notify={notify} />
              <div className="lab-expectation"><div><span>01</span><p>窗口中出现地面、灯光和绿色方块。</p></div><div><span>02</span><p>方块从 z=1.5 m 开始下落。</p></div><div><span>03</span><p>方块与地面碰撞后静止，而不是穿过去。</p></div></div>
              <a className="source-link" href={labDownloadUrl} download>查看或下载完整实验脚本 <span>↗</span></a>
              <div className="callout warning"><b>如果方块不下落</b><p>检查是否同时设置了 <code>rigid_props</code> 和 <code>collision_props</code>；再确认场景设计发生在 <code>sim.reset()</code> 之前。</p></div>
              <Day02Task id="run-lab" checked={tasks["run-lab"]} onToggle={course.toggleTask} title="Day 02 脚本成功启动" detail="看到了仿真窗口，或无界面模式没有异常退出。" />
              <Day02Task id="observe-physics" checked={tasks["observe-physics"]} onToggle={course.toggleTask} title="我观察到了方块下落并与地面碰撞" detail="这证明刚体、重力与碰撞配置都已生效。" />
            </article>

            <article className="lesson-part" id="day02-part-4">
              <LessonHeader number="04" meta="25 MIN · MODIFY" title="只改一个变量，再观察" />
              <p>复制脚本到你自己的实验文件也可以。每次只改一个变量、重新运行并描述变化，这比一次改很多参数更容易建立因果关系。</p>
              <div className="experiment-grid">
                <div><span>EXPERIMENT A</span><h3>把方块改成橙色</h3><pre><code>diffuse_color=(1.0, 0.25, 0.05)</code></pre><p>RGB 每一项范围是 0.0 到 1.0。</p></div>
                <div><span>EXPERIMENT B</span><h3>提高释放位置</h3><pre><code>translation=(0.0, 0.0, 3.0)</code></pre><p>只改变 z，预测它会下落更久。</p></div>
              </div>
              <div className="sequence-card"><span>SCENE LIFECYCLE</span><div><b>design_scene()</b><i>→</i><b>sim.reset()</b><i>→</i><b>sim.step() ↻</b></div><p>场景结构先创建，reset 再初始化物理句柄，之后循环推进。</p></div>
              <Day02Task id="change-color" checked={tasks["change-color"]} onToggle={course.toggleTask} title="我修改并验证了方块颜色" detail="运行结果与修改后的 RGB 值一致。" />
              <Day02Task id="change-position" checked={tasks["change-position"]} onToggle={course.toggleTask} title="我修改并验证了方块高度" detail="能够先预测变化，再用仿真验证。" />
            </article>

            <Day02Quiz saved={course.progress.quizAnswers} passed={tasks["quiz-done"]} onCheck={course.setQuiz} />
          </div>
        </section>

        <section className="debrief section-shell" id="debrief">
          <div className="section-heading inverse"><div><p className="kicker">DAY 02 / DEBRIEF</p><h2>这次你真的创造了场景</h2></div><p>记录路径、生成或物理属性中的卡点。Day 03 会据此决定继续巩固，还是进入 RigidObject 与 Articulation。</p></div>
          <div className="debrief-grid">
            <div className="reflection-card">
              <label htmlFor="day02-confidence">今天的理解程度 <output>{course.progress.confidence} / 5</output></label>
              <input id="day02-confidence" type="range" min="1" max="5" value={course.progress.confidence} onChange={(event) => course.setReflection({ confidence: Number(event.target.value) })} />
              <div className="range-labels"><span>还很模糊</span><span>可以独立修改</span></div>
              <label htmlFor="day02-difficulty">最卡的地方</label>
              <select id="day02-difficulty" value={course.progress.difficulty} onChange={(event) => course.setReflection({ difficulty: event.target.value as Day02Difficulty })}>{Object.entries(difficultyLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
              <label htmlFor="day02-notes">学习笔记 / 错误信息</label>
              <textarea id="day02-notes" rows={6} value={course.progress.notes} onChange={(event) => course.setReflection({ notes: event.target.value })} placeholder="例如：理解了路径层级；还不清楚 rigid_props 和 collision_props 为什么要分开……" />
              <p className="autosave"><span /> 自动保存在当前浏览器</p>
            </div>
            <div className={`next-card ${course.allComplete ? "unlocked" : ""}`}>
              <div className="next-label">NEXT MISSION</div><span className="lock-icon">{course.allComplete ? "✓" : "⌁"}</span><p>DAY 03 · 尚未生成</p>
              <h3>{course.allComplete ? "Day 02 报告可以生成了" : "完成实验后再决定下一步"}</h3>
              <p>下一课不会自动跳到机器人；会先根据你对 USD、生成配置和刚体属性的掌握情况判断。</p>
              <button className="button report-button" type="button" disabled={!course.allComplete} onClick={buildReport}>{course.allComplete ? "生成 Day 02 学习报告" : `还剩 ${day02TaskIds.length - course.completed} 个检查点`}</button>
              <p className="privacy-note">所有进度只存于你的浏览器，不会上传服务器。</p>
            </div>
          </div>
        </section>
      </main>

      <dialog ref={reportDialog}>
        <div className="dialog-head"><div><p>DAY 02 / DEBRIEF</p><h2>学习报告已生成</h2></div><button className="icon-button" type="button" onClick={() => reportDialog.current?.close()}>×</button></div>
        <p>复制报告并发回对话，我会据此设计 Day 03。</p><textarea rows={14} readOnly value={report} />
        <div className="dialog-actions"><button className="button secondary" type="button" onClick={() => { const url = URL.createObjectURL(new Blob([report], { type: "text/markdown;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "isaaclab-day02-report.md"; link.click(); URL.revokeObjectURL(url); }}>下载 .md</button><button className="button primary" type="button" onClick={copyReport}>复制学习报告</button></div>
      </dialog>
    </>
  );
}
