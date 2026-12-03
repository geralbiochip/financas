export const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const MES3 = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez']

export const CATEGORIAS_BASE = ['Alimentação','Casa','Transporte','Saúde','Lazer','Subscrições','Educação','Roupa','Crédito','Cartão de crédito','Salário','Subsídio de alimentação', 'Infordomicílio','Outros']

const fmt = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' })
export const eur = (v) => fmt.format(Number(v) || 0)

const pad = (n) => String(n).padStart(2, '0')
export const isoData = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function mesAnterior(ano, mes) {
  return mes === 1 ? [ano - 1, 12] : [ano, mes - 1]
}

export function mesSeguinte(ano, mes) {
  return mes === 12 ? [ano + 1, 1] : [ano, mes + 1]
}

// Período financeiro: começa no dia `dia` do mês (ex.: 20) e termina na véspera do mesmo dia no mês seguinte.
// O período é identificado pelo mês em que começa. Com dia = 1 equivale ao mês civil.
export function intervaloPeriodo(ano, mes, dia = 1) {
  const [a2, m2] = mesSeguinte(ano, mes)
  return [`${ano}-${pad(mes)}-${pad(dia)}`, `${a2}-${pad(m2)}-${pad(dia)}`]
}

export function periodoDe(dataISO, dia = 1) {
  const [a, m, d] = dataISO.split('-').map(Number)
  return d >= dia ? [a, m] : mesAnterior(a, m)
}

export function periodoAtual(dia = 1) {
  return periodoDe(isoData(new Date()), dia)
}

export function rotuloPeriodo(ano, mes, dia = 1) {
  if (dia === 1) return `${MESES[mes - 1]} ${ano}`
  const [a2, m2] = mesSeguinte(ano, mes)
  const fim = new Date(a2, m2 - 1, dia - 1)
  return `${dia} ${MES3[mes - 1]} ${ano} – ${fim.getDate()} ${MES3[fim.getMonth()]} ${fim.getFullYear()}`
}

export function rotuloCurto(mes, dia = 1) {
  return dia === 1 ? MESES[mes - 1].slice(0, 3) : `${dia} ${MES3[mes - 1]}`
}

export function proximaCobranca(dia) {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const construir = (ano, mes) => {
    const ultimo = new Date(ano, mes + 1, 0).getDate()
    return new Date(ano, mes, Math.min(dia, ultimo))
  }
  let alvo = construir(hoje.getFullYear(), hoje.getMonth())
  if (alvo < hoje) alvo = construir(hoje.getFullYear(), hoje.getMonth() + 1)
  const dias = Math.round((alvo - hoje) / 86400000)
  return { data: alvo, dias }
}

export function saldoConta(conta, movs) {
  return movs
    .filter(t => t.conta_id === conta.id)
    .reduce((s, t) => s + (t.tipo === 'receita' ? 1 : -1) * Number(t.valor), Number(conta.saldo_inicial))
}

export function emDivida(divida, movs) {
  return movs.filter(t => t.divida_id === divida.id).reduce((s, t) => {
    if (t.natureza === 'pag_divida') return s - (t.capital != null ? Number(t.capital) : Number(t.valor))
    if (t.natureza === 'normal' && t.tipo === 'despesa') return s + Number(t.valor)
    return s
  }, Number(divida.valor_inicial))
}

export function exportarCSV(transacoes, nomeFicheiro) {
  const cab = ['Data', 'Tipo', 'Categoria', 'Valor', 'Descrição']
  const linhas = transacoes.map(t => [
    t.data, t.tipo, t.categoria, String(t.valor).replace('.', ','), (t.descricao || '').replace(/"/g, '""')
  ])
  const csv = [cab, ...linhas].map(l => l.map(c => `"${c}"`).join(';')).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = nomeFicheiro
  a.click()
  URL.revokeObjectURL(a.href)
}
