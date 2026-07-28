import type {
  Alerta,
  Artigo,
  Especialidade,
  Noticia,
  Profile,
  Topico,
} from '@/types/domain'

/**
 * Dataset de demonstração. Usado quando o Supabase não está configurado
 * (ou quando VITE_USE_MOCK=true), pra o painel renderizar e ser gravado
 * antes de plugar as chaves reais. Os dados imitam o que o n8n grava
 * a partir do PubMed e do NewsData.io.
 */

/** Amostra pra o combobox de cadastro no modo demonstração. Não precisa ser
 *  a lista CFM completa — a migration 0002 popula a tabela real. */
export const mockEspecialidades: Especialidade[] = [
  { id: 'e1', nome: 'Cardiologia', topic_id: 't1' },
  { id: 'e2', nome: 'Endocrinologia e Metabologia', topic_id: 't2' },
  { id: 'e3', nome: 'Neurologia', topic_id: 't3' },
  { id: 'e4', nome: 'Dermatologia', topic_id: null },
  { id: 'e5', nome: 'Pediatria', topic_id: null },
  { id: 'e6', nome: 'Ginecologia e Obstetrícia', topic_id: null },
]

export const mockProfile: Profile = {
  id: 'mock-user',
  nome: 'Dra. Demonstração',
  especialidade_id: 'e1',
  especialidade_nome: 'Cardiologia',
  topic_id: 't1',
}

export const mockTopicos: Topico[] = [
  { id: 't1', nome: 'Cardiologia', termo_busca: 'cardiology', ativo: true },
  { id: 't2', nome: 'Endocrinologia', termo_busca: 'endocrinology diabetes', ativo: true },
  { id: 't3', nome: 'Neurologia', termo_busca: 'neurology stroke', ativo: true },
]

export const mockArtigos: Artigo[] = [
  {
    id: 'a1',
    pmid: '40012345',
    titulo:
      'Semaglutide and Cardiovascular Outcomes in Patients Without Diabetes',
    resumo:
      'Ensaio randomizado com 17.604 pacientes mostrou redução de 20% em eventos cardiovasculares maiores com semaglutida semanal em sobrepeso/obesidade sem diabetes.',
    autores: 'Lincoff AM, Brown-Frandsen K, et al.',
    journal: 'N Engl J Med',
    publicado_em: '2026-07-12',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40012345/',
    topico_id: 't1',
    topico_nome: 'Cardiologia',
    captured_at: '2026-07-14T06:05:00Z',
  },
  {
    id: 'a2',
    pmid: '40012301',
    titulo:
      'Early Rhythm Control versus Rate Control in Atrial Fibrillation: 5-Year Follow-up',
    resumo:
      'Coorte prospectiva sugere benefício sustentado do controle precoce do ritmo na redução de AVC e insuficiência cardíaca.',
    autores: 'Kirchhof P, Camm AJ, et al.',
    journal: 'Circulation',
    publicado_em: '2026-07-10',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40012301/',
    topico_id: 't1',
    topico_nome: 'Cardiologia',
    captured_at: '2026-07-14T06:05:00Z',
  },
  {
    id: 'a3',
    pmid: '40011988',
    titulo:
      'Tirzepatide for the Treatment of Obstructive Sleep Apnea and Obesity',
    resumo:
      'Dois ensaios fase 3 demonstram redução significativa do índice de apneia-hipopneia com tirzepatida em adultos com obesidade.',
    autores: 'Malhotra A, Grunstein RR, et al.',
    journal: 'N Engl J Med',
    publicado_em: '2026-07-09',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40011988/',
    topico_id: 't2',
    topico_nome: 'Endocrinologia',
    captured_at: '2026-07-14T06:05:00Z',
  },
  {
    id: 'a4',
    pmid: '40011742',
    titulo:
      'Continuous Glucose Monitoring in Type 2 Diabetes Managed Without Insulin',
    resumo:
      'Metanálise indica melhora modesta da HbA1c com monitorização contínua de glicose em diabéticos tipo 2 sem insulina.',
    autores: 'Grace T, Salyer J, et al.',
    journal: 'Diabetes Care',
    publicado_em: '2026-07-07',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40011742/',
    topico_id: 't2',
    topico_nome: 'Endocrinologia',
    captured_at: '2026-07-14T06:05:00Z',
  },
  {
    id: 'a5',
    pmid: '40011503',
    titulo:
      'Tenecteplase versus Alteplase for Acute Ischemic Stroke: A Meta-analysis',
    resumo:
      'Tenecteplase mostrou não-inferioridade e maior praticidade logística no manejo do AVC isquêmico agudo em janela precoce.',
    autores: 'Warach SJ, Menon BK, et al.',
    journal: 'Lancet Neurol',
    publicado_em: '2026-07-05',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40011503/',
    topico_id: 't3',
    topico_nome: 'Neurologia',
    captured_at: '2026-07-14T06:05:00Z',
  },
  {
    id: 'a6',
    pmid: '40010987',
    titulo:
      'Lecanemab in Early Alzheimer Disease: Long-term Extension Results',
    resumo:
      'Extensão aberta reforça desaceleração do declínio cognitivo, com atenção a ARIA em portadores de APOE4.',
    autores: 'van Dyck CH, Swanson CJ, et al.',
    journal: 'JAMA Neurol',
    publicado_em: '2026-06-28',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40010987/',
    topico_id: 't3',
    topico_nome: 'Neurologia',
    captured_at: '2026-07-14T06:05:00Z',
  },
]

