import { useState } from 'react'
import { eliminar, inserir } from '../lib/db'
import { eur, isoData, proximaCobranca } from '../lib/format'

const TIPOS = { habitacao: 'Crédito habitação', pessoal: 'Crédito pessoal', cartao: 'Cartão de crédito', outro: 'Outro crédito' }

function Pagamento({ d, contas, aoFechar, aoGuardar }) {
  const cartao = d.tipo === 'cartao'
  const [valor, setValor] = useState(d.prestacao || '')
  const [capital, setCapital] = useState('')
  const [conta, setConta] = useState(contas[0]?.id || '')
  const [erro, setErro] = useState('')

  async function guardar(e) {
    e.preventDefault()
    const v = Number(valor)
    if (!v || v <= 0) return setErro('Introduz o valor pago.')
    if (!conta) return setErro('Cria primeiro uma conta no separador Contas.')
    const cap = capital === '' ? v : Number(capital)
    try {
      await inserir('transacoes', {
        tipo: 'despesa', valor: v, categoria: cartao ? 'Cartão de crédito' : 'Crédito',
        data: isoData(new Date()), descricao: `Pagamento ${d.nome}`,
        conta_id: conta, divida_id: d.id, natureza: 'pag_divida',
        no_resumo: !cartao, capital: cartao ? null : cap,
      })
      aoGuardar()
    } catch (err) { setErro(err.message) }
  }

  return (
    <form onSubmit={guardar} className="space-y-2 border-t pt-3">
      <div className="grid grid-cols-2 gap-2">
        <input className="input" type="number" step="0.01" min="0.01" placeholder="Valor pago (€)" value={valor} onChange={e => setValor(e.target.value)} />
        {!cartao && <input className="input" type="number" step="0.01" min="0" placeholder="Parte de capital (€)" value={capital} onChange={e => setCapital(e.target.value)} />}
      </div>
      <select className="input" value={conta} onChange={e => setConta(e.target.value)}>
        <option value="">Pago a partir de...</option>
        {contas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
      </select>
      {!cartao && <p className="text-xs text-slate-500">Se deixares o capital vazio, todo o valor abate à dívida. Se souberes os juros, indica só a parte de capital.</p>}
      {cartao && <p className="text-xs text-slate-500">O pagamento do cartão não conta como nova despesa: as compras já foram contadas quando as registaste.</p>}
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <div className="flex gap-2">
        <button className="btn btn-primary flex-1">Registar</button>
        <button type="button" className="btn btn-ghost" onClick={aoFechar}>Cancelar</button>
      </div>
    </form>
  )
}

export default function Dividas(p) {
  const [form, setForm] = useState({ nome: '', tipo: 'habitacao', valor_inicial: '', prestacao: '', taxa_juro: '', dia_pagamento: '', limite: '' })
  const [erro, setErro] = useState('')
  const [aPagar, setAPagar] = useState(null)

  async function adicionar(e) {
    e.preventDefault()
    if (!form.nome) return setErro('Dá um nome à dívida.')
    try {
      await inserir('dividas', {
        nome: form.nome, tipo: form.tipo, valor_inicial: Number(form.valor_inicial || 0),
        prestacao: form.prestacao ? Number(form.prestacao) : null,
        taxa_juro: form.taxa_juro ? Number(form.taxa_juro) : null,
        dia_pagamento: form.dia_pagamento ? Number(form.dia_pagamento) : null,
        limite: form.limite ? Number(form.limite) : null,
      })
      setForm({ nome: '', tipo: 'habitacao', valor_inicial: '', prestacao: '', taxa_juro: '', dia_pagamento: '', limite: '' })
      setErro(''); p.recarregar()
    } catch (err) { setErro(err.message) }
  }

  const prestacoes = p.dividas.filter(d => d.tipo !== 'cartao' && d.emDivida > 0).reduce((s, d) => s + Number(d.prestacao || 0), 0)
  const cartao = form.tipo === 'cartao'

  return (
    <>
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="card"><p className="text-xs text-slate-500">Total em dívida</p><p className="font-semibold text-rose-600">{eur(p.dividaTotal)}</p></div>
        <div className="card"><p className="text-xs text-slate-500">Prestações mensais</p><p className="font-semibold">{eur(prestacoes)}</p></div>
      </div>

      {!p.dividas.length && <p className="text-center text-slate-500">Sem dívidas registadas.</p>}
      {p.dividas.map(d => {
        const em = Math.max(d.emDivida, 0)
        const ref = d.tipo === 'cartao' ? Number(d.limite || 0) : Number(d.valor_inicial)
        const pct = ref > 0 ? (d.tipo === 'cartao' ? em / ref : 1 - em / ref) * 100 : 0
        const prox = d.dia_pagamento ? proximaCobranca(d.dia_pagamento) : null
        return (
          <div key={d.id} className="card space-y-2">
            <div className="flex justify-between">
              <div>
                <p className="font-medium">{d.nome} {em <= 0 && d.tipo !== 'cartao' && '✅'}</p>
                <p className="text-sm text-slate-500">
                  {TIPOS[d.tipo]}{d.taxa_juro != null && ` · ${d.taxa_juro}%`}
                  {d.prestacao && ` · prestação ${eur(d.prestacao)}`}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-rose-600">{eur(em)}</p>
                <button className="text-slate-400 hover:text-red-600 text-sm" onClick={async () => {
                  if (window.confirm('Eliminar dívida?')) { await eliminar('dividas', d.id); p.recarregar() }
                }}>✕</button>
              </div>
            </div>
            {ref > 0 && (
              <>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full ${d.tipo === 'cartao' ? (pct > 80 ? 'bg-rose-500' : 'bg-amber-400') : 'bg-emerald-500'}`} style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }} />
                </div>
                <p className="text-xs text-slate-500">
                  {d.tipo === 'cartao' ? `${Math.round(pct)}% do limite de ${eur(ref)} utilizado` : `${Math.round(pct)}% amortizado face a ${eur(ref)} registados`}
                </p>
              </>
            )}
            {prox && em > 0 && <p className="text-sm text-slate-600">Próximo pagamento: {prox.data.toLocaleDateString('pt-PT')} ({prox.dias === 0 ? 'hoje' : `em ${prox.dias} dia(s)`})</p>}
            {aPagar === d.id
              ? <Pagamento d={d} contas={p.contas} aoFechar={() => setAPagar(null)} aoGuardar={() => { setAPagar(null); p.recarregar() }} />
              : <button className="btn btn-ghost w-full text-sm" onClick={() => setAPagar(d.id)}>Registar pagamento</button>}
            {d.tipo === 'cartao' && <p className="text-xs text-slate-500">As compras com este cartão registam-se em Movimentos, escolhendo 💳 {d.nome} no campo da conta.</p>}
          </div>
        )
      })}

      <form onSubmit={adicionar} className="card space-y-3">
        <p className="font-semibold">Nova dívida</p>
        <input className="input" placeholder="Nome (ex.: Crédito casa, Cartão Visa)" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
            {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input className="input" type="number" step="0.01" min="0" placeholder="Em dívida hoje (€)" value={form.valor_inicial} onChange={e => setForm({ ...form, valor_inicial: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {cartao
            ? <input className="input" type="number" step="0.01" min="0" placeholder="Limite do cartão (€)" value={form.limite} onChange={e => setForm({ ...form, limite: e.target.value })} />
            : <input className="input" type="number" step="0.01" min="0" placeholder="Prestação mensal (€)" value={form.prestacao} onChange={e => setForm({ ...form, prestacao: e.target.value })} />}
          <input className="input" type="number" min="1" max="31" placeholder="Dia de pagamento" value={form.dia_pagamento} onChange={e => setForm({ ...form, dia_pagamento: e.target.value })} />
        </div>
        <input className="input" type="number" step="0.001" min="0" placeholder="Taxa de juro (%) — opcional" value={form.taxa_juro} onChange={e => setForm({ ...form, taxa_juro: e.target.value })} />
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button className="btn btn-primary w-full">Adicionar dívida</button>
      </form>
    </>
  )
}
