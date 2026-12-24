export type JsonStats = {
  totalKeys: number;
  maxDepth: number;
  prettyBytes: number;
  minifiedBytes: number;
};

export type SearchResult = {
  matchedPaths: Set<string>;
  ancestorPaths: Set<string>;
  orderedMatches: string[];
};

export function parseInput(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch (firstErr) {
    // Fallback for escaped logs pasted without outer quotes: {\"key\":\"val\"}
    if (trimmed.includes('\\"')) {
      try {
        const unescaped = trimmed
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, "\\");
        return JSON.parse(unescaped);
      } catch {
        // Fall through to throw the original JSON.parse error
      }
    }
    throw firstErr;
  }
}

export function deepUnescape(value: unknown): unknown {
  if (typeof value === "string") {
    const trimmed = value.trim();
    const looksLikeJson =
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'));

    if (looksLikeJson) {
      try {
        return deepUnescape(JSON.parse(trimmed));
      } catch {
        return value;
      }
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(deepUnescape);
  }

  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = deepUnescape(val);
    }
    return result;
  }

  return value;
}

export function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }

  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }

  return value;
}

export function getJsonStats(data: unknown): JsonStats {
  let totalKeys = 0;
  let maxDepth = 0;

  function walk(node: unknown, depth: number) {
    if (depth > maxDepth) maxDepth = depth;

    if (Array.isArray(node)) {
      for (const item of node) walk(item, depth + 1);
    } else if (node !== null && typeof node === "object") {
      const entries = Object.entries(node);
      totalKeys += entries.length;
      for (const [, val] of entries) walk(val, depth + 1);
    }
  }

  walk(data, 0);

  const encoder = new TextEncoder();
  const prettyBytes = encoder.encode(JSON.stringify(data, null, 2)).length;
  const minifiedBytes = encoder.encode(JSON.stringify(data)).length;

  return { totalKeys, maxDepth, prettyBytes, minifiedBytes };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildJsonPath(parentPath: string, key: string | number): string {
  if (typeof key === "number") {
    return `${parentPath}[${key}]`;
  }
  // Use dot notation for clean identifiers, bracket notation for keys with spaces/hyphens
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
    return `${parentPath}.${key}`;
  }
  return `${parentPath}["${key.replace(/"/g, '\\"')}"]`;
}


export function findJsonMatches(data: unknown, query: string): SearchResult {
  const matchedPaths = new Set<string>();
  const ancestorPaths = new Set<string>();
  const orderedMatches: string[] = [];

  const q = query.trim().toLowerCase();
  if (!q) {
    return { matchedPaths, ancestorPaths, orderedMatches };
  }

  function walk(
    node: unknown,
    path: string,
    key: string | number | undefined,
    ancestors: string[]
  ) {
    const isArray = Array.isArray(node);
    const isObject = node !== null && typeof node === "object" && !isArray;
    const isContainer = isArray || isObject;

    const keyMatch =
      typeof key === "string" && key.toLowerCase().includes(q);

    const valueMatch =
      !isContainer &&
      (node === null ? "null" : String(node)).toLowerCase().includes(q);

    if (keyMatch || valueMatch) {
      matchedPaths.add(path);
      orderedMatches.push(path);
      for (const ancestor of ancestors) {
        ancestorPaths.add(ancestor);
      }
    }

    if (isArray) {
      const nextAncestors = [...ancestors, path];
      node.forEach((item, idx) => {
        walk(item, buildJsonPath(path, idx), idx, nextAncestors);
      });
    } else if (isObject) {
      const nextAncestors = [...ancestors, path];
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        walk(v, buildJsonPath(path, k), k, nextAncestors);
      }
    }
  }

  walk(data, "$", undefined, []);
  return { matchedPaths, ancestorPaths, orderedMatches };
}