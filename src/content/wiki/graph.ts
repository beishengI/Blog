import graphData from './graph.json';
import type { WikiLayer } from './index';

/**
 * 知识图谱数据（由 `scripts/gen-wiki-graph.mjs` 生成，勿手改）。
 * 节点 = 已登记的 wiki 文档；边 = 正文相对链接解析出的互链。
 */
export interface WikiGraphNode {
  slug: string;
  title: string;
  layer: WikiLayer;
  description: string;
  /** 入链数（被多少篇引用） */
  in: number;
  /** 出链数（引用了多少篇） */
  out: number;
  layerIdx: number;
  /** 运行期由布局计算：环内序号 / 环内总数 / 全局序号（不入 JSON） */
  ringIdx?: number;
  ringCount?: number;
  idx?: number;
}

export interface WikiGraph {
  layers: WikiLayer[];
  nodes: WikiGraphNode[];
  edges: [string, string][];
}

export const wikiGraph = graphData as unknown as WikiGraph;
