/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  BRAND — TROQUE AQUI QUANDO O DESIGNER ENTREGAR             ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * Este arquivo centraliza TUDO que é visual/identidade do bar.
 * Você NÃO precisa mexer em nenhuma outra tela para trocar logo,
 * fonte ou fundo — basta editar as constantes do objeto B abaixo.
 *
 * Padrão de uso nas telas:  import { B } from '../brand'
 *                            fontFamily: B.font
 */

import { ImageSourcePropType } from 'react-native'

export const B = {
  // ─── TIPOGRAFIA ─────────────────────────────────────────────────────────────
  //
  // Valor atual: 'monospace'  →  usa a fonte padrão do sistema operacional.
  //
  // Para usar uma fonte customizada do designer:
  //   1. Coloque o arquivo .ttf (ou .otf) dentro de  assets/fonts/
  //   2. No app.json, dentro de "expo" adicione:
  //        "fonts": [{ "name": "MinhaFonte", "path": "./assets/fonts/MinhaFonte.ttf" }]
  //   3. Mude a linha abaixo para:  font: 'MinhaFonte',
  //
  font: 'monospace',

  // ─── COR DE FUNDO ───────────────────────────────────────────────────────────
  //
  // Cor escura usada como fundo em todas as telas do jogo.
  // Se for usar bgImage (abaixo), essa cor fica atrás enquanto a imagem carrega.
  //
  bg: '#0d1408',

  // ─── IMAGEM DE FUNDO ────────────────────────────────────────────────────────
  //
  // Valor atual: null  →  usa apenas a cor bg acima (sem imagem).
  //
  // Para usar uma imagem de fundo:
  //   1. Coloque o arquivo em  assets/fundo.jpg  (ou .png)
  //   2. Mude para:  bgImage: require('../assets/fundo.jpg') as ImageSourcePropType,
  //   3. Nas telas, troque  <View style={s.root}>  por:
  //        <ImageBackground source={B.bgImage!} style={s.root} resizeMode="cover">
  //        </ImageBackground>
  //
  bgImage: null as ImageSourcePropType | null,

  // ─── LOGOTIPO ────────────────────────────────────────────────────────────────
  //
  // O logo atual é texto em bloco (sem imagem).
  // logoLines são as linhas dentro da caixa do logo.
  //
  // Para usar imagem de logo:
  //   1. Coloque o arquivo em  assets/logo.png
  //   2. Descomente:  logoImage: require('../assets/logo.png') as ImageSourcePropType,
  //   3. Nos componentes LogoBlock, troque o mapa de texto por:
  //        <Image source={B.logoImage!} style={{ width: wp(20), height: hp(8) }} resizeMode="contain" />
  //
  logoLines: ['VAN', 'DER', 'ALE'] as string[],

  // ─── IDENTIDADE TEXTUAL ─────────────────────────────────────────────────────

  /** Nome completo do bar — aparece em títulos e mensagens */
  nomeBa: 'VANDERALE',

  /** Handle do Instagram — tela de compartilhamento */
  handleInstagram: '@vanderale',
}
