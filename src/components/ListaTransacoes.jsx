import { eliminarTransacao } from '../lib/transacoes'

export default function ListaTransacoes({ transacoes, aoAtualizar }) {
  async function eliminar(id) {
    await eliminarTransacao(id)
    aoAtualizar()
  }

  if (!transacoes.length) {
    return <p className="text-center text-slate-500">Ainda não há transações neste mês.</p>
  }

  return (
    <ul className="space-y-2">
      {transacoes.map(t => (
        <li key={t.id} className="bg-white p-3 rounded-xl shadow flex justify-between items-center">
          <div>
            <p className="font-medium">{t.categoria}</p>
            <p className="text-sm text-slate-500">{t.data} · {t.descricao || '—'}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={t.tipo === 'receita' ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
              {t.tipo === 'receita' ? '+' : '-'} {Number(t.valor).toFixed(2)} €
            </span>
            <button onClick={() => eliminar(t.id)} className="text-slate-400 hover:text-red-600">✕</button>
          </div>
        </li>
      ))}
    </ul>
  )
}
