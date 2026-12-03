import { useEffect, useState } from 'react'
import { atualizar, eliminar, inserir, listar } from '../lib/db'
import { eur } from '../lib/format'

export default function Metas() {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState({ nome: '', objetivo: '', prazo: '' })
  const [erro, setErro] = useState('')

  const carregar = async () => {
    try { setLista(await listar('metas', 'criado_em')) } catch (e) { setErro(e.message) }
  }
  useEffect(() => { carregar() }, [])

  async function adicionar(e) {
    e.preventDefault()
    if (!form.nome || !form.objetivo) return setErro('Preenche o nome e o objetivo.')
    try {
      await inserir('metas', { nome: form.nome, objetivo: Number(form.objetivo), prazo: form.prazo || null })
      setForm({ nome: '', objetivo: '', prazo: '' }); setErro(''); carregar()
    } catch (err) { setErro(err.message) }
  }

  async function depositar(m, sinal) {
    const txt = window.prompt(sinal > 0 ? 'Quanto queres adicionar (€)?' : 'Quanto queres retirar (€)?')
    const v = Number(String(txt || '').replace(',', '.'))
    if (!v || v <= 0) return
    const novo = Math.max(0, Number(m.atual) + sinal * v)
    await atualizar('metas', m.id, { atual: novo })
    carregar()
  }

  return (
    <>
      <form onSubmit={adicionar} className="card space-y-3">
        <p className="font-semibold">Nova meta de poupança</p>
        <input className="input" placeholder="Nome (ex.: Férias, Fundo de emergência)" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <input className="input" type="number" step="0.01" min="0.01" placeholder="Objetivo (€)" value={form.objetivo} onChange={e => setForm({ ...form, objetivo: e.target.value })} />
          <input className="input" type="date" value={form.prazo} onChange={e => setForm({ ...form, prazo: e.target.value })} />
        </div>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button className="btn btn-primary w-full">Criar meta</button>
      </form>

      {!lista.length && <p className="text-center text-slate-500">Ainda não tens metas.</p>}
      {lista.map(m => {
        const pct = Math.min((Number(m.atual) / Number(m.objetivo)) * 100, 100)
        const falta = Math.max(Number(m.objetivo) - Number(m.atual), 0)
        let sugestao = ''
        if (m.prazo && falta > 0) {
          const meses = Math.max(1, Math.ceil((new Date(m.prazo) - new Date()) / (30.44 * 86400000)))
          sugestao = `Para chegares a tempo: ${eur(falta / meses)} por mês.`
        }
        return (
          <div key={m.id} className="card space-y-2">
            <div className="flex justify-between">
              <p className="font-medium">{m.nome} {pct >= 100 && '🎉'}</p>
              <button className="text-slate-400 hover:text-red-600" onClick={async () => { if (window.confirm('Eliminar meta?')) { await eliminar('metas', m.id); carregar() } }}>✕</button>
            </div>
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-sm text-slate-600">{eur(m.atual)} de {eur(m.objetivo)} ({Math.round(pct)}%){m.prazo ? ` · até ${new Date(m.prazo).toLocaleDateString('pt-PT')}` : ''}</p>
            {sugestao && <p className="text-sm text-slate-500">{sugestao}</p>}
            <div className="flex gap-2">
              <button className="btn btn-ghost flex-1 text-sm" onClick={() => depositar(m, 1)}>+ Adicionar</button>
              <button className="btn btn-ghost flex-1 text-sm" onClick={() => depositar(m, -1)}>− Retirar</button>
            </div>
          </div>
        )
      })}
    </>
  )
}
