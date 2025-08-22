import React, { useEffect, useState } from "react";
import { $api } from "../config/api";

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

export default function Projects() {
  const [list, setList] = useState<Project[]>([]);
  const [input, setInput] = useState("");

  async function fetchList() {
    try {
      const res = await $api.get<Project[]>("/projects");
      setList(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        setList([]);
      } else {
        alert(
          "Failed to load projects: " + (err.response?.data || err.message)
        );
      }
    }
  }

  useEffect(() => {
    fetchList();
  }, []);

  async function add() {
    try {
      await $api.post("/projects", { fullName: input });
      setInput("");
      fetchList();
    } catch (err: any) {
      alert(JSON.stringify(err.response?.data || err.message));
    }
  }

  async function remove(id: string) {
    try {
      await $api.delete("/projects/" + id);
      fetchList();
    } catch (err: any) {
      alert(JSON.stringify(err.response?.data || err.message));
    }
  }

  async function update(id: string) {
    try {
      await $api.post("/projects/" + id + "/update");
      fetchList();
    } catch (err: any) {
      alert(JSON.stringify(err.response?.data || err.message));
    }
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
