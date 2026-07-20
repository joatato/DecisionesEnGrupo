import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../firebase";
import type { Group } from "../types";

/** undefined = loading, null = does not exist */
export function useGroup(code: string | undefined) {
  const [group, setGroup] = useState<Group | null | undefined>(undefined);

  useEffect(() => {
    if (!code) {
      setGroup(null);
      return;
    }
    const groupRef = ref(db, `groups/${code}`);
    const unsubscribe = onValue(groupRef, (snapshot) => {
      setGroup(snapshot.exists() ? (snapshot.val() as Group) : null);
    });
    return () => unsubscribe();
  }, [code]);

  return group;
}
