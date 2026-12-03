import { useState } from 'react'
import { atualizar, inserir } from '../lib/db'
import { isoData } from '../lib/format'

export default function FormularioTransacao({ categorias, contas = [], cartoes = [], inicial, aoGuardar, aoCancelar }) {
  const editar = Boolean(inicial?.id)
  const fonteInicial = inicial
    ? (inicial.divida_id ? `d:${inicial.divida_id}` : inicial.conta_id ? `c:${inicial.conta_id}` : '')
    : undefined
  const [form, setForm] = useState({
    tipo: inicial?.tipo || 'despesa',
    valor: inicial?.valor ?? '',
    categoria: inicial?.categoria || categorias[0],
    data: inicial?.data || isoData(new Date()),
    descricao: inicial?.descricao || '',
    fonte: fonteInicial,
  })
  const [erro, setErro] = useState('')
  const [aGuardar, setAGuardar] = useState(false)

  const padrao = contas.length ? `c:${(contas.find(c => c.tipo === 'ordem') || contas[0]).id}` : ''
  const fonte = form.fonte ?? padrao

  async function guardar(e) {
    e.preventDefault()
    setErro('')
    if (!form.valor || Number(form.valor) <= 0) return setErro('Introduz um valor maior que zero.')
    let conta_id = null, divida_id = null
    if (fonte.startsWith('c:')) conta_id = fonte.slice(2)
    if (fonte.startsWith('d:')) {
      if (form.tipo === 'receita') return setErro('Os cartões de crédito só aceitam despesas.')
      divida_id = fonte.slice(2)
    }
    setAGuardar(true)
    try {
      const dados = {
        tipo: form.tipo, valor: Number(form.valor), categoria: form.categoria,
        data: form.data, descricao: form.descricao || null, conta_id, divida_id,
      }
      if (editar) await atualizar('transacoes', inicial.id, dados)
      else await inserir('transacoes', dados)
      if (!editar) setForm({ ...form, valor: '', descricao: '' })
      aoGuardar()
    } catch (err) {
      setErro(err.message)
    } finally {
      setAGuardar(false)
    }
  }

  return (
    <form onSubmit={guardar} className="card space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <select value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })} className="input">
          <option value="despesa">Despesa</option>
          <option value="receita">Receita</option>
        </select>
        <input type="number" inputMode="decimal" step="0.01" min="0.01" placeholder="Valor (€)" value={form.valor}
          onChange={e => setForm({ ...form, valor: e.target.value })} className="input" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <select value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })} className="input">
          {categorias.map(c => <option key={c}>{c}</option>)}
        </select>
        <input type="date" value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} className="input" />
      </div>
      <select value={fonte} onChange={e => setForm({ ...form, fonte: e.target.value })} className="input">
        <option value="">Sem conta associada</option>
        {contas.map(c => <option key={c.id} value={`c:${c.id}`}>{c.nome}</option>)}
        {cartoes.map(c => <option key={c.id} value={`d:${c.id}`}>💳 {c.nome}</option>)}
      </select>
      <input placeholder="Descrição (opcional)" value={form.descricao || ''} onChange={e => setForm({ ...form, descricao: e.target.value })} className="input" />
      {erro && <p className="text-red-600 text-sm">{erro}</p>}
      <div className="flex gap-2">
        <button disabled={aGuardar} className="btn btn-primary flex-1">{aGuardar ? 'A guardar...' : editar ? 'Guardar alterações' : 'Adicionar'}</button>
        {aoCancelar && <button type="button" onClick={aoCancelar} className="btn btn-ghost">Cancelar</button>}
      </div>
    </form>
  )
}
