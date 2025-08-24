import { useState } from "react";
import { $api } from "../config/api";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper,
} from "@mui/material";
import { useAuth } from "../providers/AuthProvider/useAuth";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { setAuthData } = useAuth();

  const navigate = useNavigate();

  const register = async () => {
    try {
      const registerResponse = await $api.post("/auth/register", {
        email,
        password,
      });

      if (registerResponse) {
        localStorage.setItem("token", registerResponse.data.token);

        setAuthData((prevAuthData) => ({ ...prevAuthData, authorized: true }));

        alert("Registered successfully");
        navigate("/");
      }
    } catch (error) {
      alert("Failed to register");
    }
  };

  return (
    <Container maxWidth="xs">
      <Paper elevation={3} sx={{ p: 4, mt: 8, borderRadius: 3 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Register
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

          <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={register}
          >
            Register
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
