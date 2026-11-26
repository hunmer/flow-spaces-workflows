# flow-spaces-workflows

[Flow Spaces](https://github.com/hunmer/flow_spaces) 工作流模板仓库（Agent Store 内容源）。

每个 `*.json` 是一个工作流模板：

```json
{
  "id": "my-workflow",
  "name": "示例工作流",
  "description": "…",
  "data": { "name": "…", "description": "…", "nodes": [], "edges": [], "agents": {} }
}
```

## 构建

```bash
node generate-index.mjs   # 或 pnpm build
```

生成 `index.json` 索引（name/description/filename/nodeCount/md5/updatedAt）。

## 新增模板

1. 在仓库根新增 `<id>.json`（`data.nodes` / `data.edges` 为画布结构，`agents` 可选：模板 agent 预设，导入时按 `templateId` 去重复用）
2. 跑 `node generate-index.mjs` 重新生成索引并提交

注：仓库根下的 `UUID/` 目录是本地运行时工作流（`execution_history/`、`versions/`、备份文件已被 .gitignore 忽略），不参与商店发布。
