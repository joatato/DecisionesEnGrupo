import { AVATARS, type User } from "../types";
import { generateId } from "./roomCode";

const USER_KEY = "deg:user";

export function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    if (!parsed.userId || !parsed.name) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveUser(user: User): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function createUser(name: string, avatar: string): User {
  const user: User = { userId: generateId("u"), name: name.trim(), avatar };
  saveUser(user);
  return user;
}

export function randomAvatar(): string {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}
