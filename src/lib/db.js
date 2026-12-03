import { supabase } from './supabase'
import { intervaloPeriodo, mesAnterior } from './format'

async function utilizadorId() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) throw new Error('Utilizador não autenticado')
  return user.id
}

export async function listar(tabela, ordem = 'criado_em', ascendente = true) {
  const { data, error } = await supabase.from(tabela).select('*').order(ordem, { ascending: ascendente })
  if (error) throw error
  return data
}

export async function inserir(tabela, obj) {
  const utilizador_id = await utilizadorId()
  const { error } = await supabase.from(tabela).insert({ ...obj, utilizador_id })
  if (error) throw error
}

export async function inserirVarios(tabela, lista) {
  const utilizador_id = await utilizadorId()
  const { error } = await supabase.from(tabela).insert(lista.map(o => ({ ...o, utilizador_id })))
  if (error) throw error
}

export async function atualizar(tabela, id, obj) {
  const { error } = await supabase.from(tabela).update(obj).eq('id', id)
  if (error) throw error
}

export async function eliminar(tabela, id) {
  const { error } = await supabase.from(tabela).delete().eq('id', id)
  if (error) throw error
}

export async function eliminarTransacao(t) {
  const q = supabase.from('transacoes').delete()
  const { error } = t.par_id ? await q.eq('par_id', t.par_id) : await q.eq('id', t.id)
  if (error) throw error
}

export async function guardarOrcamento(categoria, limite) {
  const utilizador_id = await utilizadorId()
  const { error } = await supabase
    .from('orcamentos')
    .upsert({ utilizador_id, categoria, limite: Number(limite) }, { onConflict: 'utilizador_id,categoria' })
  if (error) throw error
}

export async function guardarDiaInicio(dia) {
  const utilizador_id = await utilizadorId()
  const { error } = await supabase
    .from('definicoes')
    .upsert({ utilizador_id, dia_inicio: Number(dia) }, { onConflict: 'utilizador_id' })
  if (error) throw error
}

export async function transacoesEntre(inicio, fim) {
  const { data, error } = await supabase
    .from('transacoes').select('*')
    .gte('data', inicio).lt('data', fim)
    .order('data', { ascending: false })
  if (error) throw error
  return data
}

export async function historicoPeriodos(ano, mes, dia, n = 6) {
  let a = ano, m = mes
  for (let i = 1; i < n; i++) [a, m] = mesAnterior(a, m)
  const [inicio] = intervaloPeriodo(a, m, dia)
  const [, fim] = intervaloPeriodo(ano, mes, dia)
  return transacoesEntre(inicio, fim)
}

export async function movimentosParaSaldos() {
  const out = []
  const passo = 1000
  for (let de = 0; ; de += passo) {
    const { data, error } = await supabase
      .from('transacoes')
      .select('tipo,valor,conta_id,divida_id,natureza,capital')
      .order('id')
      .range(de, de + passo - 1)
    if (error) throw error
    out.push(...data)
    if (data.length < passo) break
  }
  return out
}
