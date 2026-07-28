import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Activity } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/hooks/useAuth'
import { useEspecialidades } from '@/hooks/useCurareData'
import { useMock } from '@/lib/supabase'

const inputCls =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const btnCls =
  'inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50'

export default function Auth() {
  const { session, signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const espQ = useEspecialidades()

  const [tab, setTab] = useState<'login' | 'cadastro'>('login')

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [nome, setNome] = useState('')
  const [especialidadeId, setEspecialidadeId] = useState('')

  const [erro, setErro] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (session) navigate('/', { replace: true })
  }, [session, navigate])

  if (useMock) {
    return <Navigate to="/" replace />
  }

  async function submitLogin(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setOk(null)
    setBusy(true)
    try {
      await signIn(email, senha)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Falha no login')
    } finally {
      setBusy(false)
    }
  }

  async function submitCadastro(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setOk(null)
    if (!nome.trim()) {
      setErro('Informe seu nome')
      return
    }
    if (!especialidadeId) {
      setErro('Escolha sua especialidade')
      return
    }
    setBusy(true)
    try {
      await signUp(email, senha, nome.trim(), especialidadeId)
      setOk(
        'Cadastro criado. Verifique seu email se a confirmação estiver ativa; caso contrário, faça login.',
      )
      setTab('login')
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Falha no cadastro')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight">Curae</div>
            <div className="text-xs text-muted-foreground">
              Radar de atualização médica
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Acessar</CardTitle>
            <CardDescription>
              Entre com seu email e senha, ou cadastre-se com sua especialidade.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={(v) => setTab(v as 'login' | 'cadastro')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Entrar</TabsTrigger>
                <TabsTrigger value="cadastro">Cadastrar</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={submitLogin} className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Email</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls}
                      autoComplete="email"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Senha</span>
                    <input
                      type="password"
                      required
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      className={inputCls}
                      autoComplete="current-password"
                    />
                  </label>
                  <button type="submit" disabled={busy} className={btnCls}>
                    {busy ? 'Entrando…' : 'Entrar'}
                  </button>
                </form>
              </TabsContent>

              <TabsContent value="cadastro">
                <form onSubmit={submitCadastro} className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Nome</span>
                    <input
                      type="text"
                      required
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className={inputCls}
                      autoComplete="name"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Email</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls}
                      autoComplete="email"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Senha</span>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      className={inputCls}
                      autoComplete="new-password"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Especialidade</span>
                    <select
                      required
                      value={especialidadeId}
                      onChange={(e) => setEspecialidadeId(e.target.value)}
                      className={inputCls}
                      disabled={espQ.isLoading}
                    >
                      <option value="">
                        {espQ.isLoading ? 'Carregando…' : 'Selecione…'}
                      </option>
                      {(espQ.data ?? []).map((esp) => (
                        <option key={esp.id} value={esp.id}>
                          {esp.nome}
                          {esp.topic_id ? '' : ' (sem curadoria ativa)'}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="submit" disabled={busy} className={btnCls}>
                    {busy ? 'Cadastrando…' : 'Criar conta'}
                  </button>
                </form>
              </TabsContent>
            </Tabs>

            {erro && (
              <p className="mt-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {erro}
              </p>
            )}
            {ok && (
              <p className="mt-4 rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm">
                {ok}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
