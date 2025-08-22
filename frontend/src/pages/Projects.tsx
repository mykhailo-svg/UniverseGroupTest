import React, { useEffect, useState } from 'react'
import { api } from '../api'

type Project = {
  id: string;
  owner: string;
  name: string;
  fullName: string;
  htmlUrl?: string;
  stars?: number;
  forks?: number;
  issues?: number;
  ghCreatedUnix?: number;
  status: 'PENDING' | 'READY' | 'ERROR';
};

export default function Projects() {
  const [items, setItems] = useState<Project[]>([]);
  const [path, setPath] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await api('/projects');
      setItems(data);
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      await api('/projects', { method: 'POST', body: JSON.stringify({ path }) });
      setPath('');
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  const refresh = async (id: string) => {
    await api(`/projects/${id}/refresh`, { method: 'PUT' });
    await load();
  };

  const remove = async (id: string) => {
    await api(`/projects/${id}`, { method: 'DELETE' });
    setItems(items.filter(x => x.id !== id));
  };

  return (
    <div>
      <form onSubmit={add} style={{display:'flex', gap:8, marginBottom:12}}>
        <input placeholder="owner/repo"
               value={path}
               onChange={e=>setPath(e.target.value)}
               style={{flex:1}} />
        <button type="submit" disabled={loading}>Add</button>
      </form>

      {error && <div style={{color:'red'}}>{error}</div>}

      <table border={1} cellPadding={6} cellSpacing={0} width="100%">
        <thead>
          <tr>
            <th>Owner</th>
            <th>Name</th>
            <th>URL</th>
            <th>Stars</th>
            <th>Forks</th>
            <th>Open issues</th>
            <th>Created (UTC Unix)</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(p => (
            <tr key={p.id}>
              <td>{p.owner}</td>
              <td>{p.name}</td>
              <td>{p.htmlUrl ? <a href={p.htmlUrl} target="_blank" rel="noreferrer">{p.fullName}</a> : p.fullName}</td>
              <td>{p.stars ?? ''}</td>
              <td>{p.forks ?? ''}</td>
              <td>{p.issues ?? ''}</td>
              <td>{p.ghCreatedUnix ?? ''}</td>
              <td>{p.status}</td>
              <td>
                <button onClick={()=>refresh(p.id)}>Update</button>{' '}
                <button onClick={()=>remove(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && <div>No projects yet.</div>}
    </div>
  )
}
