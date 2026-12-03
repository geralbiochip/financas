import { useState } from 'react'
import SeletorMes from '../components/SeletorMes.jsx'
import { eliminar, guardarOrcamento } from '../lib/db'
import { eur } from '../lib/format'

export default function Orcamentos(p) {
  const [categoria, setCategoria] = useState(p.categorias[0])
  const [limite, setLimite] = useState('')
  const [erro, setErro] = useState('')

  async function guardar(e) {
    e.preventDefault()
    if (!limite || Number(limite) <= 0) return setErro('Introduz um limite maior que zero.')
    try {
      await guardarOrcamento(categoria, limite)
      setLimite(''); setErro(''); p.recarregar()
    } catch (err) { setErro(err.message) }
  }

  const gastoDe = (cat) => p.transacoes
    .filter(t => t.tipo === 'despesa' && t.categoria === cat)
    .reduce((s, t) => s + Number(t.valor), 0)

  return (
    <>
      <SeletorMes {...p} />
      <form onSubmit={guardar} className="card space-y-3">
        <p className="font-semibold">Definir orçamento mensal</p>
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={categoria} onChange={e => setCategoria(e.target.value)}>
            {p.categorias.map(c => <option key={c}>{c}</option>)}
          </select>
          <input className="input" type="number" step="0.01" min="0.01" placeholder="Limite (€)" value={limite} onChange={e => setLimite(e.target.value)} />
        </div>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button className="btn btn-primary w-full">Guardar orçamento</button>
        <p className="text-xs text-slate-500">Se já existir orçamento para a categoria, o limite é atualizado.</p>
      </form>

      {!p.orcamentos.length && <p className="text-center text-slate-500">Ainda não definiste orçamentos.</p>}
      {p.orcamentos.map(o => {
        const gasto = gastoDe(o.categoria)
        const pct = (gasto / Number(o.limite)) * 100
        const cor = pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-400' : 'bg-emerald-500'
        return (
          <div key={o.id} className="card space-y-2">
            <div className="flex justify-between">
              <p className="font-medium">{o.categoria}</p>
              <button className="text-slate-400 hover:text-red-600" onClick={async () => { await eliminar('orcamentos', o.id); p.recarregar() }}>✕</button>
            </div>
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
              <div className={`h-full ${cor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
            <p className="text-sm text-slate-600">
              {eur(gasto)} de {eur(o.limite)} · {pct >= 100 ? `excedido em ${eur(gasto - o.limite)}` : `restam ${eur(o.limite - gasto)}`}
            </p>
          </div>
        )
      })}
    </>
  )
}
