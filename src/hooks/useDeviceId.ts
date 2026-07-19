import { useState } from "react";
import { generateDeviceId } from "../lib/roomCode";

const STORAGE_KEY = "decisiones-en-grupo:deviceId";

export function useDeviceId(): string {
  const [deviceId] = useState(() => {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;
    const created = generateDeviceId();
    localStorage.setItem(STORAGE_KEY, created);
    return created;
  });
  return deviceId;
}
