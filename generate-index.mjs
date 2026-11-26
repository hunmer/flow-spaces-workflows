#!/usr/bin/env node
// flow-spaces-workflows — 商店索引生成
// 遍历仓库根下的 *.json 模板（排除 index.json / package.json），生成 index.json。
// 模板结构：{ id, name, description, data: { name, description, nodes, edges, agents? } }
// nodeCount 兼容 data.nodes 与顶层 nodes 两种来源。
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const repoDir = fileURLToPath(new URL('.', import.meta.url));

function fileMD5(filePath) {
  return createHash('md5').update(readFileSync(filePath)).digest('hex');
}

function fileMtime(filePath) {
  return statSync(filePath).mtime.toISOString();
}

function loadExistingIndex(indexPath) {
  if (!existsSync(indexPath)) return new Map();
  try {
    const items = JSON.parse(readFileSync(indexPath, 'utf-8'));
    return new Map((Array.isArray(items) ? items : []).map(item => [item.id, item]));
  } catch {
    return new Map();
  }
}

const indexPath = join(repoDir, 'index.json');
const existing = loadExistingIndex(indexPath);
const files = readdirSync(repoDir).filter(
  (f) => f.endsWith('.json') && f !== 'index.json' && f !== 'package.json' && !f.includes('backup'),
);
const index = files.map((filename) => {
  const filePath = join(repoDir, filename);
  const raw = readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw);
  const id = data.id || basename(filename, '.json');
  const md5 = fileMD5(filePath);
  const prev = existing.get(id);
  const updatedAt = (!prev || prev.md5 !== md5) ? fileMtime(filePath) : prev.updatedAt;
  const nodes = data.data?.nodes || data.nodes || [];
  const agents = data.data?.agents || data.agents || {};
  return {
    id,
    name: data.name || basename(filename, '.json'),
    description: data.description || '',
    filename,
    nodeCount: nodes.length || 0,
    agentCount: agents ? Object.keys(agents).length : 0,
    md5,
    updatedAt,
  };
});
writeFileSync(indexPath, JSON.stringify(index, null, 2), 'utf-8');
console.log(`[workflows] ${index.length} templates`);
