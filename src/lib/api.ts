import {
  get,
  onDisconnect,
  push,
  ref,
  remove,
  set,
  update,
} from "firebase/database";
import { db } from "../firebase";
import {
  YES_NO_OPTIONS,
  type Choice,
  type Group,
  type Option,
  type User,
  type VotingType,
} from "../types";
import { generateId, generateRoomCode } from "./roomCode";

function memberPayload(user: User, role: "admin" | "member") {
  return { name: user.name, avatar: user.avatar, role, joinedAt: Date.now() };
}

/** Create a new group with the current user as admin. Returns the group code. */
export async function createGroup(
  user: User,
  name: string,
  votingType: VotingType
): Promise<string> {
  const code = generateRoomCode();
  await set(ref(db, `groups/${code}`), {
    name: name.trim(),
    votingType,
    createdBy: user.userId,
    createdAt: Date.now(),
    members: { [user.userId]: memberPayload(user, "admin") },
  });
  return code;
}

/** Returns the group if it exists, otherwise null. */
export async function fetchGroup(code: string): Promise<Group | null> {
  const snap = await get(ref(db, `groups/${code}`));
  return snap.exists() ? (snap.val() as Group) : null;
}

/** Add the current user as a member of an existing group. */
export async function joinGroup(code: string, user: User): Promise<void> {
  await update(
    ref(db, `groups/${code}/members/${user.userId}`),
    memberPayload(user, "member")
  );
}

export interface NewProposalInput {
  title: string;
  description?: string;
  votingType: VotingType;
  options?: Option[];
}

/** Create a proposal inside a group. Returns the proposal id. */
export async function createProposal(
  code: string,
  user: User,
  input: NewProposalInput
): Promise<string> {
  const propId = generateId("p");
  const options =
    input.votingType === "yesno" ? YES_NO_OPTIONS : input.options ?? [];
  const payload = {
    title: input.title.trim(),
    createdBy: user.userId,
    createdByName: user.name,
    createdAt: Date.now(),
    votingType: input.votingType,
    status: "voting" as const,
    options,
    ...(input.description?.trim()
      ? { description: input.description.trim() }
      : {}),
  };
  await set(ref(db, `groups/${code}/proposals/${propId}`), payload);
  return propId;
}

export async function castVote(
  code: string,
  propId: string,
  userId: string,
  optionId: string
): Promise<void> {
  await set(ref(db, `groups/${code}/proposals/${propId}/votes/${userId}`), {
    optionId,
    ts: Date.now(),
  });
}

export async function setProposalStatus(
  code: string,
  propId: string,
  status: "voting" | "closed"
): Promise<void> {
  await update(ref(db, `groups/${code}/proposals/${propId}`), { status });
}

export async function deleteProposal(code: string, propId: string): Promise<void> {
  await remove(ref(db, `groups/${code}/proposals/${propId}`));
}

function liveVoteRef(code: string, userId: string) {
  return ref(db, `groups/${code}/live/${userId}`);
}

function presentRef(code: string, userId: string) {
  return ref(db, `groups/${code}/present/${userId}`);
}

/** Mark the user as present in the live room; auto-clean vote + presence on disconnect. */
export async function enterLiveRoom(code: string, userId: string): Promise<void> {
  onDisconnect(presentRef(code, userId)).remove();
  onDisconnect(liveVoteRef(code, userId)).remove();
  await set(presentRef(code, userId), true);
}

/** Remove presence and vote when the user leaves the room. */
export async function leaveLiveRoom(code: string, userId: string): Promise<void> {
  await remove(presentRef(code, userId));
  await remove(liveVoteRef(code, userId));
}

/** Send a floating reaction; it removes itself after a few seconds. */
export function sendReaction(code: string, emoji: string): void {
  const reactionsRef = ref(db, `groups/${code}/reactions`);
  const entry = push(reactionsRef, { emoji, ts: Date.now() });
  setTimeout(() => {
    remove(entry).catch(() => {});
  }, 4500);
}

/** Live room: cast/replace the current user's Sí/No vote. */
export async function castLiveVote(
  code: string,
  userId: string,
  choice: Choice
): Promise<void> {
  await set(liveVoteRef(code, userId), { choice, ts: Date.now() });
}

/** Live room: remove the current user's vote (back to neutral). */
export async function clearLiveVote(code: string, userId: string): Promise<void> {
  await remove(liveVoteRef(code, userId));
}

/** Live room: clear all votes to start fresh. */
export async function resetLive(code: string): Promise<void> {
  await remove(ref(db, `groups/${code}/live`));
}
