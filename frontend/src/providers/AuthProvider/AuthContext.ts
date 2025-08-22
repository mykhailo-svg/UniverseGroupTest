import { createContext, type Dispatch } from "react";

type AuthData = {
  authorized: boolean;
};

export type AuthContextType = {
  data: AuthData;
  setAuthData: Dispatch<React.SetStateAction<AuthData>>;
};

export const AuthContext = createContext<AuthContextType>({
  data: { authorized: false },
  setAuthData: () => {},
});
