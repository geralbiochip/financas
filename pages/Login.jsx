import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mensagem, setMensagem] = useState('')

  async function entrar(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setMensagem(error ? error.message : '')
  }

  async function criarConta() {
    const { error } = await supabase.auth.signUp({ email, password })
    setMensagem(error ? error.message : 'Conta criada. Se pedido, confirma o e-mail e depois clica em Entrar.')
  }

  async function recuperar() {
    if (!email) return setMensagem('Escreve primeiro o teu e-mail.')
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    setMensagem(error ? error.message : 'Enviámos um e-mail para recuperar a palavra-passe.')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-600 via-teal-600 to-slate-800 p-4">
      <form onSubmit={entrar} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-7 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">💼</div>
          <h1 className="text-xl font-bold">Finanças Pessoais</h1>
          <p className="text-sm text-slate-500">Entra para ver as tuas contas</p>
        </div>
        <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} className="input" required />
        <input type="password" placeholder="Palavra-passe" value={password} onChange={e => setPassword(e.target.value)} className="input" required minLength={6} />
        <button className="btn btn-primary w-full">Entrar</button>
        <button type="button" onClick={criarConta} className="btn btn-ghost w-full">Criar conta</button>
        <button type="button" onClick={recuperar} className="w-full text-sm text-slate-500 underline">Esqueci-me da palavra-passe</button>
        {mensagem && <p className="rounded-lg bg-slate-50 p-2 text-sm text-slate-700">{mensagem}</p>}
      </form>
    </div>
  )
}
