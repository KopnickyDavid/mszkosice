/**
 * The article edit form sends its final photo list as JSON: an ordered array where each entry is
 * either an existing photo (by its storage key) or a newly picked file (by its index in the file
 * input). Photos missing from the plan are removed. `cover` is a position in the plan.
 */
export type NewsImagePlanEntry = { type: 'existing'; key: string } | { type: 'new'; index: number };

export type ParsedNewsImagePlan = {
  entries: NewsImagePlanEntry[];
  coverPosition: number;
};

/**
 * Validates an untrusted plan: unknown or duplicate existing keys and out-of-range or duplicate new
 * indices are dropped (a forged form cannot attach another article's photos). Invalid JSON keeps
 * the current photos unchanged, so a broken script never wipes an article's gallery.
 */
export function parseNewsImagePlan(
  rawPlan: string,
  rawCover: string,
  existingKeys: string[],
  newFileCount: number,
): ParsedNewsImagePlan {
  const known = new Set(existingKeys);
  const seenKeys = new Set<string>();
  const seenIndices = new Set<number>();
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawPlan);
  } catch {
    parsed = null;
  }

  if (!Array.isArray(parsed)) {
    return { entries: existingKeys.map((key) => ({ type: 'existing', key })), coverPosition: 0 };
  }

  const entries: NewsImagePlanEntry[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;

    if (entry.type === 'existing' && typeof entry.key === 'string' && known.has(entry.key) && !seenKeys.has(entry.key)) {
      seenKeys.add(entry.key);
      entries.push({ type: 'existing', key: entry.key });
    } else if (
      entry.type === 'new' &&
      typeof entry.index === 'number' &&
      Number.isInteger(entry.index) &&
      entry.index >= 0 &&
      entry.index < newFileCount &&
      !seenIndices.has(entry.index)
    ) {
      seenIndices.add(entry.index);
      entries.push({ type: 'new', index: entry.index });
    }
  }

  const cover = Number.parseInt(rawCover, 10);
  const coverPosition = Number.isInteger(cover) && cover >= 0 && cover < entries.length ? cover : 0;
  return { entries, coverPosition };
}
