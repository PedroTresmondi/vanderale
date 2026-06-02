import React, { useEffect, useRef, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, ScrollView, Dimensions,
} from 'react-native'
import { C } from '../theme'
import { getPlayers } from '../db/storage'
import { Player } from '../types'

const { width } = Dimensions.get('window')

type Props = {
  onStart: () => void
  onAdmin: () => void
}

export default function IdleScreen({ onStart, onAdmin }: Props) {
  const [topPlayers, setTopPlayers] = useState<Player[]>([])
  const [adminTaps, setAdminTaps] = useState(0)
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pulse = useRef(new Animated.Value(1)).current

  useEffect(() => {
    loadRanking()
    const iv = setInterval(loadRanking, 8000)
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.035, duration: 850, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1, duration: 850, useNativeDriver: false }),
      ])
    ).start()
    return () => clearInterval(iv)
  }, [])

  const loadRanking = async () => {
    const players = await getPlayers()
    setTopPlayers(players.sort((a, b) => b.pontuacao - a.pontuacao).slice(0, 5))
  }

  const handleAdminTap = () => {
    const next = adminTaps + 1
    setAdminTaps(next)
    if (tapTimer.current) clearTimeout(tapTimer.current)
    if (next >= 5) { setAdminTaps(0); onAdmin() }
    else tapTimer.current = setTimeout(() => setAdminTaps(0), 3000)
  }

  const formatName = (nome: string) => {
    const parts = nome.split(' ')
    return parts[0] + (parts[1] ? ' ' + parts[1][0] + '.' : '')
  }

  return (
    <View style={styles.container}>
      {/* fundo escuro grunge */}
      <View style={styles.bgOverlay} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* ─── LOGO ─── */}
        <View style={styles.logoWrapper}>
          <View style={styles.logoBox}>
            <Text style={styles.logoLine}>VAN</Text>
            <Text style={styles.logoLine}>DER</Text>
            <Text style={styles.logoLine}>ALE</Text>
          </View>
        </View>

        {/* ─── TÍTULO ─── */}
        <Text style={styles.titleTop}>JOGO DA</Text>
        <Text style={styles.titleMain}>MEMÓRIA</Text>
        <Text style={styles.titleSub}>DIAS DA SEMANA  •  PRATOS DO DIA</Text>

        {/* ─── CTA ─── */}
        <Animated.View style={[styles.ctaWrap, { transform: [{ scale: pulse }] }]}>
          <TouchableOpacity style={styles.ctaBtn} onPress={onStart} activeOpacity={0.8}>
            <Text style={styles.ctaBolt}>⚡</Text>
            <Text style={styles.ctaText}>JOGUE, DESCUBRA E GANHE PRÊMIOS</Text>
            <Text style={styles.ctaBolt}>⚡</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ─── RANKING ─── */}
        <View style={styles.rankingHeaderRow}>
          <View style={styles.rankDivLine} />
          <Text style={styles.rankingBolt}>⚡</Text>
          <Text style={styles.rankingTitle}>TOP 5 RANKING</Text>
          <Text style={styles.rankingBolt}>⚡</Text>
          <View style={styles.rankDivLine} />
        </View>

        <View style={styles.rankTable}>
          {topPlayers.length === 0 ? (
            <Text style={styles.emptyRank}>Seja o primeiro a jogar!</Text>
          ) : (
            topPlayers.map((p, i) => (
              <View key={p.id} style={styles.rankRow}>
                <View style={[styles.rankBadge, i === 0 && styles.rankBadgeFirst]}>
                  <Text style={[styles.rankBadgeText, i === 0 && styles.rankBadgeTextFirst]}>
                    {i + 1}
                  </Text>
                </View>
                <Text style={styles.rankName}>{formatName(p.nome)}</Text>
                <Text style={[styles.rankScore, i === 0 && styles.rankScoreFirst]}>
                  {p.pontuacao}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* ─── RODAPÉ ─── */}
        <View style={styles.footerRow}>
          <Text style={styles.footerBolt}>⚡</Text>
          <Text style={styles.footerTitle}>ACEITE O DESAFIO!</Text>
          <Text style={styles.footerBolt}>⚡</Text>
        </View>
        <Text style={styles.footerSub}>TESTE SUA MEMÓRIA E CONHEÇA NOSSOS PRATOS</Text>

        <Text style={styles.hopIcon}>🌿</Text>
      </ScrollView>

      {/* zona admin oculta — 5 toques canto superior direito */}
      <TouchableOpacity style={styles.adminZone} onPress={handleAdminTap} activeOpacity={1} />
    </View>
  )
}

const BASE = Math.min(width, 500)

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1408' },
  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },

  scroll: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },

  /* logo */
  logoWrapper: {
    borderWidth: 3,
    borderColor: C.agedWhite,
    backgroundColor: C.agedWhite,
    padding: 6,
    marginBottom: 20,
  },
  logoBox: {
    borderWidth: 3,
    borderColor: '#111',
    backgroundColor: C.agedWhite,
    paddingHorizontal: 20,
    paddingVertical: 6,
    alignItems: 'center',
  },
  logoLine: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.1,
    color: '#111',
    letterSpacing: 6,
    lineHeight: BASE * 0.11,
  },

  /* título */
  titleTop: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.11,
    color: C.neonGreen,
    letterSpacing: 6,
    textShadowColor: C.neonGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
    lineHeight: BASE * 0.13,
  },
  titleMain: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.175,
    color: C.neonGreen,
    letterSpacing: 4,
    textShadowColor: C.neonGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
    lineHeight: BASE * 0.2,
    marginBottom: 6,
  },
  titleSub: {
    fontFamily: 'monospace',
    fontSize: BASE * 0.035,
    color: C.agedWhite,
    letterSpacing: 2,
    marginBottom: 20,
    textAlign: 'center',
  },

  /* CTA */
  ctaWrap: { width: '100%', marginBottom: 28 },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.neonGreen,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  ctaBolt: { color: C.neonGreen, fontSize: 18 },
  ctaText: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.033,
    color: C.agedWhite,
    letterSpacing: 1,
    textAlign: 'center',
    flex: 1,
  },

  /* ranking header */
  rankingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
    gap: 8,
  },
  rankDivLine: { flex: 1, height: 1, backgroundColor: C.agedWhite, opacity: 0.3 },
  rankingBolt: { color: C.neonGreen, fontSize: 16 },
  rankingTitle: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.04,
    color: C.agedWhite,
    letterSpacing: 4,
  },

  /* ranking table */
  rankTable: { width: '100%', marginBottom: 20 },
  emptyRank: {
    color: C.textDim,
    fontFamily: 'monospace',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 24,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.neonGreen,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 6,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: C.agedWhite,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    backgroundColor: 'transparent',
  },
  rankBadgeFirst: {
    backgroundColor: C.neonGreen,
    borderColor: C.neonGreen,
  },
  rankBadgeText: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 14,
    color: C.agedWhite,
  },
  rankBadgeTextFirst: { color: C.black },
  rankName: {
    flex: 1,
    fontFamily: 'monospace',
    fontWeight: '700',
    fontSize: BASE * 0.038,
    color: C.agedWhite,
    letterSpacing: 2,
  },
  rankScore: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.042,
    color: C.agedWhite,
  },
  rankScoreFirst: { color: C.neonGreen },

  /* rodapé */
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  footerBolt: { color: C.neonGreen, fontSize: 20 },
  footerTitle: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.055,
    color: C.agedWhite,
    letterSpacing: 3,
  },
  footerSub: {
    fontFamily: 'monospace',
    fontSize: BASE * 0.03,
    color: C.textDim,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 20,
  },
  hopIcon: { fontSize: 28, opacity: 0.7 },

  /* admin */
  adminZone: { position: 'absolute', top: 0, right: 0, width: 80, height: 80 },
})
