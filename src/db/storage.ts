import AsyncStorage from '@react-native-async-storage/async-storage'
import { Player, Premio, Configuracao } from '../types'

const KEYS = {
  PLAYERS: 'vanderale:players',
  PREMIOS: 'vanderale:premios',
  CONFIG: 'vanderale:config',
}

export const DEFAULT_CONFIG: Configuracao = {
  pontosPorPar: 100,
  tempoMaximo: 120,
  bonusTempo: 200,
  pinAdmin: '1234',
  previewTime: 5,
}

const DEFAULT_PREMIOS: Premio[] = [
  { id: '1', nome: 'Drink Grátis', descricao: 'Um drink da casa por conta do Vanderale', faixaMin: 0, faixaMax: 349, estoque: 50 },
  { id: '2', nome: 'Petisco Especial', descricao: 'Petisco da casa + drink', faixaMin: 350, faixaMax: 549, estoque: 30 },
  { id: '3', nome: '🏆 PRÊMIO OURO', descricao: 'Prêmio especial VANDERALE — fale com o atendente!', faixaMin: 550, faixaMax: 9999, estoque: 10 },
]

export async function getPlayers(): Promise<Player[]> {
  const json = await AsyncStorage.getItem(KEYS.PLAYERS)
  return json ? JSON.parse(json) : []
}

export async function savePlayer(player: Player): Promise<void> {
  const players = await getPlayers()
  const idx = players.findIndex(p => p.id === player.id)
  if (idx >= 0) players[idx] = player
  else players.push(player)
  await AsyncStorage.setItem(KEYS.PLAYERS, JSON.stringify(players))
}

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

export async function exportCSV(): Promise<string> {
  const players = await getPlayers()
  const header = 'Nome,Telefone,Email,Pontuação,Pares,Tempo(s),Data'
  const rows = players.map(p =>
    `"${p.nome}","${p.telefone}","${p.email ?? ''}",${p.pontuacao},${p.pares},${p.tempo},"${new Date(p.data).toLocaleString('pt-BR')}"`
  )
  return [header, ...rows].join('\n')
}
