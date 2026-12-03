# UI 改造路线图（Console）

上游：[agentscope-ai/QwenPaw](https://github.com/agentscope-ai/QwenPaw)（Apache-2.0）
本仓：`dinggouhua/QwenPaw`，`main` 只做上游同步，不直接提交。

## 分支

| 分支 | 范围 |
|---|---|
| `ui/p0-foundation` | 一致性打底：token 收敛、圆角边框、工具聚合、空状态 |
| `ui/p1-theme-density` | 主题与可读性：双主题+分区表面、字号密度、会话列宽 |
| `ui/p2-inspector` | 能力扩展：右侧 Inspector、主题 ZIP |

每个分支一个主题、可单独验收；合并顺序 P0 → P1 → P2（P1/P2 允许从 P0 拉出）。

## P0 · 打底

- [ ] #2 收敛设计 token：硬编码颜色/圆角/间距 → `--app-*`
- [ ] #3 统一圆角 8/10/16、1px 边框、移除渐变
- [ ] #4 工具调用按 run 聚合为折叠条
- [ ] #5 统一空状态组件

## P1 · 主题与可读性

- [ ] #6 light/dark 双主题 + 分区表面（chrome/sidebar/content）
- [ ] #7 字号与密度偏好（12–20px + compact）
- [ ] #8 会话列 900px 居中

## P2 · 能力扩展

- [ ] #9 右侧 Inspector：文件与 artifact 就地预览
- [ ] #10 主题 ZIP 导入/导出

## 已知遗留（待并入对应 issue）

- 聊天区 Markdown 表格排版：上游 `@agentscope-ai/chat` 的 vendor 样式给单元格 `white-space: pre`、
  表格 `display:block; width:max-content`，中文不换行且横向滚。需要在 app 层加覆盖（cells 允许换行、
  `word-break: normal` + `overflow-wrap: break-word`），并补 heading 层级。归入 #3 / #4 的验收里。

## 约定

- 设计参考：ekko-studio（BSL-1.1）只借鉴思路与比例，**不复制源码**。
- 所有源码拉取、依赖安装、构建与测试在 Simular Box 上进行，不在生产容器里跑。
- 不主动向上游提 PR；先在 fork 内验收。
