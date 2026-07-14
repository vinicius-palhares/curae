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
          stroke="var(--color-border-emphasized)"
          vertical={false}
        />
        <XAxis
          dataKey="dia"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
        />
        <YAxis
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          width={28}
          tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
        />
        <Tooltip
          cursor={{ fill: 'var(--color-background-muted)' }}
          contentStyle={{
            background: 'var(--color-background-popover)',
            border: '1px solid var(--color-border)',
            borderRadius: 10,
            fontSize: 12,
            color: 'var(--color-text-primary)',
            boxShadow: '0 4px 16px var(--color-shadow)',
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar
          dataKey="Artigos"
          fill="var(--color-icon-blue)"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
        <Bar
          dataKey="Notícias"
          fill="var(--color-icon-teal)"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
