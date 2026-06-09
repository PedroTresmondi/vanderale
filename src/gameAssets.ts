/**
 * gameAssets.ts — todos os require() de imagens do jogo em um só lugar.
 * Adicione novos arquivos aqui; as telas só importam daqui.
 */

// ─── Fundos das telas ─────────────────────────────────────────────────────────
export const BG_RANKING = require('../assets/Tela de ranking .png')
export const BG_LOGIN   = require('../assets/Tela de login .png')

// ─── Verso das cartas (único para todas) ──────────────────────────────────────
export const CARD_BACK = require('../assets/Parte de trás de todas as cartas.png')

// ─── Frentes + pop-ups por par ────────────────────────────────────────────────
// Cada entrada: card1/card2 = frentes do par | popup = overlay ao acertar
export const CARD_ASSETS = {
  batataFrita: {
    card1: require('../assets/Frente Batata frita  com ragu.png'),
    card2: require('../assets/Frente batata frita segundo card .png'),
    popup: require('../assets/Pop up batata frita com ragu.png'),
    label: 'BATATA FRITA',
  },
  lasanha: {
    card1: require('../assets/Frente lasanha à bolonhesa card.png'),
    card2: require('../assets/Frente lasanha bolonhesa segundo card.png'),
    popup: require('../assets/Pop up lasanha à bolonhesa .png'),
    label: 'LASANHA',
  },
  massasFrescas: {
    card1: require('../assets/Frente massa frescas card .png'),
    card2: require('../assets/Frente massas frescas segundo card.png'),
    popup: require('../assets/Pop up massas frescas .png'),
    label: 'MASSAS FRESCAS',
  },
  paixaoArdente: {
    card1: require('../assets/Frente paixão ardente.png'),
    card2: require('../assets/Frente paixão ardente segundo card.png'),
    popup: require('../assets/Pop up paixão ardente.png'),
    label: 'PAIXÃO ARDENTE',
  },
  tempura: {
    card1: require('../assets/Frente tempurá de quiabo.png'),
    card2: require('../assets/Frente tempurá de quiabo segunda frente .png'),
    popup: require('../assets/Pop tempurá de quiabo.png'),
    label: 'TEMPURÁ DE QUIABO',
  },
  vanderale: {
    card1: require('../assets/Frente vanderale card .png'),
    card2: require('../assets/Frente vanderale segundo card .png'),
    popup: require('../assets/Pop up vanderale .png'),
    label: 'VANDERALE',
  },
}
