import type { MyGroup } from "../types";

const GROUPS_KEY = "deg:groups";

export function loadMyGroups(): MyGroup[] {
  try {
    const raw = localStorage.getItem(GROUPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MyGroup[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(groups: MyGroup[]): void {
  localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
}

export function addMyGroup(group: MyGroup): MyGroup[] {
  const groups = loadMyGroups().filter((g) => g.code !== group.code);
  const next = [{ ...group }, ...groups];
  save(next);
  return next;
}

export function removeMyGroup(code: string): MyGroup[] {
  const next = loadMyGroups().filter((g) => g.code !== code);
  save(next);
  return next;
}

/** Keep the locally-stored group name in sync with the live one. */
export function touchMyGroup(code: string, name: string): void {
  const groups = loadMyGroups();
  const existing = groups.find((g) => g.code === code);
  if (existing && existing.name !== name) {
    existing.name = name;
    save(groups);
  }
}
