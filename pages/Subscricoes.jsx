import { useEffect, useState } from 'react'
import { atualizar, eliminar, inserir, listar } from '../lib/db'
import { eur, isoData, proximaCobranca } from '../lib/format'

export default function Subscricoes(p) {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState({ nome: '', valor: '', dia_cobranca: 1, categoria: 'Subscrições' })
  const [erro, setErro] = useState('')

  const carregar = async () => {
    try { setLista(await listar('subscricoes', 'nome')) } catch (e) { setErro(e.message) }
  }
  useEffect(() => { carregar() }, [])

  async function adicionar(e) {
    e.preventDefault()
    if (!form.nome || !form.valor) return setErro('Preenche o nome e o valor.')
    try {
      await inserir('subscricoes', {
        nome: form.nome, valor: Number(form.valor),
        dia_cobranca: Number(form.dia_cobranca), categoria: form.categoria,
      })
      setForm({ ...form, nome: '', valor: '' }); setErro(''); carregar()
    } catch (err) { setErro(err.message) }
  }

  async function registarPagamento(s) {
    const conta = p.contas.find(c => c.tipo === 'ordem') || p.contas[0]
    await inserir('transacoes', {
      tipo: 'despesa', valor: Number(s.valor), categoria: s.categoria,
      data: isoData(new Date()), descricao: s.nome, conta_id: conta ? conta.id : null,
    })
    p.recarregar()
    window.alert(`Despesa "${s.nome}" registada${conta ? ` em "${conta.nome}"` : ''}.`)
  }

  const ativas = lista.filter(s => s.ativa)
  const totalMes = ativas.reduce((t, s) => t + Number(s.valor), 0)

  return (
    <>
      <div className="card text-center">
        <p className="text-xs text-slate-500">Custo mensal das subscrições ativas</p>
        <p className="text-xl font-bold">{eur(totalMes)}</p>
        <p className="text-sm text-slate-500">{eur(totalMes * 12)} por ano</p>
      </div>

      <form onSubmit={adicionar} className="card space-y-3">
        <p className="font-semibold">Nova subscrição</p>
        <input className="input" placeholder="Nome (ex.: Netflix, Ginásio)" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <input className="input" type="number" step="0.01" min="0.01" placeholder="Valor mensal (€)" value={form.valor} onChange={e => setForm({ ...form, valor: e.target.value })} />
          <input className="input" type="number" min="1" max="31" placeholder="Dia do mês" value={form.dia_cobranca} onChange={e => setForm({ ...form, dia_cobranca: e.target.value })} />
        </div>
        <select className="input" value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })}>
          {p.categorias.map(c => <option key={c}>{c}</option>)}
        </select>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button className="btn btn-primary w-full">Adicionar</button>
      </form>

      {[...lista].sort((a, b) => proximaCobranca(a.dia_cobranca).dias - proximaCobranca(b.dia_cobranca).dias).map(s => {
        const prox = proximaCobranca(s.dia_cobranca)
        return (
          <div key={s.id} className={`card space-y-2 ${s.ativa ? '' : 'opacity-50'}`}>
            <div className="flex justify-between">
              <div>
                <p className="font-medium">{s.nome} · {eur(s.valor)}</p>
                <p className={`text-sm ${s.ativa && prox.dias <= 3 ? 'text-amber-600 font-medium' : 'text-slate-500'}`}>
                  {s.ativa ? `Próxima cobrança: ${prox.data.toLocaleDateString('pt-PT')} (${prox.dias === 0 ? 'hoje' : `em ${prox.dias} dia(s)`})` : 'Pausada'}
                </p>
              </div>
              <button className="text-slate-400 hover:text-red-600" onClick={async () => { if (window.confirm('Eliminar subscrição?')) { await eliminar('subscricoes', s.id); carregar() } }}>✕</button>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-ghost flex-1 text-sm" onClick={() => registarPagamento(s)}>Registar pagamento</button>
              <button className="btn btn-ghost text-sm" onClick={async () => { await atualizar('subscricoes', s.id, { ativa: !s.ativa }); carregar() }}>
                {s.ativa ? 'Pausar' : 'Reativar'}
              </button>
            </div>
          </div>
        )
      })}
    </>
  )
}
