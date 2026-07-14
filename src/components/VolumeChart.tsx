import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Artigo, Noticia } from '@/types/domain'

const DIAS = 10

function buildSeries(artigos: Artigo[], noticias: Noticia[]) {
  const keys: string[] = []
  const today = new Date()
  for (let i = DIAS - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    keys.push(d.toISOString().slice(0, 10))
  }

  const countBy = (items: { publicado_em: string | null }[]) => {
    const m: Record<string, number> = {}
    for (const it of items) {
      const k = it.publicado_em?.slice(0, 10)
      if (k) m[k] = (m[k] ?? 0) + 1
    }
    return m
  }

  const ca = countBy(artigos)
  const cnews = countBy(noticias)

  return keys.map((k) => ({
    dia: `${k.slice(8, 10)}/${k.slice(5, 7)}`,
    Artigos: ca[k] ?? 0,
    Notícias: cnews[k] ?? 0,
  }))
}

export function VolumeChart({
  artigos,
  noticias,
}: {
  artigos: Artigo[]
  noticias: Noticia[]
}) {
  const data = buildSeries(artigos, noticias)

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          vertical={false}
        />
        <XAxis
          dataKey="dia"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
        />
        <YAxis
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          width={28}
          tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
        />
        <Tooltip
          cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
          contentStyle={{
            background: 'hsl(var(--popover))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 8,
            fontSize: 12,
            color: 'hsl(var(--popover-foreground))',
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar
          dataKey="Artigos"
          fill="hsl(var(--chart-1))"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
        <Bar
          dataKey="Notícias"
          fill="hsl(var(--chart-2))"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
