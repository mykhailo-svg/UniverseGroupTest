import { useState } from "react";
import { $api } from "../config/api";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const register = async () => {
    const registerResponse = await $api.post("/auth/register", {
      email,
      password,
    });

    if (registerResponse) {
      localStorage.setItem("token", registerResponse.data.token);
      alert("Registered");
      window.location.href = "/";
    } else alert("Failed to register");
  };

  return (
    <div style={{ padding: 20 }}>
      <h3>Register</h3>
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
      <button onClick={register}>Register</button>
    </div>
  );
}
