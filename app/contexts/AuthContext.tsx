
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

type User = {
  id: string;
  name: string;
  email: string;
};

type ExpenseSummary = {
  totalExpenses: number;
  monthlyExpenses: number;
  totalTransactions: number;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  expenseSummary: ExpenseSummary | null;
  refreshExpenseSummary: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [expenseSummary, setExpenseSummary] =
    useState<ExpenseSummary | null>(null);

  async function refreshExpenseSummary() {
    try {
      const response = await fetch("/api/dashboard/summary");

      if (!response.ok) {
        setExpenseSummary(null);
        return;
      }

      const data = await response.json();
      setExpenseSummary(data.summary);
    } catch (error) {
      console.error("Expense summary fetch error:", error);
    }
  }

  async function refreshUser() {
    try {
      const response = await fetch("/api/auth/me");

      if (!response.ok) {
        setUser(null);
        setExpenseSummary(null);
        return;
      }

      const data = await response.json();
      setUser(data.user);
    } catch (error) {
      console.error("User fetch error:", error);
      setUser(null);
      setExpenseSummary(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshUser();
  }, []);

  useEffect(() => {
    if (user) {
      refreshExpenseSummary();
    } else {
      setExpenseSummary(null);
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshUser,
        expenseSummary,
        refreshExpenseSummary,
      }}
    >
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
