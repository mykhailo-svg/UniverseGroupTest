import React, { useEffect, useState } from "react";

type Project = {
  id: string;
  owner: string;
  name: string;
  url: string;
  stars: number;
  forks: number;
  issues: number;
  created_at_unix: number;
  status: string;
};

const API = process.env.REACT_APP_API_URL || "http://localhost:4000";

export default function Projects() {
  const [list, setList] = useState<Project[]>([]);
  const [input, setInput] = useState("");

  const token = () => localStorage.getItem("token") || "";

  async function fetchList() {
    const res = await fetch(API + "/projects", {
      headers: { Authorization: "Bearer " + token() },
    });
    if (res.status === 401) {
      setList([]);
      return;
    }
    const d = await res.json();
    setList(d);
  }

  useEffect(() => {
    fetchList();
  }, []);

  async function add() {
    const res = await fetch(API + "/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token(),
      },
      body: JSON.stringify({ fullName: input }),
    });
    if (res.ok) {
      setInput("");
      fetchList();
    } else {
      const err = await res.json();
      alert(JSON.stringify(err));
    }
  }

  async function remove(id: string) {
    await fetch(API + "/projects/" + id, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token() },
    });
    fetchList();
  }
  async function update(id: string) {
    await fetch(API + "/projects/" + id + "/update", {
      method: "POST",
      headers: { Authorization: "Bearer " + token() },
    });
    fetchList();
  }

  return (
    <div style={{ padding: 20 }}>
      <h3>Projects</h3>
      <div>
        <input
          placeholder="owner/repo"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button onClick={add}>Add</button>
        <button onClick={fetchList}>Refresh</button>
      </div>
      <table border={1} cellPadding={6} style={{ marginTop: 10 }}>
        <thead>
          <tr>
            <th>Owner</th>
            <th>Name</th>
            <th>URL</th>
            <th>stars</th>
            <th>forks</th>
            <th>issues</th>
            <th>created_unix</th>
            <th>status</th>
            <th>actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id}>
              <td>{p.owner}</td>
              <td>{p.name}</td>
              <td>
                <a href={p.url} target="_blank" rel="noreferrer">
                  open
                </a>
              </td>
              <td>{p.stars}</td>
              <td>{p.forks}</td>
              <td>{p.issues}</td>
              <td>{p.created_at_unix}</td>
              <td>{p.status}</td>
              <td>
                <button onClick={() => update(p.id)}>Update</button>
                <button onClick={() => remove(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
