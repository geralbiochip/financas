import { useMemo, useState } from 'react'
import SeletorMes from '../components/SeletorMes.jsx'
import FormularioTransacao from '../components/FormularioTransacao.jsx'
import RegistarVencimento from '../components/RegistarVencimento.jsx'
import { eliminarTransacao } from '../lib/db'
import { eur, exportarCSV } from '../lib/format'

export default function Transacoes(p) {
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState('todos')
  const [categoria, setCategoria] = useState('todas')
  const [aEditar, setAEditar] = useState(null)
  const cartoes = p.dividas.filter(d => d.tipo === 'cartao')

  const lista = useMemo(() => p.movimentos.filter(t =>
    (tipo === 'todos' || t.tipo === tipo) &&
    (categoria === 'todas' || t.categoria === categoria) &&
    (!texto || `${t.descricao || ''} ${t.categoria}`.toLowerCase().includes(texto.toLowerCase()))
  ), [p.movimentos, texto, tipo, categoria])

  const origem = (t) => {
    if (t.divida_id && t.natureza === 'normal') return '💳 ' + (p.dividas.find(d => d.id === t.divida_id)?.nome || 'cartão')
    if (t.conta_id) return p.contas.find(c => c.id === t.conta_id)?.nome || 'conta'
    return 'sem conta'
  }

  async function apagar(t) {
    if (!window.confirm(t.par_id ? 'Eliminar esta transferência (as duas pernas)?' : 'Eliminar esta transação?')) return
    await eliminarTransacao(t)
    p.recarregar()
  }

  return (
    <>
      <SeletorMes {...p} />
      <RegistarVencimento contas={p.contas} aoGuardar={p.recarregar} />
      <FormularioTransacao categorias={p.categorias} contas={p.contas} cartoes={cartoes} aoGuardar={p.recarregar} />

      <div className="card space-y-2">
        <input className="input" placeholder="Pesquisar..." value={texto} onChange={e => setTexto(e.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          <select className="input" value={tipo} onChange={e => setTipo(e.target.value)}>
            <option value="todos">Todos os tipos</option>
            <option value="despesa">Despesas</option>
            <option value="receita">Receitas</option>
          </select>
          <select className="input" value={categoria} onChange={e => setCategoria(e.target.value)}>
            <option value="todas">Todas as categorias</option>
            {p.categorias.concat('Transferência').map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <button className="btn btn-ghost w-full" disabled={!lista.length}
          onClick={() => exportarCSV(lista, `transacoes-${p.ano}-${String(p.mes).padStart(2, '0')}.csv`)}>
          Exportar período para CSV
        </button>
      </div>

      {!lista.length && <p className="text-center text-slate-500">Sem transações a mostrar.</p>}
      <ul className="space-y-2">
        {lista.map(t => aEditar === t.id ? (
          <li key={t.id}>
            <FormularioTransacao categorias={p.categorias} contas={p.contas} cartoes={cartoes} inicial={t}
              aoGuardar={() => { setAEditar(null); p.recarregar() }} aoCancelar={() => setAEditar(null)} />
          </li>
        ) : (
          <li key={t.id} className="card flex justify-between items-center py-3">
            <div>
              <p className="font-medium">
                {t.categoria}
                {t.natureza === 'transferencia' && <span className="ml-2 text-xs bg-slate-100 rounded px-1">transferência</span>}
                {t.natureza === 'pag_divida' && <span className="ml-2 text-xs bg-slate-100 rounded px-1">pag. dívida</span>}
              </p>
              <p className="text-sm text-slate-500">{t.data} · {origem(t)} · {t.descricao || '—'}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`font-semibold ${t.natureza === 'transferencia' ? 'text-slate-500' : t.tipo === 'receita' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {t.tipo === 'receita' ? '+' : '-'} {eur(t.valor)}
              </span>
              {t.natureza === 'normal' && <button onClick={() => setAEditar(t.id)} className="text-slate-400 hover:text-emerald-600" title="Editar">✎</button>}
              <button onClick={() => apagar(t)} className="text-slate-400 hover:text-red-600" title="Eliminar">✕</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
