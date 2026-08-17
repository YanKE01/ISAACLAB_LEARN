# Isaac Lab 学习

一个根据实际学习进度持续生长的 Isaac Lab 中文学习网站。

- Day 01：认识技术栈、检查本地环境、启动空场景，并理解最小仿真循环。
- Day 02：理解 USD Stage、Prim 与路径，通过配置生成第一个刚体方块。

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

学习进度、测验答案与复盘笔记保存在浏览器 `localStorage` 中，不会上传到服务器。

## GitHub Pages

推送到 `main` 或 `master` 后，GitHub Actions 会构建并部署 `dist`。首次使用时，在仓库 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。

## 课程更新方式

完成当前 Day 后，在页面底部生成学习报告并发送回学习对话。后续课程根据报告中的完成度、测验、信心分和卡点编写，不预设固定天数。

Day 02 的实验脚本位于 `labs/day02_spawn_prims.py`，可通过 Isaac Lab 的 Python 包装器直接运行。
