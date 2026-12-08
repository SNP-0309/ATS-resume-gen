import { useContext } from "react";
import { AuthContext } from "../auth.context.jsx";
import {
  loginUser,
  registerUser,
  logoutUser,
} from "../services/auth.api.js";


export const useAuth = () => {
  const { user, setUser, isLoading, setIsLoading } =
    useContext(AuthContext);

  const handleLogin = async ({ email, password }) => {
    const userData = await loginUser({ email, password });
    setUser(userData.user || userData);
    return true;
  };

  const handleRegister = async ({ name, email, password }) => {
    const userData = await registerUser({
      name,
      email,
      password,
    });
    setUser(userData.user || userData);
    return true;
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);
    }
  };

  return {
    user,
    setUser,
    isLoading,
    setIsLoading,
    handleLogin,
    handleRegister,
    handleLogout,
  };
};