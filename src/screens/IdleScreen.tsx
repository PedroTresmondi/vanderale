import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ImageBackground, useWindowDimensions } from 'react-native'
import { B } from '../brand'
import { fp } from '../scale'
import { FONTS } from '../fonts'
import { getRanking } from '../db/storage'
import { Partida } from '../types'
import { BG_RANKING } from '../gameAssets'

// ─── Dimensões originais do design ───────────────────────────────────────────
const IMG_W = 1080
const IMG_H = 1920

// Posições (px) das linhas da tabela no design original 1080×1920
// Ajuste aqui se precisar calibrar
const TABLE_ROW1_CENTER_Y = 876   // centro vertical da linha 1 no design 1080×1920 (medido via JS no browser)
const TABLE_ROW_STEP_Y    =  77   // espaçamento entre centros de linhas (verificado: 295px CSS / scale 3.839)
const TABLE_NAME_LEFT_X   = 210   // início do nome — verificado: elemento começa em CSS x=806 ✓
const TABLE_SCORE_RIGHT_X = 784   // fim da área de pontuação — tabela termina em img_x≈788, margem 4px

/**
 * Converte coordenadas do design original (1080×1920) para pixels de tela,
 * considerando o escalonamento do resizeMode="cover".
 */
function useCoverTransform() {
  const { width: sw, height: sh } = useWindowDimensions()
  const scale   = Math.max(sw / IMG_W, sh / IMG_H)
  const offsetX = (sw - IMG_W * scale) / 2
  const offsetY = (sh - IMG_H * scale) / 2
  return { scale, offsetX, offsetY, sw, sh }
}

type Props = { onStart: () => void; onAdmin: () => void }

export default function IdleScreen({ onStart, onAdmin }: Props) {
  const [topPlayers, setTopPlayers] = useState<(Partida & { nome: string })[]>([])
  const [adminTaps, setAdminTaps]   = useState(0)
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { scale, offsetX, offsetY, sw } = useCoverTransform()

  useEffect(() => {
    loadRanking()
    const iv = setInterval(loadRanking, 8000)
    return () => clearInterval(iv)
  }, [])

  const loadRanking = async () => {
    const top = await getRanking(5)
    setTopPlayers(top)
  }

  const handleAdminTap = () => {
    const n = adminTaps + 1
    setAdminTaps(n)
    if (tapTimer.current) clearTimeout(tapTimer.current)
    if (n >= 5) { setAdminTaps(0); onAdmin() }
    else tapTimer.current = setTimeout(() => setAdminTaps(0), 3000)
  }

  const fmt = (nome: string) => {
    const p = nome.split(' ')
    return p[0] + (p[1] ? ' ' + p[1][0] + '.' : '')
  }

  // Altura de cada linha e tamanho de fonte — tudo proporcional ao scale
  const rowH     = TABLE_ROW_STEP_Y * scale
  const fontSize = rowH * 0.48          // ~48% da altura da linha
  // Âncoras horizontais em pixels de tela (convertidas do design 1080×1920)
  const nameLeft   = TABLE_NAME_LEFT_X   * scale + offsetX
  const scoreRight = sw - TABLE_SCORE_RIGHT_X * scale - offsetX
  const scoreWidth = rowH * 3.5          // largura do campo de pontuação

  return (
    <ImageBackground source={BG_RANKING} style={s.root} resizeMode="cover">

      {/* Toque em qualquer lugar inicia o jogo */}
      <TouchableOpacity style={s.startZone} onPress={onStart} activeOpacity={1} />

      {/* Overlay das 5 linhas do ranking */}
      {Array.from({ length: 5 }).map((_, i) => {
        const player = topPlayers[i]
        if (!player) return null
        // Centro vertical da linha i no design → converte para tela
        const centerY = (TABLE_ROW1_CENTER_Y + i * TABLE_ROW_STEP_Y) * scale + offsetY
        const top = centerY - rowH / 2

        return (
          <React.Fragment key={i}>
            {/* Nome — da coluna rosa até a área do score */}
            <Text
              pointerEvents="none"
              numberOfLines={1}
              style={[s.rankName, {
                fontSize,
                top,
                left: nameLeft,
                right: scoreRight + scoreWidth + 4,
                height: rowH,
              }]}
            >
              {fmt(player.nome)}
            </Text>

            {/* Score — ancorado à direita da tabela, independente do nome */}
            <Text
              pointerEvents="none"
              style={[s.rankScore, {
                fontSize,
                top,
                right: scoreRight,
                width: scoreWidth,
                height: rowH,
              }]}
            >
              {player.pontuacao}
            </Text>
          </React.Fragment>
        )
      })}

      {/* Admin — canto superior direito, invisível */}
      <TouchableOpacity style={s.adminZone} onPress={handleAdminTap} activeOpacity={1} />

    </ImageBackground>
  )
}

const s = StyleSheet.create({
  root: { flex: 1 },
  startZone: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  rankName: {
    position: 'absolute',
    fontFamily: FONTS.body,
    fontWeight: '900',
    color: '#1a1a2e',
    letterSpacing: 0.5,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  rankScore: {
    position: 'absolute',
    fontFamily: FONTS.body,
    fontWeight: '900',
    color: '#1a1a2e',
    textAlign: 'right',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  adminZone: { position: 'absolute', top: 0, right: 0, width: 80, height: 80 },
})
