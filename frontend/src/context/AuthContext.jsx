import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

// Custom hook so components can just call useAuth() instead of useContext(AuthContext)
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Load the logged in user from localStorage on first render (keeps user logged in on refresh)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("buildflow_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (userData) => {
    localStorage.setItem("buildflow_user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("buildflow_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
