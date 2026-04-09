# Codex Harness

面向 Codex 的 harness skill，用来处理复杂编码任务、长时间重构、多阶段计划和多 agent 协作。

它的核心不是“让 agent 更自由”，而是让复杂任务在推进过程中始终满足这四件事：

- 有清晰边界
- 有可执行计划
- 有真实验证
- 有可接班状态

这个 skill 采用双系统结构：

- `delivery system`：负责收敛边界、推进计划、实施改动、完成交付
- `critical system`：负责质疑方案、拦截补丁化、识别伪完成、阻止错误路径继续扩大

没有 `critical system` 的 harness，通常只会把错误更快地做大。

## 适用场景

适用于：

- 多模块、多阶段的复杂编码任务
- 大型重构、迁移、结构调整
- 需要 subagents 协作的长链路工作
- 希望降低 AI 产出中的补丁化、漂移和伪完成问题

不适用于：

- 单文件小改
- 局部且明确的简单 bug 修复
- 纯信息问答

## 设计重点

- 先定义任务边界，再编排 agent
- 一次只推进一个最小可验证单元
- 能机械验证的事情，不依赖模型自觉
- 每轮都留下交接信息，避免上下文断裂
- 在关键节点运行 `critical check`
- 用 `PASS / FLAG / BLOCK` 约束继续推进的资格

## 目录说明

```text
codex-harness/
  SKILL.md
  agents/
    openai.yaml
  references/
    planning-structure.md
  templates/
    TASK.md
    PLAN.md
    PROGRESS.md
    HANDOFF.md
```

其中：

- [SKILL.md](./codex-harness/SKILL.md) 是主 skill 定义
- [planning-structure.md](./codex-harness/references/planning-structure.md) 定义 `.planning/` 目录约定
- `templates/` 提供任务、计划、进度和交接模板

## 使用方式

### 通过 npx 安装

如果你已经把这个仓库发布到 npm：

```bash
npx codex-harness
```

如果你想直接从 GitHub 仓库安装：

```bash
npx github:yuguaa/codex-harness
```

默认会安装到：

```text
$CODEX_HOME/skills/codex-harness
```

如果没有设置 `CODEX_HOME`，则安装到：

```text
~/.codex/skills/codex-harness
```

常用参数：

```bash
npx github:yuguaa/codex-harness --force
npx github:yuguaa/codex-harness --target ~/.codex/skills
```

### 手动安装

1. 把 `codex-harness/` 放进你的 Codex skills 目录，或按你的技能加载方式引用它
2. 在复杂任务开始时触发 `codex-harness`
3. 对于 `L2` / `L3` 任务，按模板在项目根目录建立 `.planning/`
4. 在关键节点运行 `critical check`
5. 用 `PASS / FLAG / BLOCK` 决定是否继续推进

## 这份 skill 试图解决什么

它主要针对几类常见失控模式：

- 面多加水，水多加面
- 补丁摞补丁
- 抽象逃避真实边界
- 假验证与伪完成
- 子任务拆分失真
- 计划漂移
- 工具替代思考
- 复杂度转嫁给未来

## 一句话

Codex Harness 不是为了让 agent “做得更多”，而是为了让它在复杂任务里“做得更对”。
