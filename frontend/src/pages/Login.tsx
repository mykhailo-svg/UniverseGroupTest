import { useState } from "react";
import { $api } from "../config/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const loginResponse = await $api.post("/auth/login", { email, password });

    if (loginResponse.data.token) {
      localStorage.setItem("token", loginResponse.data.token);
      alert("logged");
      window.location.href = "/";
    } else alert("error: " + "Failed to log in");
  };

  return (
    <div style={{ padding: 20 }}>
      <h3>Login</h3>
      <input
        placeholder="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />{" "}
      <br />
      <input
        placeholder="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />{" "}
      <br />
      <button onClick={login}>Login</button>
    </div>
  );
}
