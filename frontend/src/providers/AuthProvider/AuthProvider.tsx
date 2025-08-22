import { useMemo, useState, type ReactNode } from "react";
import { AuthContext, AuthContextType } from "./AuthContext";
import { getAuthToken } from "../../config/api";

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authData, setAuthData] = useState<AuthContextType["data"]>({
    authorized: Boolean(getAuthToken()),
  });

  const context = useMemo<AuthContextType>(
    () => ({
      data: authData,
      setAuthData,
    }),
    [authData, setAuthData]
  );

  return (
    <AuthContext.Provider value={context}>{children}</AuthContext.Provider>
  );
};
