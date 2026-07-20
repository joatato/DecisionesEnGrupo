import { useCallback, useState } from "react";
import type { User } from "../types";
import { loadUser, saveUser } from "../lib/user";

export function useUser() {
  const [user, setUserState] = useState<User | null>(() => loadUser());

  const setUser = useCallback((next: User) => {
    saveUser(next);
    setUserState(next);
  }, []);

  return { user, setUser };
}
