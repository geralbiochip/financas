<<<<<<< HEAD
# Finanças Pessoais v2

React + Vite + Tailwind + Supabase + Recharts.

## Novidades da v2
- Navegação por separadores (barra inferior no telemóvel, lateral no computador)
- Navegação por mês, pesquisa e filtros
- Editar transações e exportar para CSV
- Categorias personalizadas
- Orçamentos por categoria com barras de progresso e alertas
- Subscrições com próxima cobrança e botão "Registar pagamento"
- Metas de poupança com sugestão mensal
- Gráfico dos últimos 6 meses e taxa de poupança
- Valores em euros (pt-PT), recuperação de palavra-passe
- Instalável no telemóvel (PWA básica)

## Atualizar a partir da v1
1. Copia o conteúdo desta pasta por cima do projeto (mantém o teu `.env`).
2. No Supabase > SQL Editor, executa APENAS `supabase/schema_v2.sql`.
3. `npm install` e `npm run dev`.

## Variáveis (.env)
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```
Nunca uses a chave `sb_secret_...` no frontend.
=======
# financas
>>>>>>> d7bb6cd03f746783f4b664f2c694afd193138a11
