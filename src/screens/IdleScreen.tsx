import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ImageBackground } from 'react-native'
import { B } from '../brand'
import { wp, hp, fp } from '../scale'
import { getRanking } from '../db/storage'
import { Partida } from '../types'
import { BG_RANKING } from '../gameAssets'

type Props = { onStart: () => void; onAdmin: () => void }

export default function IdleScreen({ onStart, onAdmin }: Props) {
  const [topPlayers, setTopPlayers] = useState<(Partida & { nome: string })[]>([])
  const [adminTaps, setAdminTaps] = useState(0)
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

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

  // Espaçamento vertical calibrado para o design 1080×1920 (5 linhas)
  // Ajuste ROW_START_HP e ROW_STEP_HP se o texto não alinhar com as linhas da imagem
  const ROW_START_HP = 47.0   // % do topo — centro da linha 1 ≈ 49%
  const ROW_STEP_HP  = 8.0    // % de espaçamento entre linhas (tabela ~40% da altura)

  return (
    <ImageBackground source={BG_RANKING} style={s.root} resizeMode="cover">

      {/* Área de toque para iniciar — cobre a tela toda */}
      <TouchableOpacity style={s.startZone} onPress={onStart} activeOpacity={1} />

      {/* Overlay das 5 linhas do ranking ─────────────────────────── */}
      {Array.from({ length: 5 }).map((_, i) => {
        const player = topPlayers[i]
        return (
          <View
            key={i}
            pointerEvents="none"
            style={[s.rankRow, { top: hp(ROW_START_HP + i * ROW_STEP_HP) }]}
          >
            {player ? (
              <>
                <Text style={s.rankName} numberOfLines={1}>{fmt(player.nome)}</Text>
                <Text style={s.rankScore}>{player.pontuacao}</Text>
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

  // Cobre tudo para qualquer toque iniciar o jogo
  startZone: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },

  // Linha de overlay sobre a tabela — alinhada pela posição `top` dinâmica
  rankRow: {
    position: 'absolute',
    left: wp(19),      // começa após a coluna rosa dos números (~18% da largura)
    right: wp(6),
    height: hp(7.5),   // altura de cada linha da tabela (~8% do design 9:16)
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(2),
  },
  rankName: {
    flex: 1,
    fontFamily: B.font,
    fontWeight: '800',
    fontSize: fp(2.6),
    color: '#1a1230',
    letterSpacing: 0.5,
  },
  rankScore: {
    fontFamily: B.font,
    fontWeight: '900',
    fontSize: fp(2.8),
    color: '#1a1230',
    marginLeft: wp(2),
    minWidth: wp(10),
    textAlign: 'right',
  },

  // Zone secreta para acesso ao admin (5 toques no canto superior direito)
  adminZone: {
    position: 'absolute',
    top: 0, right: 0,
    width: 80, height: 80,
  },
})
