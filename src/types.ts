export type Screen =
  | 'idle'
  | 'login'
  | 'cadastro'
  | 'jogo'
  | 'premiacao'
  | 'dashboard'

// ─── Cadastro: identidade do jogador ─────────────────────────────────────────
export type Cadastro = {
  id: string
  nome: string
  telefone: string
  dataCadastro: string
}

// ─── Partida: resultado de uma sessão de jogo ─────────────────────────────────
export type Partida = {
  id: string
  cadastroId: string
  pontuacao: number
  tempo: number       // segundos gastos
  pares: number       // pares acertados (0–6)
  data: string        // ISO string
}

// ─── Premio: faixa de prêmio configurada no painel ───────────────────────────
export type Premio = {
  id: string
  nome: string
  descricao: string
  faixaMin: number
  faixaMax: number
  estoque: number
}

// ─── Resgate: tracking de prêmio desbloqueado por uma partida ────────────────
export type Resgate = {
  id: string
  cadastroId: string
  partidaId: string
  premioId: string
  premioNome: string
  pontuacao: number
  data: string        // ISO string
  status: 'pendente' | 'resgatado'
}

// ─── Configuracao: parâmetros do jogo ────────────────────────────────────────
export type Configuracao = {
  pontosPorPar: number
  tempoMaximo: number
  bonusTempo: number
  pinAdmin: string
  previewTime: number
}
