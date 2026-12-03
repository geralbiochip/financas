import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Login from './pages/Login.jsx'
import Shell from './pages/Shell.jsx'

export default function App() {
  const [sessao, setSessao] = useState(null)
  const [aCarregar, setACarregar] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session)
      setACarregar(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => setSessao(s))
    return () => listener.subscription.unsubscribe()
  }, [])

  if (aCarregar) return <div className="min-h-screen flex items-center justify-center">A carregar...</div>
  return sessao ? <Shell email={sessao.user.email} /> : <Login />
}
