import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const cores = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#64748b']

export default function ResumoMensal({ transacoes }) {
  const receitas = transacoes.filter(t => t.tipo === 'receita').reduce((s, t) => s + Number(t.valor), 0)
  const despesas = transacoes.filter(t => t.tipo === 'despesa').reduce((s, t) => s + Number(t.valor), 0)
  const saldo = receitas - despesas

  const porCategoria = Object.entries(
    transacoes.filter(t => t.tipo === 'despesa').reduce((acc, t) => {
      acc[t.categoria] = (acc[t.categoria] || 0) + Number(t.valor)
      return acc
    }, {})
  ).map(([nome, valor]) => ({ nome, valor }))

  return (
    <div className="bg-white p-4 rounded-xl shadow space-y-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div><p className="text-xs text-slate-500">Receitas</p><p className="font-semibold text-emerald-600">{receitas.toFixed(2)} €</p></div>
        <div><p className="text-xs text-slate-500">Despesas</p><p className="font-semibold text-rose-600">{despesas.toFixed(2)} €</p></div>
        <div><p className="text-xs text-slate-500">Saldo</p><p className="font-semibold">{saldo.toFixed(2)} €</p></div>
      </div>

      {porCategoria.length > 0 && (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={porCategoria} dataKey="valor" nameKey="nome" innerRadius={45} outerRadius={75} paddingAngle={3}>
                {porCategoria.map((_, i) => <Cell key={i} fill={cores[i % cores.length]} />)}
              </Pie>
              <Tooltip formatter={v => `${v.toFixed(2)} €`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
