import React, { useState } from 'react'

export default function Register({ onSuccess }: { onSuccess: ()=>void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setOk(null);
    try {
      const res = await fetch((import.meta as any).env.VITE_API_URL + '/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Register failed');
      setOk('Registered! You can now login.');
      onSuccess();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <form onSubmit={submit} style={{display:'grid', gap:8, maxWidth:400}}>
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button type="submit">Register</button>
      {ok && <div style={{color:'green'}}>{ok}</div>}
      {error && <div style={{color:'red'}}>{error}</div>}
    </form>
  )
}
