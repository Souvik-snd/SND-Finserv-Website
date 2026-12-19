
import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

const DEMO_USER = {
  id: "demo-user-001",
  name: "SND Demo User",
  email: "demo@sndfinserv.com",
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const isAuthenticated = Boolean(user);

  const signIn = async ({ email, password }) => {
    setLoading(true);

    try {
      if (!import.meta.env.DEV) {
        return {
          success: false,
          message: "Authentication API is not connected yet.",
        };
      }

      const validEmail = email?.trim().toLowerCase();

      if (
        validEmail === "demo@sndfinserv.com" &&
        password === "Snd@12345"
      ) {
        setUser(DEMO_USER);

        return {
          success: true,
          user: DEMO_USER,
          message: "Login successful.",
        };
      }

      return {
        success: false,
        message: "Invalid email or password.",
      };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async () => {
    return {
      success: false,
      message: "Registration API is not connected yet.",
    };
  };

  const signOut = () => {
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      isAuthenticated,
      signIn,
      signUp,
      signOut,
    }),
    [user, loading, isAuthenticated]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
