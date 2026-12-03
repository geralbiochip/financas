import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { historicoPeriodos, listar, movimentosParaSaldos, transacoesEntre } from '../lib/db'
import { CATEGORIAS_BASE, emDivida, intervaloPeriodo, periodoAtual, saldoConta } from '../lib/format'
import Resumo from './Resumo.jsx'
import Transacoes from './Transacoes.jsx'
import Contas from './Contas.jsx'
import Dividas from './Dividas.jsx'
import Orcamentos from './Orcamentos.jsx'
import Subscricoes from './Subscricoes.jsx'
import Metas from './Metas.jsx'
import Definicoes from './Definicoes.jsx'

const ABAS = [
  ['resumo', 'Resumo', '📊'],
  ['transacoes', 'Movimentos', '💸'],
  ['contas', 'Contas', '🏦'],
  ['dividas', 'Dívidas', '💳'],
  ['orcamentos', 'Orçamentos', '🎯'],
  ['subscricoes', 'Subscrições', '🔁'],
  ['metas', 'Metas', '🏆'],
  ['definicoes', 'Definições', '⚙️'],
]

const emResumo = (t) => t.no_resumo !== false

export default function Shell({ email }) {
  const [aba, setAba] = useState('resumo')
  const [dia, setDia] = useState(20)
  const [periodo, setPeriodo] = useState(null)
  const [movimentos, setMovimentos] = useState([])
  const [historico, setHistorico] = useState([])
  const [custom, setCustom] = useState([])
  const [orcamentos, setOrcamentos] = useState([])
  const [contasBase, setContasBase] = useState([])
  const [dividasBase, setDividasBase] = useState([])
  const [saldos, setSaldos] = useState([])
  const [erro, setErro] = useState('')

  useEffect(() => {
    (async () => {
      let d = 20
      try {
        const def = await listar('definicoes', 'dia_inicio')
        if (def.length) d = def[0].dia_inicio
      } catch (e) {
        setErro(e.message + ' — confirma que executaste supabase/schema_v3.sql.')
      }
      setDia(d)
      setPeriodo(periodoAtual(d))
    })()
  }, [])

  const alterarDia = (d) => { setDia(d); setPeriodo(periodoAtual(d)) }

  const categorias = useMemo(
    () => [...new Set([...CATEGORIAS_BASE, ...custom.map(c => c.nome)])],
    [custom]
  )

  const carregar = useCallback(async () => {
    if (!periodo) return
    const [ano, mes] = periodo
    try {
      const [inicio, fim] = intervaloPeriodo(ano, mes, dia)
      const [t, h, c, o, ct, dv, sd] = await Promise.all([
        transacoesEntre(inicio, fim),
        historicoPeriodos(ano, mes, dia, 6),
        listar('categorias', 'nome'),
        listar('orcamentos', 'categoria'),
        listar('contas', 'criado_em'),
        listar('dividas', 'criado_em'),
        movimentosParaSaldos(),
      ])
      setMovimentos(t); setHistorico(h); setCustom(c); setOrcamentos(o)
      setContasBase(ct); setDividasBase(dv); setSaldos(sd); setErro('')
    } catch (e) {
      setErro(e.message + ' — confirma que executaste os ficheiros SQL em supabase/.')
    }
  }, [periodo, dia])

  useEffect(() => { carregar() }, [carregar])

  const contas = useMemo(() => contasBase.map(c => ({ ...c, saldo: saldoConta(c, saldos) })), [contasBase, saldos])
  const dividas = useMemo(() => dividasBase.map(d => ({ ...d, emDivida: emDivida(d, saldos) })), [dividasBase, saldos])
  const saldoTotal = contas.reduce((s, c) => s + c.saldo, 0)
  const dividaTotal = dividas.reduce((s, d) => s + Math.max(d.emDivida, 0), 0)

  if (!periodo) return <div className="flex min-h-screen items-center justify-center text-slate-500">A carregar...</div>

  const props = {
    ano: periodo[0], mes: periodo[1], dia, setPeriodo, alterarDia,
    movimentos,
    transacoes: movimentos.filter(emResumo),
    historico: historico.filter(emResumo),
    categorias, custom, orcamentos, contas, dividas, saldoTotal, dividaTotal,
    recarregar: carregar,
  }

  const tituloAba = ABAS.find(a => a[0] === aba)?.[1]

  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-lg text-white">💼</span>
          <span className="font-bold">Finanças</span>
        </div>
        <nav className="space-y-1">
          {ABAS.map(([id, nome, icone]) => (
            <button key={id} onClick={() => setAba(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${aba === id ? 'bg-emerald-50 font-semibold text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <span className="text-base">{icone}</span>{nome}
            </button>
          ))}
        </nav>
        <div className="mt-auto break-all rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
          {email}
          <button onClick={() => supabase.auth.signOut()} className="mt-2 block font-medium text-slate-700 underline hover:text-red-600">Sair</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 pb-24 md:pb-8">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur md:hidden">
          <span className="font-bold">{tituloAba}</span>
          <button onClick={() => supabase.auth.signOut()} className="text-xs text-slate-500 underline">Sair</button>
        </header>

        <main className="mx-auto w-full max-w-3xl space-y-4 p-4 md:p-8">
          <h1 className="hidden text-2xl font-bold md:block">{tituloAba}</h1>
          {erro && <p className="card border-red-200 bg-red-50 text-sm text-red-700">{erro}</p>}
          {aba === 'resumo' && <Resumo {...props} />}
          {aba === 'transacoes' && <Transacoes {...props} />}
          {aba === 'contas' && <Contas {...props} />}
          {aba === 'dividas' && <Dividas {...props} />}
          {aba === 'orcamentos' && <Orcamentos {...props} />}
          {aba === 'subscricoes' && <Subscricoes {...props} />}
          {aba === 'metas' && <Metas {...props} />}
          {aba === 'definicoes' && <Definicoes {...props} email={email} />}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 flex overflow-x-auto border-t border-slate-200 bg-white/90 backdrop-blur md:hidden">
        {ABAS.map(([id, nome, icone]) => (
          <button key={id} onClick={() => setAba(id)}
            className={`min-w-[4.5rem] flex-1 py-2 text-[11px] ${aba === id ? 'font-semibold text-emerald-700' : 'text-slate-500'}`}>
            <span className="block text-xl leading-none">{icone}</span>{nome}
          </button>
        ))}
      </nav>
    </div>
  )
}
