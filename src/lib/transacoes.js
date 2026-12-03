import { supabase } from './supabase'

export async function adicionarTransacao(transacao) {
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) throw new Error('Utilizador não autenticado')

  const { error } = await supabase.from('transacoes').insert({
    utilizador_id: user.id,
    tipo: transacao.tipo,
    valor: Number(transacao.valor),
    categoria: transacao.categoria,
    data: transacao.data,
    descricao: transacao.descricao || null
  })

  if (error) throw error
}

export async function listarTransacoesDoMes(ano, mes) {
  const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`
  const proximoMes = mes === 12 ? 1 : mes + 1
  const anoFim = mes === 12 ? ano + 1 : ano
  const fim = `${anoFim}-${String(proximoMes).padStart(2, '0')}-01`

  const { data, error } = await supabase
    .from('transacoes')
    .select('*')
    .gte('data', inicio)
    .lt('data', fim)
    .order('data', { ascending: false })

  if (error) throw error
  return data
}

export async function eliminarTransacao(id) {
  const { error } = await supabase.from('transacoes').delete().eq('id', id)
  if (error) throw error
}
