export type Screen =
  | 'idle'
  | 'login'
  | 'cadastro'
  | 'jogo'
  | 'premiacao'
  | 'dashboard'

export type Player = {
  id: string
  nome: string
  telefone: string
  email: string
  pontuacao: number
  tempo: number
  pares: number
  data: string
}

export type Premio = {
  id: string
  nome: string
  descricao: string
  faixaMin: number
  faixaMax: number
  estoque: number
}

export type Configuracao = {
  pontosPorPar: number
  tempoMaximo: number
  bonusTempo: number
  pinAdmin: string
  previewTime: number   // segundos que as cartas ficam abertas no início
}
