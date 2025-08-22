import React, { useEffect, useState } from "react";
import { $api } from "../config/api";
import {
  Container,
  Typography,
  Stack,
  TextField,
  Button,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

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
    <Container sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        Projects
      </Typography>

      {/* Input + buttons */}
      <Stack direction="row" spacing={2} mb={2}>
        <TextField
          label="owner/repo"
          variant="outlined"
          size="small"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button variant="contained" color="primary" onClick={add}>
          Add
        </Button>
        <Button variant="outlined" onClick={fetchList}>
          Refresh
        </Button>
      </Stack>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Owner</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>URL</TableCell>
              <TableCell>Stars</TableCell>
              <TableCell>Forks</TableCell>
              <TableCell>Issues</TableCell>
              <TableCell>Created</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {list.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{p.owner}</TableCell>
                <TableCell>{p.name}</TableCell>
                <TableCell>
                  <a href={p.url} target="_blank" rel="noreferrer">
                    open
                  </a>
                </TableCell>
                <TableCell>{p.stars}</TableCell>
                <TableCell>{p.forks}</TableCell>
                <TableCell>{p.issues}</TableCell>
                <TableCell>{p.created_at_unix}</TableCell>
                <TableCell>{p.status}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => update(p.id)}
                    >
                      Update
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      onClick={() => remove(p.id)}
                    >
                      Delete
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}
