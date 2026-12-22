function requiredNodes(nodes, predicate) {
  return nodes.filter((node) => node.required !== false && predicate(node));
}

function assertQuest(quest) {
  const ids = new Set(quest.nodes.map((node) => node.id));
  if (ids.size !== quest.nodes.length) {
    throw new Error("Skill node ids must be unique.");
  }
  const nodesById = new Map(quest.nodes.map((node) => [node.id, node]));
  for (const node of quest.nodes) {
    for (const prerequisite of node.prerequisites ?? []) {
      if (!ids.has(prerequisite)) {
        throw new Error(`Unknown prerequisite: ${prerequisite}`);
      }
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new Error(`Skill dependency cycle at: ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    for (const prerequisite of nodesById.get(id).prerequisites ?? []) visit(prerequisite);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of ids) visit(id);
}

function dependencyLoad(count) {
  if (count <= 2) return 1;
  if (count <= 6) return 2;
  if (count <= 10) return 3;
  if (count <= 14) return 4;
  return 5;
}

export function analyzeQuestGraph(quest) {
  assertQuest(quest);
  const nodesById = new Map(quest.nodes.map((node) => [node.id, node]));
  const unlocks = new Map(quest.nodes.map((node) => [node.id, []]));
  for (const node of quest.nodes) {
    for (const prerequisite of node.prerequisites ?? []) unlocks.get(prerequisite).push(node.id);
  }
  const closureMemo = new Map();
  const depthMemo = new Map();
  function closure(id) {
    if (closureMemo.has(id)) return closureMemo.get(id);
    const result = new Set();
    for (const prerequisite of nodesById.get(id).prerequisites ?? []) {
      result.add(prerequisite);
      for (const ancestor of closure(prerequisite)) result.add(ancestor);
    }
    closureMemo.set(id, result);
    return result;
  }
  function depth(id) {
    if (depthMemo.has(id)) return depthMemo.get(id);
    const prerequisites = nodesById.get(id).prerequisites ?? [];
    const result = prerequisites.length === 0
      ? 0
      : 1 + Math.max(...prerequisites.map(depth));
    depthMemo.set(id, result);
    return result;
  }
  return Object.fromEntries(quest.nodes.map((node) => {
    const prerequisiteCount = closure(node.id).size;
    return [node.id, {
      depth: depth(node.id),
      prerequisiteCount,
      prerequisiteIds: [...(node.prerequisites ?? [])],
      unlockIds: unlocks.get(node.id),
      load: dependencyLoad(prerequisiteCount),
    }];
  }));
}

export function projectNodeStates(quest, completed) {
  assertQuest(quest);
  return Object.fromEntries(
    quest.nodes.map((node) => {
      const prerequisitesMet = (node.prerequisites ?? []).every((id) => completed.has(id));
      return [node.id, completed.has(node.id) ? "complete" : prerequisitesMet ? "available" : "locked"];
    }),
  );
}

export function createQuestModel(quest) {
  assertQuest(quest);
  const nodesById = new Map(quest.nodes.map((node) => [node.id, node]));

  return {
    node(id) {
      return nodesById.get(id) ?? null;
    },
    nodeState(id, completed) {
      const node = nodesById.get(id);
      if (!node) return null;
      return projectNodeStates(quest, completed)[id];
    },
    tierComplete(tier, completed) {
      const nodes = requiredNodes(quest.nodes, (node) => node.tier === tier);
      return nodes.length > 0 && nodes.every((node) => completed.has(node.id));
    },
    branchComplete(branch, completed) {
      const nodes = requiredNodes(quest.nodes, (node) => node.branch === branch);
      return nodes.length > 0 && nodes.every((node) => completed.has(node.id));
    },
  };
}

export function serializeProgress(quest, progress) {
  return JSON.stringify({
    questId: quest.id,
    version: quest.version,
    completed: [...progress.completed],
    notes: progress.notes,
    sessions: progress.sessions,
    viewport: progress.viewport,
    openNode: progress.openNode,
  });
}

export function normalizeStoredProgress(quest, stored) {
  if (
    !stored ||
    stored.questId !== quest.id ||
    stored.version !== quest.version ||
    !Array.isArray(stored.completed)
  ) {
    return null;
  }

  const validIds = new Set(quest.nodes.map((node) => node.id));
  return {
    completed: new Set(stored.completed.filter((id) => validIds.has(id))),
    notes: stored.notes && typeof stored.notes === "object" ? stored.notes : {},
    sessions: Array.isArray(stored.sessions) ? stored.sessions : [],
    viewport: {
      x: Number(stored.viewport?.x) || 0,
      y: Number(stored.viewport?.y) || 0,
      zoom: Number(stored.viewport?.zoom) || 1,
    },
    openNode: validIds.has(stored.openNode) ? stored.openNode : null,
  };
}
