import { useState } from 'react'
import { atualizar, eliminar, inserir, inserirVarios } from '../lib/db'
import { eur, isoData } from '../lib/format'

const TIPOS = { ordem: 'Conta à ordem', prazo: 'Conta a prazo', carteira: 'Carteira (dinheiro)', refeicao: 'Cartão refeição (Edenred)' }

export default function Contas(p) {
  const [form, setForm] = useState({ nome: '', tipo: 'ordem', saldo_inicial: '', taxa_juro: '', data_vencimento: '' })
  const [tr, setTr] = useState({ origem: '', destino: '', valor: '', data: isoData(new Date()) })
  const [erro, setErro] = useState('')
  const [erroTr, setErroTr] = useState('')

  const [editId, setEditId] = useState(null)
  const [editNome, setEditNome] = useState('')
  const [erroEdit, setErroEdit] = useState('')

  async function guardarNome(id) {
    const novo = editNome.trim()
    if (!novo) return setErroEdit('O nome não pode ficar vazio.')
    try {
      await atualizar('contas', id, { nome: novo })
      setEditId(null); setErroEdit(''); p.recarregar()
    } catch (err) { setErroEdit(err.message) }
  }

  async function adicionar(e) {
    e.preventDefault()
    if (!form.nome) return setErro('Dá um nome à conta.')
    try {
      await inserir('contas', {
        nome: form.nome, tipo: form.tipo, saldo_inicial: Number(form.saldo_inicial || 0),
        taxa_juro: form.taxa_juro ? Number(form.taxa_juro) : null,
        data_vencimento: form.data_vencimento || null,
      })
      setForm({ nome: '', tipo: 'ordem', saldo_inicial: '', taxa_juro: '', data_vencimento: '' })
      setErro(''); p.recarregar()
    } catch (err) { setErro(err.message) }
  }

  async function transferir(e) {
    e.preventDefault()
    const v = Number(tr.valor)
    if (!tr.origem || !tr.destino || tr.origem === tr.destino) return setErroTr('Escolhe duas contas diferentes.')
    if (!v || v <= 0) return setErroTr('Introduz um valor maior que zero.')
    const par_id = crypto.randomUUID()
    const comum = { valor: v, categoria: 'Transferência', data: tr.data, natureza: 'transferencia', no_resumo: false, par_id }
    const nome = (id) => p.contas.find(c => c.id === id)?.nome
    try {
      await inserirVarios('transacoes', [
        { ...comum, tipo: 'despesa', conta_id: tr.origem, descricao: `Para ${nome(tr.destino)}` },
        { ...comum, tipo: 'receita', conta_id: tr.destino, descricao: `De ${nome(tr.origem)}` },
      ])
      setTr({ ...tr, valor: '' }); setErroTr(''); p.recarregar()
    } catch (err) { setErroTr(err.message) }
  }

  const total = (tipos) => p.contas.filter(c => tipos.includes(c.tipo)).reduce((s, c) => s + c.saldo, 0)

  return (
    <>
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="card"><p className="text-xs text-slate-500">Disponível (ordem + carteira)</p><p className="font-semibold">{eur(total(['ordem', 'carteira']))}</p></div>
        <div className="card"><p className="text-xs text-slate-500">Cartão refeição</p><p className="font-semibold">{eur(total(['refeicao']))}</p></div>
        <div className="card"><p className="text-xs text-slate-500">A prazo</p><p className="font-semibold">{eur(total(['prazo']))}</p></div>
        <div className="card"><p className="text-xs text-slate-500">Total</p><p className="font-semibold text-emerald-700">{eur(p.saldoTotal)}</p></div>
      </div>

      {!p.contas.length && <p className="text-center text-slate-500">Ainda não tens contas. Cria a primeira abaixo.</p>}
      {p.contas.map(c => {
        const dias = c.data_vencimento ? Math.ceil((new Date(c.data_vencimento) - new Date()) / 86400000) : null
        return (
          <div key={c.id} className="card flex justify-between items-start">
            <div>
              {editId === c.id ? (
                <div>
                  <div className="flex items-center gap-2">
                    <input
                      className="input"
                      value={editNome}
                      autoFocus
                      onChange={e => setEditNome(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') guardarNome(c.id)
                        if (e.key === 'Escape') { setEditId(null); setErroEdit('') }
                      }}
                    />
                    <button type="button" className="text-emerald-700 text-sm" onClick={() => guardarNome(c.id)}>Guardar</button>
                    <button type="button" className="text-slate-500 text-sm" onClick={() => { setEditId(null); setErroEdit('') }}>Cancelar</button>
                  </div>
                  {erroEdit && <p className="text-sm text-red-600">{erroEdit}</p>}
                </div>
              ) : (
                <p className="font-medium">
                  {c.nome}{' '}
                  <button type="button" title="Editar nome" className="text-slate-400 hover:text-slate-700 text-sm"
                    onClick={() => { setEditId(c.id); setEditNome(c.nome); setErroEdit('') }}>✏️</button>
                </p>
              )}
              <p className="text-sm text-slate-500">
                {TIPOS[c.tipo]}
                {c.taxa_juro != null && ` · ${c.taxa_juro}% TANB`}
                {dias !== null && ` · vence em ${new Date(c.data_vencimento).toLocaleDateString('pt-PT')} (${dias >= 0 ? `${dias} dia(s)` : 'vencida'})`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`font-semibold ${c.saldo < 0 ? 'text-rose-600' : ''}`}>{eur(c.saldo)}</span>
              <button className="text-slate-400 hover:text-red-600" onClick={async () => {
                if (window.confirm('Eliminar conta? Os movimentos ficam sem conta associada.')) { await eliminar('contas', c.id); p.recarregar() }
              }}>✕</button>
            </div>
          </div>
        )
      })}

      <form onSubmit={adicionar} className="card space-y-3">
        <p className="font-semibold">Nova conta</p>
        <input className="input" placeholder="Nome (ex.: Conta ordenado, Edenred, Carteira)" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
            {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input className="input" type="number" step="0.01" placeholder="Saldo atual (€)" value={form.saldo_inicial} onChange={e => setForm({ ...form, saldo_inicial: e.target.value })} />
        </div>
        {form.tipo === 'prazo' && (
          <div className="grid grid-cols-2 gap-3">
            <input className="input" type="number" step="0.001" placeholder="Taxa (% TANB)" value={form.taxa_juro} onChange={e => setForm({ ...form, taxa_juro: e.target.value })} />
            <input className="input" type="date" value={form.data_vencimento} onChange={e => setForm({ ...form, data_vencimento: e.target.value })} />
          </div>
        )}
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button className="btn btn-primary w-full">Criar conta</button>
        <p className="text-xs text-slate-500">O saldo atual é o valor que a conta tem hoje; os novos movimentos somam-se a partir daqui.</p>
      </form>

      {p.contas.length > 1 && (
        <form onSubmit={transferir} className="card space-y-3">
          <p className="font-semibold">Transferir entre contas</p>
          <p className="text-xs text-slate-500">Levantamentos, depósitos a prazo e reforços de carteira. Não contam como receita nem despesa.</p>
          <div className="grid grid-cols-2 gap-3">
            <select className="input" value={tr.origem} onChange={e => setTr({ ...tr, origem: e.target.value })}>
              <option value="">De...</option>
              {p.contas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
            <select className="input" value={tr.destino} onChange={e => setTr({ ...tr, destino: e.target.value })}>
              <option value="">Para...</option>
              {p.contas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input className="input" type="number" step="0.01" min="0.01" placeholder="Valor (€)" value={tr.valor} onChange={e => setTr({ ...tr, valor: e.target.value })} />
            <input className="input" type="date" value={tr.data} onChange={e => setTr({ ...tr, data: e.target.value })} />
          </div>
          {erroTr && <p className="text-sm text-red-600">{erroTr}</p>}
          <button className="btn btn-primary w-full">Transferir</button>
        </form>
      )}
    </>
  )
}
