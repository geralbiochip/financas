import { mesAnterior, mesSeguinte, rotuloPeriodo } from '../lib/format'

export default function SeletorMes({ ano, mes, dia, setPeriodo }) {
  return (
    <div className="card flex items-center justify-between py-2">
      <button className="btn btn-ghost !px-3 !py-1.5" onClick={() => setPeriodo(mesAnterior(ano, mes))} aria-label="Período anterior">‹</button>
      <div className="text-center">
        <p className="text-sm font-semibold">{rotuloPeriodo(ano, mes, dia)}</p>
        {dia !== 1 && <p className="text-[11px] text-slate-500">período iniciado no vencimento</p>}
      </div>
      <button className="btn btn-ghost !px-3 !py-1.5" onClick={() => setPeriodo(mesSeguinte(ano, mes))} aria-label="Período seguinte">›</button>
    </div>
  )
}
