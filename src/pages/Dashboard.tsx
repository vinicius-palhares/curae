import { useEffect, useMemo, useState } from 'react'
import { Bell, FileText, Info, Newspaper } from 'lucide-react'
import { Header } from '@/components/Header'
import { KpiCards } from '@/components/KpiCards'
import { VolumeChart } from '@/components/VolumeChart'
import { TopicoFilter } from '@/components/TopicoFilter'
import { ArtigosTable } from '@/components/ArtigosTable'
import { NoticiasList } from '@/components/NoticiasList'
import { AlertasList } from '@/components/AlertasList'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@astryxdesign/core/Badge'
import {
  useAlertas,
  useArtigos,
  useNoticias,
  useProfile,
  useTopicos,
} from '@/hooks/useCurareData'
import { useAuth } from '@/hooks/useAuth'
import type { Kpis } from '@/types/domain'

function countLast7(dates: (string | null)[]): number {
  const agora = new Date()
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 7)
  // PubMed marca alguns artigos com data futura (ahead-of-print); limita ao passado.
  return dates.filter((d) => {
    if (!d) return false
    const data = new Date(d)
    return data >= cutoff && data <= agora
  }).length
}

function maxIso(vals: (string | null)[]): string | null {
  const valid = vals.filter((v): v is string => Boolean(v))
  if (!valid.length) return null
  return valid.reduce((a, b) => (a > b ? a : b))
}

export default function Dashboard() {
  const { user } = useAuth()
  const profileQ = useProfile(user?.id)
  const profile = profileQ.data

  const [topico, setTopico] = useState<string | null>(null)
  const [topicoInicializado, setTopicoInicializado] = useState(false)

  // Ao carregar o profile pela primeira vez, aplica o tópico da especialidade
  // como filtro inicial (se houver curadoria pra ela). Depois disso, respeita
  // o que o usuário clicar no chip.
  useEffect(() => {
    if (topicoInicializado) return
    if (profileQ.isLoading) return
    if (profile?.topic_id) setTopico(profile.topic_id)
    setTopicoInicializado(true)
  }, [profile, profileQ.isLoading, topicoInicializado])

  const topicosQ = useTopicos()
  const artigosQ = useArtigos(topico ?? undefined)
  const noticiasQ = useNoticias(topico ?? undefined)
  const alertasQ = useAlertas()

  const especialidadeSemCuradoria =
    Boolean(profile?.especialidade_nome) && !profile?.topic_id

  const artigos = useMemo(() => artigosQ.data ?? [], [artigosQ.data])
  const noticias = useMemo(() => noticiasQ.data ?? [], [noticiasQ.data])
  const alertas = useMemo(() => alertasQ.data ?? [], [alertasQ.data])

  const kpis: Kpis = useMemo(
    () => ({
      totalArtigos: artigos.length,
      totalNoticias: noticias.length,
      artigos7d: countLast7(artigos.map((a) => a.publicado_em)),
      noticias7d: countLast7(noticias.map((n) => n.publicado_em)),
      alertasPendentes: alertas.filter((a) => !a.enviado).length,
      ultimaAtualizacao: maxIso([
        ...artigos.map((a) => a.captured_at),
        ...noticias.map((n) => n.captured_at),
      ]),
    }),
    [artigos, noticias, alertas],
  )

  const loadingCards = artigosQ.isLoading || noticiasQ.isLoading

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container space-y-6 py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Central de atualização médica
          </h1>
          <p className="text-muted-foreground">
            Evidência científica e notícias consolidadas por área, com alertas
            automáticos.
          </p>
        </div>

        {especialidadeSemCuradoria && (
          <div className="flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
            <Info className="mt-0.5 h-5 w-5 text-primary" />
            <div className="text-sm">
              <p className="font-medium text-foreground">
                Ainda não temos curadoria automatizada para{' '}
                {profile?.especialidade_nome}.
              </p>
              <p className="text-muted-foreground">
                Enquanto isso, explore as áreas disponíveis abaixo — as
                fontes (PubMed e portais de notícia) frequentemente publicam
                estudos com impacto além da especialidade original.
              </p>
            </div>
          </div>
        )}

        <TopicoFilter
          topicos={topicosQ.data ?? []}
          value={topico}
          onChange={setTopico}
        />

        <KpiCards kpis={kpis} loading={loadingCards} />

        <Card>
          <CardHeader>
            <CardTitle>Volume de publicações</CardTitle>
            <CardDescription>
              Artigos e notícias captados por dia (últimos 10 dias)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <VolumeChart artigos={artigos} noticias={noticias} />
          </CardContent>
        </Card>

        <Tabs defaultValue="artigos">
          <TabsList>
            <TabsTrigger value="artigos">
              <FileText className="h-4 w-4" /> Artigos
            </TabsTrigger>
            <TabsTrigger value="noticias">
              <Newspaper className="h-4 w-4" /> Notícias
            </TabsTrigger>
            <TabsTrigger value="alertas">
              <Bell className="h-4 w-4" /> Alertas
              {kpis.alertasPendentes > 0 && (
                <span className="ml-1">
                  <Badge variant="error" label={kpis.alertasPendentes} />
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="artigos">
            <ArtigosTable artigos={artigos} loading={artigosQ.isLoading} />
          </TabsContent>
          <TabsContent value="noticias">
            <NoticiasList noticias={noticias} loading={noticiasQ.isLoading} />
          </TabsContent>
          <TabsContent value="alertas">
            <AlertasList alertas={alertas} loading={alertasQ.isLoading} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
