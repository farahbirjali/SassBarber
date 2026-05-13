import { useState } from 'react'
import { login } from '../../api'
import { useStore } from '../../store'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) return
    setLoading(true)
    setError('')
    try {
      const r = await login({ email, password })
      const token = r.data.token
      const user = r.data.user
      localStorage.setItem('token', token)
      useStore.getState().setToken(token)
      useStore.getState().setUser(user)
      window.location.href = '/'
    } catch {
      setError('Email o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg">
            💇
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Peluquería Valencia</h1>
          <p className="text-gray-400 text-sm mt-1">Sistema de gestión</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">Email</label>
            <input type="email" className="input" value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="admin@peluqueria.es" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">Contraseña</label>
            <input type="password" className="input" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="••••••••" />
          </div>
          <button onClick={handleLogin} disabled={loading}
            className="btn-primary w-full py-3 text-base rounded-xl mt-2">
            {loading ? 'Entrando...' : 'Entrar →'}
          </button>
        </div>
      </div>
    </div>
  )
}
