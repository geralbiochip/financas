import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import SeletorMes from '../components/SeletorMes.jsx'
import FormularioTransacao from '../components/FormularioTransacao.jsx'
import { eur, mesAnterior, periodoDe, rotuloCurto } from '../lib/format'

const CORES = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b']

const soma = (lista, tipo) => lista.filter(t => t.tipo === tipo).reduce((s, t) => s + Number(t.valor), 0)

export default function Resumo(p) {
  const receitas = soma(p.transacoes, 'receita')
  const despesas = soma(p.transacoes, 'despesa')
  const saldo = receitas - despesas
  const taxa = receitas > 0 ? Math.round((saldo / receitas) * 100) : null
  const cartoes = p.dividas.filter(d => d.tipo === 'cartao')

  const porCategoria = useMemo(() => {
    const acc = {}
    p.transacoes.filter(t => t.tipo === 'despesa').forEach(t => { acc[t.categoria] = (acc[t.categoria] || 0) + Number(t.valor) })
    return Object.entries(acc).map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor)
  }, [p.transacoes])

  const evolucao = useMemo(() => {
    const periodos = []
    let a = p.ano, m = p.mes
    for (let i = 0; i < 6; i++) { periodos.unshift([a, m]); [a, m] = mesAnterior(a, m) }
    return periodos.map(([a, m]) => {
      const lista = p.historico.filter(t => {
        const [pa, pm] = periodoDe(t.data, p.dia)
        return pa === a && pm === m
      })
      return { nome: rotuloCurto(m, p.dia), Receitas: soma(lista, 'receita'), Despesas: soma(lista, 'despesa') }
    })
  }, [p.historico, p.ano, p.mes, p.dia])

  const alertas = p.orcamentos.map(o => {
    const gasto = porCategoria.find(c => c.nome === o.categoria)?.valor || 0
    return { ...o, gasto, pct: (gasto / Number(o.limite)) * 100 }
  }).filter(o => o.pct >= 80).sort((a, b) => b.pct - a.pct)

  return (
    <>
      <SeletorMes {...p} />

      <div className="rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-slate-800 p-5 text-white shadow-lg">
        <p className="text-xs uppercase tracking-wide text-emerald-100">Saldo do período</p>
        <p className="mt-1 text-3xl font-bold">{eur(saldo)}</p>
        {taxa !== null && <p className="mt-1 text-sm text-emerald-100">Poupaste {taxa}% do que recebeste</p>}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <p className="text-xs text-emerald-100">⬇ Receitas</p>
            <p className="text-lg font-semibold">{eur(receitas)}</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-3">
            <p className="text-xs text-emerald-100">⬆ Despesas</p>
            <p className="text-lg font-semibold">{eur(despesas)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="stat-label">Em contas</p><p className="mt-1 font-semibold">{eur(p.saldoTotal)}</p></div>
        <div className="card"><p className="stat-label">Dívidas</p><p className="mt-1 font-semibold text-rose-600">{eur(p.dividaTotal)}</p></div>
        <div className="card"><p className="stat-label">Líquido</p><p className="mt-1 font-semibold text-emerald-700">{eur(p.saldoTotal - p.dividaTotal)}</p></div>
      </div>

      {cartoes.some(c => c.emDivida > 0) && (
        <div className="card text-sm">
          <p className="mb-1 font-semibold">Cartões de crédito</p>
          {cartoes.map(c => <p key={c.id} className="text-slate-600">{c.nome}: {eur(c.emDivida)} por pagar</p>)}
        </div>
      )}

      {alertas.length > 0 && (
        <div className="card space-y-1 border-l-4 border-l-amber-400">
          <p className="text-sm font-semibold">Atenção aos orçamentos</p>
          {alertas.map(o => (
            <p key={o.id} className={`text-sm ${o.pct >= 100 ? 'text-rose-600' : 'text-amber-600'}`}>
              {o.categoria}: {eur(o.gasto)} de {eur(o.limite)} ({Math.round(o.pct)}%)
            </p>
          ))}
        </div>
      )}

      <FormularioTransacao categorias={p.categorias} contas={p.contas}
        cartoes={p.dividas.filter(d => d.tipo === 'cartao')} aoGuardar={p.recarregar} />

      {porCategoria.length > 0 && (
        <div className="card">
          <p className="mb-2 font-semibold">Despesas por categoria</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={porCategoria} dataKey="valor" nameKey="nome" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {porCategoria.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
                </Pie>
                <Tooltip formatter={v => eur(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="card">
        <p className="mb-2 font-semibold">Últimos 6 períodos</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={evolucao}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="nome" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => eur(v)} />
              <Legend />
              <Bar dataKey="Receitas" fill="#059669" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Despesas" fill="#e11d48" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}
