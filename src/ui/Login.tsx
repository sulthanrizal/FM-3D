import { useState, type FormEvent } from 'react'
import { AKUN, useData } from '../data/store'

export function Login() {
  const login = useData((s) => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [salah, setSalah] = useState(false)
  const submit = (e: FormEvent) => { e.preventDefault(); setSalah(!login(email, password)) }
  return (
    <main className="login">
      <form onSubmit={submit}>
        <h1>FM-3D</h1>
        <p>Pantau gedung, ruangan, dan aset langsung dari model 3D-nya.</p>
        <label>Email<input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {salah && <p role="alert" className="salah">Email atau password tidak cocok.</p>}
        <button type="submit" className="primary wide">Masuk</button>
        <div className="demo">
          <small>Isi otomatis akun demo</small>
          <div className="row">{AKUN.map((a) => (
            <button key={a.email} type="button" className="ghost grow" onClick={() => { setEmail(a.email); setPassword(a.password); setSalah(false) }}>
              {a.role === 'admin' ? 'Admin' : 'Karyawan'}
            </button>
          ))}</div>
        </div>
      </form>
    </main>
  )
}
