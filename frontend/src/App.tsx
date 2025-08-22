import { BrowserRouter, Link, useLocation } from "react-router-dom";
import { AppBar, Toolbar, Button, Container, Box } from "@mui/material";
import { AuthProvider } from "./providers/AuthProvider";
import { Router, ROUTES } from "./Router";

const PAGE_CONTAINER_LAYOUT_SIZE = { mt: 4 };

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Navbar */}
        <AppBar position="static">
          <Toolbar>
            <Box sx={{ flexGrow: 1 }}>
              <NavLinks />
            </Box>
          </Toolbar>
        </AppBar>

        <Container sx={PAGE_CONTAINER_LAYOUT_SIZE}>
          <Router />
        </Container>
      </BrowserRouter>
    </AuthProvider>
  );
}

function NavLinks() {
  const location = useLocation();
  return ROUTES.map((route) => {
    const isActive = location.pathname === route.path;
    return (
      <Button
        key={route.path}
        component={Link}
        to={route.path}
        color="inherit"
        sx={{
          fontWeight: isActive ? "bold" : "normal",
          textDecoration: isActive ? "underline" : "none",
        }}
      >
        {route.title}
      </Button>
    );
  });
}
