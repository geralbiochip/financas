import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { eliminar, guardarDiaInicio, inserir } from '../lib/db'
import { CATEGORIAS_BASE, rotuloPeriodo } from '../lib/format'

export default function Definicoes({ custom, recarregar, email, dia, alterarDia }) {
  const [nome, setNome] = useState('')
  const [novoDia, setNovoDia] = useState(dia)
  const [erro, setErro] = useState('')
  const [msg, setMsg] = useState('')

  async function adicionar(e) {
    e.preventDefault()
    const n = nome.trim()
    if (!n) return
    if (CATEGORIAS_BASE.some(c => c.toLowerCase() === n.toLowerCase())) return setErro('Essa categoria já existe.')
    try { await inserir('categorias', { nome: n }); setNome(''); setErro(''); recarregar() }
    catch (err) { setErro(err.message.includes('duplicate') ? 'Essa categoria já existe.' : err.message) }
  }

  async function guardarDia() {
    try {
      await guardarDiaInicio(novoDia)
      alterarDia(Number(novoDia))
      setMsg('Guardado.')
    } catch (err) { setMsg(err.message) }
  }

  const hoje = new Date()
  const exemplo = rotuloPeriodo(hoje.getFullYear(), hoje.getMonth() + 1, Number(novoDia))

  return (
    <>
      <div className="card space-y-3">
        <p className="font-semibold">Início do período financeiro</p>
        <p className="text-sm text-slate-500">
          Se recebes o vencimento no dia 20, o teu período começa no dia 20 e termina no dia 19 do mês seguinte.
          Escolhe 1 para usares o mês civil.
        </p>
        <div className="flex gap-2">
          <select className="input" value={novoDia} onChange={e => setNovoDia(Number(e.target.value))}>
            {Array.from({ length: 28 }, (_, i) => i + 1).map(d => <option key={d} value={d}>Dia {d}</option>)}
          </select>
          <button className="btn btn-primary" onClick={guardarDia}>Guardar</button>
        </div>
        <p className="text-xs text-slate-500">Exemplo: {exemplo}</p>
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
      </div>

      <div className="card space-y-3">
        <p className="font-semibold">Categorias</p>
        <p className="text-sm text-slate-500">Base: {CATEGORIAS_BASE.join(', ')}.</p>
        <form onSubmit={adicionar} className="flex gap-2">
          <input className="input" placeholder="Nova categoria" value={nome} onChange={e => setNome(e.target.value)} />
          <button className="btn btn-primary">Adicionar</button>
        </form>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <ul className="flex flex-wrap gap-2">
          {custom.map(c => (
            <li key={c.id} className="bg-slate-100 rounded-full px-3 py-1 text-sm">
              {c.nome}
              <button className="ml-2 text-slate-400 hover:text-red-600" onClick={async () => { await eliminar('categorias', c.id); recarregar() }}>✕</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="card space-y-2">
        <p className="font-semibold">Conta</p>
        <p className="text-sm text-slate-600">{email}</p>
        <button className="btn btn-ghost w-full" onClick={() => supabase.auth.signOut()}>Sair</button>
      </div>
    </>
  )
}