export const mockNoticias: Noticia[] = [
  {
    id: 'n1',
    external_id: 'news-92381',
    titulo: 'Anvisa aprova novo análogo de GLP-1 para controle de peso',
    descricao:
      'Agência autoriza medicamento após avaliação de dados de segurança cardiovascular; disponibilidade prevista para o segundo semestre.',
    fonte: 'Agência Brasil',
    publicado_em: '2026-07-13T14:20:00Z',
    url: 'https://example.org/noticias/anvisa-glp1',
    imagem_url: null,
    topico_id: 't2',
    topico_nome: 'Endocrinologia',
    captured_at: '2026-07-14T06:10:00Z',
  },
  {
    id: 'n2',
    external_id: 'news-92355',
    titulo: 'Sociedade de Cardiologia atualiza diretriz de fibrilação atrial',
    descricao:
      'Novo documento reforça controle precoce do ritmo e uso de anticoagulantes orais diretos.',
    fonte: 'Portal da Cardiologia',
    publicado_em: '2026-07-12T09:00:00Z',
    url: 'https://example.org/noticias/diretriz-fa',
    imagem_url: null,
    topico_id: 't1',
    topico_nome: 'Cardiologia',
    captured_at: '2026-07-14T06:10:00Z',
  },
  {
    id: 'n3',
    external_id: 'news-92310',
    titulo: 'Estudo brasileiro avalia trombolítico no AVC em rede pública',
    descricao:
      'Pesquisa multicêntrica analisa custo-efetividade do tenecteplase em hospitais do SUS.',
    fonte: 'CNN Brasil Saúde',
    publicado_em: '2026-07-11T18:45:00Z',
    url: 'https://example.org/noticias/avc-sus',
    imagem_url: null,
    topico_id: 't3',
    topico_nome: 'Neurologia',
    captured_at: '2026-07-14T06:10:00Z',
  },
  {
    id: 'n4',
    external_id: 'news-92288',
    titulo: 'Congresso discute IA no diagnóstico de arritmias',
    descricao:
      'Especialistas debatem validação clínica de algoritmos aplicados a ECG de 12 derivações.',
    fonte: 'Medicina S/A',
    publicado_em: '2026-07-10T11:30:00Z',
    url: 'https://example.org/noticias/ia-arritmias',
    imagem_url: null,
    topico_id: 't1',
    topico_nome: 'Cardiologia',
    captured_at: '2026-07-14T06:10:00Z',
  },
  {
    id: 'n5',
    external_id: 'news-92240',
    titulo: 'Rastreamento de diabetes tipo 2 pode começar mais cedo',
    descricao:
      'Força-tarefa sugere antecipar idade de rastreio diante do aumento de casos em adultos jovens.',
    fonte: 'Agência Brasil',
    publicado_em: '2026-07-08T08:15:00Z',
    url: 'https://example.org/noticias/rastreio-dm2',
    imagem_url: null,
    topico_id: 't2',
    topico_nome: 'Endocrinologia',
    captured_at: '2026-07-14T06:10:00Z',
  },
]

export const mockAlertas: Alerta[] = [
  {
    id: 'al1',
    tipo: 'novo_artigo',
    titulo: 'Novo artigo de alto impacto em Cardiologia',
    descricao:
      'Semaglutide and Cardiovascular Outcomes — N Engl J Med (fator de impacto elevado).',
    ref_url: 'https://pubmed.ncbi.nlm.nih.gov/40012345/',
    topico_id: 't1',
    topico_nome: 'Cardiologia',
    criado_em: '2026-07-14T06:06:00Z',
    enviado: true,
  },
  {
    id: 'al2',
    tipo: 'volume',
    titulo: 'Pico de publicações em Endocrinologia',
    descricao: '4 artigos novos nas últimas 24h — acima da média semanal.',
    ref_url: null,
    topico_id: 't2',
    topico_nome: 'Endocrinologia',
    criado_em: '2026-07-14T06:07:00Z',
    enviado: true,
  },
  {
    id: 'al3',
    tipo: 'nova_noticia',
    titulo: 'Nova diretriz divulgada na imprensa',
    descricao: 'Sociedade de Cardiologia atualiza diretriz de fibrilação atrial.',
    ref_url: 'https://example.org/noticias/diretriz-fa',
    topico_id: 't1',
    topico_nome: 'Cardiologia',
    criado_em: '2026-07-13T10:00:00Z',
    enviado: false,
  },
]
