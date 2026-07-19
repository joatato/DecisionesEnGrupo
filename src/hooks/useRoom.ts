import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../firebase";
import type { Room } from "../types";

export function useRoom(code: string | undefined) {
  const [room, setRoom] = useState<Room | null | undefined>(undefined);

  useEffect(() => {
    if (!code) {
      setRoom(null);
      return;
    }
    const roomRef = ref(db, `rooms/${code}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
      setRoom(snapshot.exists() ? (snapshot.val() as Room) : null);
    });
    return () => unsubscribe();
  }, [code]);

  return room;
}
