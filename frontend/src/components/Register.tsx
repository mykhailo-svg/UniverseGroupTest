import React, { useState } from "react";
export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const reg = async () => {
    const res = await fetch(
      (process.env.REACT_APP_API_URL || "http://localhost:4000") +
        "/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }
    );
    const d = await res.json();
    if (d.token) {
      localStorage.setItem("token", d.token);
      alert("registered");
      window.location.href = "/";
    } else alert("error: " + JSON.stringify(d));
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
      <button onClick={reg}>Register</button>
    </div>
  );
}
