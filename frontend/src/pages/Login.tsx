import { useState } from "react";
import { $api } from "../config/api";
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
} from "@mui/material";
import { useAuth } from "../providers/AuthProvider/useAuth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { setAuthData } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const loginResponse = await $api.post("/auth/login", { email, password });

    if (loginResponse.data.token) {
      localStorage.setItem("token", loginResponse.data.token);
      setAuthData((prevAuthData) => ({ ...prevAuthData, authorized: true }));

      alert("logged");

      navigate("/");
    } else alert("error: " + "Failed to log in");
  };

  return (
    <Container maxWidth="xs">
      <Paper elevation={3} sx={{ p: 4, mt: 8, borderRadius: 3 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Login
        </Typography>

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Email"
            variant="outlined"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            label="Password"
            type="password"
            variant="outlined"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button variant="contained" color="primary" fullWidth onClick={login}>
            Login
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
