import AsyncStorage from '@react-native-async-storage/async-storage'
import { Cadastro, Partida, Premio, Resgate, Sessao, Configuracao } from '../types'

// ─── Chaves separadas por entidade ───────────────────────────────────────────
const KEYS = {
  CADASTROS: 'vanderale:cadastros',
  PARTIDAS:  'vanderale:partidas',
  PREMIOS:   'vanderale:premios',
  RESGATES:  'vanderale:resgates',
  SESSOES:   'vanderale:sessoes',
  CONFIG:    'vanderale:config',
}

// ─── Utilitário de data/hora local (sem internet — usa relógio do sistema) ───
export function dataHoraLocal(date: Date = new Date()): string {
  const d = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const t = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${d} - ${t}`
}

export function dataParaArquivo(date: Date = new Date()): string {
  // formato seguro para nomes de arquivo: 2026-06-08_14-30
  const iso = date.toISOString()           // "2026-06-08T14:30:00.000Z"
  const local = new Date(iso)
  const yy = local.getFullYear()
  const mm = String(local.getMonth() + 1).padStart(2, '0')
  const dd = String(local.getDate()).padStart(2, '0')
  const hh = String(local.getHours()).padStart(2, '0')
  const mi = String(local.getMinutes()).padStart(2, '0')
  return `${yy}-${mm}-${dd}_${hh}-${mi}`
}

// ─── Defaults ────────────────────────────────────────────────────────────────
export const DEFAULT_CONFIG: Configuracao = {
  pontosPorPar: 100,
  tempoMaximo: 120,
  bonusTempo: 200,
  pinAdmin: '1234',
  previewTime: 5,
  tempoInformativo: 8,
}

const DEFAULT_PREMIOS: Premio[] = [
  { id: '1', nome: 'Drink Grátis',    descricao: 'Um drink da casa por conta do Vanderale',       faixaMin: 0,   faixaMax: 349,  estoque: 50 },
  { id: '2', nome: 'Petisco Especial',descricao: 'Petisco da casa + drink',                        faixaMin: 350, faixaMax: 549,  estoque: 30 },
  { id: '3', nome: '🏆 PRÊMIO OURO',  descricao: 'Prêmio especial VANDERALE — fale com o atendente!', faixaMin: 550, faixaMax: 9999, estoque: 10 },
]

// ─────────────────────────────────────────────────────────────────────────────
// CADASTROS
// ─────────────────────────────────────────────────────────────────────────────
export async function getCadastros(): Promise<Cadastro[]> {
  const json = await AsyncStorage.getItem(KEYS.CADASTROS)
  if (!json) return []
  const list = JSON.parse(json) as any[]
  // migração: garante campos LGPD em registros antigos
  return list.map(c => ({
    dataNascimento: '',
    aceitouLGPD: false,
    dataAceiteLGPD: '',
    ...c,
  }))
}

export async function saveCadastro(cadastro: Cadastro): Promise<void> {
  const list = await getCadastros()
  const idx = list.findIndex(c => c.id === cadastro.id)
  if (idx >= 0) list[idx] = cadastro
  else list.push(cadastro)
  await AsyncStorage.setItem(KEYS.CADASTROS, JSON.stringify(list))
}

export async function getCadastroByTelefone(telefone: string): Promise<Cadastro | null> {
  const list = await getCadastros()
  return list.find(c => c.telefone === telefone) ?? null
}

// ─────────────────────────────────────────────────────────────────────────────
// SESSÕES
// ─────────────────────────────────────────────────────────────────────────────
export async function getSessoes(): Promise<Sessao[]> {
  const json = await AsyncStorage.getItem(KEYS.SESSOES)
  return json ? JSON.parse(json) : []
}

/** Retorna a sessão ativa (sem dataFim). Cria automaticamente se não existir. */
export async function getSessaoAtiva(): Promise<Sessao> {
  const sessoes = await getSessoes()
  const ativa = sessoes.find(s => !s.dataFim)
  if (ativa) return ativa
  const agora = new Date()
  const nova: Sessao = {
    id: String(agora.getTime()),
    nome: `Ranking ${dataHoraLocal(agora)}`,
    dataInicio: agora.toISOString(),
  }
  await AsyncStorage.setItem(KEYS.SESSOES, JSON.stringify([...sessoes, nova]))
  return nova
}

/** Fecha a sessão ativa e abre uma nova. Retorna a nova sessão. */
export async function novaSessao(nome?: string): Promise<Sessao> {
  const sessoes = await getSessoes()
  const agora = new Date()
  const fechadas = sessoes.map(s => s.dataFim ? s : { ...s, dataFim: agora.toISOString() })
  const nova: Sessao = {
    id: String(agora.getTime()),
    nome: nome ?? `Ranking ${dataHoraLocal(agora)}`,
    dataInicio: agora.toISOString(),
  }
  await AsyncStorage.setItem(KEYS.SESSOES, JSON.stringify([...fechadas, nova]))
  return nova
}

// ─────────────────────────────────────────────────────────────────────────────
// PARTIDAS
// ─────────────────────────────────────────────────────────────────────────────
export async function getPartidas(): Promise<Partida[]> {
  const json = await AsyncStorage.getItem(KEYS.PARTIDAS)
  return json ? JSON.parse(json) : []
}

export async function savePartida(partida: Partida): Promise<void> {
  const list = await getPartidas()
  const idx = list.findIndex(p => p.id === partida.id)
  if (idx >= 0) list[idx] = partida
  else list.push(partida)
  await AsyncStorage.setItem(KEYS.PARTIDAS, JSON.stringify(list))
}

// Retorna partidas enriquecidas com o nome do cadastro
export async function getPartidasComCadastro(): Promise<(Partida & { nome: string })[]> {
  const [partidas, cadastros] = await Promise.all([getPartidas(), getCadastros()])
  const map = Object.fromEntries(cadastros.map(c => [c.id, c.nome]))
  return partidas.map(p => ({ ...p, nome: map[p.cadastroId] ?? '???' }))
}

// Top N scores únicos por cadastro dentro de uma sessão específica
export async function getRankingDaSessao(
  sessaoId: string,
  top = 5
): Promise<(Partida & { nome: string })[]> {
  const todas = await getPartidasComCadastro()
  const daSessao = todas.filter(p => p.sessaoId === sessaoId)
  const melhor: Record<string, Partida & { nome: string }> = {}
  for (const p of daSessao) {
    if (!melhor[p.cadastroId] || p.pontuacao > melhor[p.cadastroId].pontuacao) {
      melhor[p.cadastroId] = p
    }
  }
  return Object.values(melhor)
    .sort((a, b) => b.pontuacao - a.pontuacao)
    .slice(0, top)
}

// Ranking da sessão ativa
export async function getRanking(top = 5): Promise<(Partida & { nome: string })[]> {
  const sessao = await getSessaoAtiva()
  return getRankingDaSessao(sessao.id, top)
}

// ─────────────────────────────────────────────────────────────────────────────
// PRÊMIOS
// ─────────────────────────────────────────────────────────────────────────────
export async function getPremios(): Promise<Premio[]> {
  const json = await AsyncStorage.getItem(KEYS.PREMIOS)
  if (!json) {
    await AsyncStorage.setItem(KEYS.PREMIOS, JSON.stringify(DEFAULT_PREMIOS))
    return DEFAULT_PREMIOS
  }
  return JSON.parse(json)
}

export async function savePremios(premios: Premio[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.PREMIOS, JSON.stringify(premios))
}

export async function decrementEstoque(premioId: string): Promise<Premio | null> {
  const premios = await getPremios()
  const premio = premios.find(p => p.id === premioId)
  if (premio && premio.estoque > 0) {
    premio.estoque--
    await savePremios(premios)
    return premio
  }
  return null
}

// ─────────────────────────────────────────────────────────────────────────────
// RESGATES
// ─────────────────────────────────────────────────────────────────────────────
export async function getResgates(): Promise<Resgate[]> {
  const json = await AsyncStorage.getItem(KEYS.RESGATES)
  return json ? JSON.parse(json) : []
}

export async function saveResgate(resgate: Resgate): Promise<void> {
  const list = await getResgates()
  list.push(resgate)
  await AsyncStorage.setItem(KEYS.RESGATES, JSON.stringify(list))
}

// ─────────────────────────────────────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────────────────────────────────────
export async function getConfig(): Promise<Configuracao> {
  const json = await AsyncStorage.getItem(KEYS.CONFIG)
  if (!json) {
    await AsyncStorage.setItem(KEYS.CONFIG, JSON.stringify(DEFAULT_CONFIG))
    return DEFAULT_CONFIG
  }
  return { ...DEFAULT_CONFIG, ...JSON.parse(json) }
}

export async function saveConfig(config: Configuracao): Promise<void> {
  await AsyncStorage.setItem(KEYS.CONFIG, JSON.stringify(config))
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPORT CSV — junta todas as tabelas
// ─────────────────────────────────────────────────────────────────────────────
export async function exportCSV(): Promise<string> {
  const [partidas, cadastros, resgates] = await Promise.all([
    getPartidas(), getCadastros(), getResgates(),
  ])
  const cadMap = Object.fromEntries(cadastros.map(c => [c.id, c]))
  const resMap: Record<string, Resgate> = {}
  for (const r of resgates) resMap[r.partidaId] = r   // última por partida

  const sessoes = await getSessoes()
  const sessaoMap = Object.fromEntries(sessoes.map(s => [s.id, s.nome]))

  const header = 'Sessão,Nome,Telefone,Data Nascimento,Pontuação,Pares,Tempo(s),Data,Prêmio,Status Resgate,Aceite LGPD,Data Aceite LGPD'
  const rows = partidas
    .sort((a, b) => b.pontuacao - a.pontuacao)
    .map(p => {
      const c = cadMap[p.cadastroId]
      const r = resMap[p.id]
      return [
        `"${sessaoMap[p.sessaoId] ?? p.sessaoId}"`,
        `"${c?.nome ?? ''}"`,
        `"${c?.telefone ?? ''}"`,
        `"${c?.dataNascimento ?? ''}"`,
        p.pontuacao,
        p.pares,
        p.tempo,
        `"${new Date(p.data).toLocaleString('pt-BR')}"`,
        `"${r?.premioNome ?? ''}"`,
        `"${r?.status ?? ''}"`,
        c?.aceitouLGPD ? 'sim' : 'não',
        `"${c?.dataAceiteLGPD ? new Date(c.dataAceiteLGPD).toLocaleString('pt-BR') : ''}"`,
      ].join(',')
    })
  return [header, ...rows].join('\n')
}
