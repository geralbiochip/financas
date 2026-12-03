import { useState } from 'react'
import { inserirVarios } from '../lib/db'
import { eur, isoData } from '../lib/format'

export default function RegistarVencimento({ contas, aoGuardar }) {
  const ordem = contas.find(c => c.tipo === 'ordem') || contas[0]
  const refeicao = contas.find(c => c.tipo === 'refeicao')
  const [aberto, setAberto] = useState(false)
  const [f, setF] = useState({ data: isoData(new Date()), salario: '', subsidio: '', contaSalario: '', contaSubsidio: '' })
  const [erro, setErro] = useState('')

  const contaSalario = f.contaSalario || ordem?.id || ''
  const contaSubsidio = f.contaSubsidio || refeicao?.id || ''
  const total = Number(f.salario || 0) + Number(f.subsidio || 0)

  async function guardar(e) {
    e.preventDefault()
    const sal = Number(f.salario || 0), sub = Number(f.subsidio || 0)
    if (sal <= 0 && sub <= 0) return setErro('Indica pelo menos o salário ou o subsídio.')
    if (sal > 0 && !contaSalario) return setErro('Cria primeiro uma conta à ordem em Contas.')
    if (sub > 0 && !contaSubsidio) return setErro('Cria primeiro o cartão refeição em Contas (tipo "Cartão refeição").')
    const linhas = []
    if (sal > 0) linhas.push({ tipo: 'receita', valor: sal, categoria: 'Salário', data: f.data, descricao: 'Vencimento', conta_id: contaSalario })
    if (sub > 0) linhas.push({ tipo: 'receita', valor: sub, categoria: 'Subsídio de alimentação', data: f.data, descricao: 'Subsídio de alimentação (cartão)', conta_id: contaSubsidio })
    try {
      await inserirVarios('transacoes', linhas)
      setF({ ...f, salario: '', subsidio: '' }); setErro(''); setAberto(false); aoGuardar()
    } catch (err) { setErro(err.message) }
  }

  if (!aberto) return <button className="btn btn-ghost w-full" onClick={() => setAberto(true)}>💰 Registar vencimento do mês</button>

  return (
    <form onSubmit={guardar} className="card space-y-3">
      <p className="font-semibold">Registar vencimento</p>
      <input type="date" className="input" value={f.data} onChange={e => setF({ ...f, data: e.target.value })} />
      <div className="grid grid-cols-2 gap-3">
        <input className="input" type="number" step="0.01" min="0" placeholder="Salário líquido (€)" value={f.salario} onChange={e => setF({ ...f, salario: e.target.value })} />
        <select className="input" value={contaSalario} onChange={e => setF({ ...f, contaSalario: e.target.value })}>
          <option value="">Conta do salário...</option>
          {contas.filter(c => c.tipo !== 'refeicao').map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input className="input" type="number" step="0.01" min="0" placeholder="Subsídio alimentação (€)" value={f.subsidio} onChange={e => setF({ ...f, subsidio: e.target.value })} />
        <select className="input" value={contaSubsidio} onChange={e => setF({ ...f, contaSubsidio: e.target.value })}>
          <option value="">Cartão refeição...</option>
          {contas.filter(c => c.tipo === 'refeicao').map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </div>
      <p className="text-sm text-slate-500">Total a receber: {eur(total)}</p>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <div className="flex gap-2">
        <button className="btn btn-primary flex-1">Registar as duas receitas</button>
        <button type="button" className="btn btn-ghost" onClick={() => setAberto(false)}>Cancelar</button>
      </div>
    </form>
  )
}
