import { useEffect, useMemo, useState } from "react";
import {
  getCurrentUser,
  registerAccount,
  signIn,
  signOut,
} from "./services/authService";
import { AuthContext } from "./authContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active && error.status !== 401) {
          setSessionError(error.message);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    isLoading,
    sessionError,
    async login(email, password, rememberMe) {
      const signedInUser = await signIn(email, password, rememberMe);
      setUser(signedInUser);
      setSessionError("");
      return signedInUser;
    },
    async register(details) {
      const registeredUser = await registerAccount(details);
      setUser(registeredUser);
      setSessionError("");
      return registeredUser;
    },
    async logout() {
      await signOut();
      setUser(null);
    },
  }), [isLoading, sessionError, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
