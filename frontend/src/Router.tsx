import { Link, Route, Routes } from "react-router-dom";
import Projects from "./pages/Projects";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useAuth } from "./providers/AuthProvider/useAuth";
import { Box, Button, Paper, Typography } from "@mui/material";

type RouterProps = {};

type RouteConfig = {
  title: string;
  element: JSX.Element;
  protected?: boolean;
  path: string;
};

export const ROUTES_PATHS = {
  home: "/",
  login: "/login",
  register: "/register",
};

export const ROUTES: RouteConfig[] = [
  {
    path: ROUTES_PATHS.home,
    element: <Projects />,
    protected: true,
    title: "Projects",
  },
  {
    path: ROUTES_PATHS.login,
    element: <Login />,
    title: "Login",
  },
  {
    title: "Register",
    path: ROUTES_PATHS.register,
    element: <Register />,
  },
];

export const Router: React.FC<RouterProps> = () => {
  const { data: authData } = useAuth();

  return (
    <>
      <Routes>
        {ROUTES.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              authData.authorized || !route.protected ? (
                route.element
              ) : (
                <ProtectedPagePlaceholder />
              )
            }
          />
        ))}
      </Routes>
    </>
  );
};

function ProtectedPagePlaceholder() {
  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="80vh"
    >
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3, textAlign: "center" }}>
        <Typography variant="h6" gutterBottom>
          Authorize Please
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          You need to log in to access this page.
        </Typography>
        <Button
          variant="contained"
          component={Link}
          to={ROUTES_PATHS.login}
          sx={{ mt: 2 }}
        >
          Login
        </Button>
      </Paper>
    </Box>
  );
}
