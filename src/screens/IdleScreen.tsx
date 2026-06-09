import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ImageBackground, useWindowDimensions } from 'react-native'
import { B } from '../brand'
import { fp } from '../scale'
import { getRanking } from '../db/storage'
import { Partida } from '../types'
import { BG_RANKING } from '../gameAssets'

// ─── Dimensões originais do design ───────────────────────────────────────────
const IMG_W = 1080
const IMG_H = 1920

// Posições (px) das linhas da tabela no design original 1080×1920
// Ajuste aqui se precisar calibrar
const TABLE_ROW1_CENTER_Y = 1030  // centro vertical da linha 1 no design 1080×1920
const TABLE_ROW_STEP_Y    = 154   // espaçamento entre centros de linhas
const TABLE_NAME_LEFT_X   = 210   // início do nome (após coluna rosa)
const TABLE_SCORE_RIGHT_X = 1000  // fim da área de pontuação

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

  // Calcula a altura de cada linha em pixels de tela
  const rowH  = TABLE_ROW_STEP_Y * scale
  // Posição esquerda e direita em pixels de tela
  const left  = TABLE_NAME_LEFT_X   * scale + offsetX
  const right = sw - TABLE_SCORE_RIGHT_X * scale - offsetX

  return (
    <ImageBackground source={BG_RANKING} style={s.root} resizeMode="cover">

      {/* Toque em qualquer lugar inicia o jogo */}
      <TouchableOpacity style={s.startZone} onPress={onStart} activeOpacity={1} />

      {/* Overlay das 5 linhas do ranking */}
      {Array.from({ length: 5 }).map((_, i) => {
        const player = topPlayers[i]
        // Centro vertical da linha i no design → converte para tela
        const centerY = (TABLE_ROW1_CENTER_Y + i * TABLE_ROW_STEP_Y) * scale + offsetY
        const top = centerY - rowH / 2

        return (
          <View
            key={i}
            pointerEvents="none"
            style={[s.rankRow, { top, left, right, height: rowH }]}
          >
            {player ? (
              <>
                <Text style={[s.rankName, { fontSize: fp(2.6) }]} numberOfLines={1}>
                  {fmt(player.nome)}
                </Text>
                <Text style={[s.rankScore, { fontSize: fp(2.6) }]}>
                  {player.pontuacao}
                </Text>
              </>
            ) : null}
          </View>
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
  rankRow: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  rankName: {
    flex: 1,
    fontFamily: B.font,
    fontWeight: '800',
    color: '#1a1230',
    letterSpacing: 0.5,
  },
  rankScore: {
    fontFamily: B.font,
    fontWeight: '900',
    color: '#1a1230',
    marginLeft: 8,
    minWidth: 60,
    textAlign: 'right',
  },
  adminZone: { position: 'absolute', top: 0, right: 0, width: 80, height: 80 },
})
