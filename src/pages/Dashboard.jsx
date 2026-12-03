import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { listarTransacoesDoMes } from '../lib/transacoes'
import FormularioTransacao from '../components/FormularioTransacao.jsx'
import ListaTransacoes from '../components/ListaTransacoes.jsx'
import ResumoMensal from '../components/ResumoMensal.jsx'

export default function Dashboard() {
  const hoje = new Date()
  const [transacoes, setTransacoes] = useState([])
  const [mes, setMes] = useState(hoje.getMonth() + 1)
  const [ano, setAno] = useState(hoje.getFullYear())

  async function carregar() {
    try {
      setTransacoes(await listarTransacoesDoMes(ano, mes))
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => { carregar() }, [mes, ano])

  async function sair() {
    await supabase.auth.signOut()
  }

  return (
    <div className="min-h-screen p-4 max-w-xl mx-auto space-y-4">
      <header className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Finanças Pessoais</h1>
        <button onClick={sair} className="text-sm text-slate-500 hover:text-red-600">Sair</button>
      </header>

      <div className="flex gap-2">
        <select value={mes} onChange={e => setMes(Number(e.target.value))} className="border rounded-lg p-2">
          {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <input type="number" value={ano} onChange={e => setAno(Number(e.target.value))} className="border rounded-lg p-2 w-24" />
      </div>

      <ResumoMensal transacoes={transacoes} />
      <FormularioTransacao aoGuardar={carregar} />
      <ListaTransacoes transacoes={transacoes} aoAtualizar={carregar} />
    </div>
  )
}
