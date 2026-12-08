import { createContext, useEffect, useState } from "react";
import { getUser } from "./services/auth.api.js";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    const getAndSetUser = async () => {
      try {
        const data = await getUser();
        setUser(data);
      } catch (error) {
        console.error(error);
        localStorage.removeItem("token");
      } finally {
        setIsLoading(false);
      }
    };

    getAndSetUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, setUser, isLoading, setIsLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};