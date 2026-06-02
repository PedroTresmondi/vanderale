import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { C } from '../theme'
import { Player, Premio } from '../types'
import { getPremios, decrementEstoque } from '../db/storage'

type Props = {
  player: Player
  onPlayAgain: () => void
  onHome: () => void
}

export default function PremiacaoScreen({ player, onPlayAgain, onHome }: Props) {
  const [premio, setPremio] = useState<Premio | null>(null)
  const [semEstoque, setSemEstoque] = useState(false)
  const [loading, setLoading] = useState(true)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.8)).current
  const scoreAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    loadPremio()
    Animated.timing(scoreAnim, { toValue: player.pontuacao, duration: 1200, useNativeDriver: false }).start()
  }, [])

  const loadPremio = async () => {
    const premios = await getPremios()
    const match = premios
      .sort((a, b) => b.faixaMin - a.faixaMin)
      .find(p => player.pontuacao >= p.faixaMin && player.pontuacao <= p.faixaMax)

    if (match) {
      if (match.estoque > 0) {
        await decrementEstoque(match.id)
        setPremio(match)
      } else {
        setSemEstoque(true)
      }
    }

    setLoading(false)
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: false }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 40, useNativeDriver: false }),
    ]).start()
  }

  const stars = player.pares === 6 ? '★★★' : player.pares >= 4 ? '★★☆' : player.pares >= 2 ? '★☆☆' : '☆☆☆'

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <Text style={styles.playerName}>{player.nome}</Text>
        <Text style={styles.stars}>{stars}</Text>

        <Animated.Text style={styles.score}>
          {scoreAnim.interpolate({ inputRange: [0, player.pontuacao], outputRange: ['0', String(player.pontuacao)] }) as any}
        </Animated.Text>
        <Text style={styles.scoreLabel}>PONTOS</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{player.pares}/6</Text>
            <Text style={styles.statLbl}>PARES</Text>
          </View>
          <View style={styles.statSep} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{player.tempo}s</Text>
            <Text style={styles.statLbl}>TEMPO</Text>
          </View>
        </View>
      </View>

      <Animated.View style={[styles.premioCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        {loading ? (
          <Text style={styles.loadingText}>Calculando prêmio...</Text>
        ) : premio ? (
          <>
            <Text style={styles.premioEmoji}>🎉</Text>
            <Text style={styles.premioTitle}>VOCÊ GANHOU!</Text>
            <Text style={styles.premioNome}>{premio.nome}</Text>
            <Text style={styles.premioDesc}>{premio.descricao}</Text>
            <View style={styles.premioDivider} />
            <Text style={styles.premioInstr}>Apresente esta tela ao atendente</Text>
          </>
        ) : (
          <>
            <Text style={styles.semPremioEmoji}>{semEstoque ? '😅' : '💪'}</Text>
            <Text style={styles.semPremioTitle}>{semEstoque ? 'Estoque esgotado!' : 'Boa tentativa!'}</Text>
            <Text style={styles.semPremioDesc}>
              {semEstoque
                ? 'Todos os prêmios desta faixa foram distribuídos'
                : 'Continue jogando — cada partida pode ser a vencedora!'}
            </Text>
          </>
        )}
      </Animated.View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.btnSecondary} onPress={onPlayAgain}>
          <Text style={styles.btnSecondaryText}>JOGAR DE NOVO</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnPrimary} onPress={onHome}>
          <Text style={styles.btnPrimaryText}>INÍCIO</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.black, justifyContent: 'space-between' },
  topSection: { alignItems: 'center', paddingTop: 40, paddingHorizontal: 32 },
  playerName: {
    color: C.agedWhite,
    fontFamily: 'monospace',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 8,
  },
  stars: { fontSize: 28, letterSpacing: 8, marginBottom: 16 },
  score: {
    color: C.neonGreen,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 72,
    textShadowColor: C.neonGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
    lineHeight: 80,
  },
  scoreLabel: { color: C.textDim, fontFamily: 'monospace', fontSize: 12, letterSpacing: 4 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  statItem: { alignItems: 'center', paddingHorizontal: 24 },
  statVal: { color: C.agedWhite, fontFamily: 'monospace', fontSize: 20, fontWeight: '900' },
  statLbl: { color: C.textDim, fontFamily: 'monospace', fontSize: 10, letterSpacing: 2, marginTop: 2 },
  statSep: { width: 1, height: 32, backgroundColor: C.mediumGray },
  premioCard: {
    marginHorizontal: 24,
    borderWidth: 1,
    borderColor: C.neonGreen,
    padding: 28,
    alignItems: 'center',
  },
  loadingText: { color: C.textDim, fontFamily: 'monospace', fontSize: 13 },
  premioEmoji: { fontSize: 40, marginBottom: 8 },
  premioTitle: {
    color: C.neonGreen,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 22,
    letterSpacing: 4,
  },
  premioNome: {
    color: C.agedWhite,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 18,
    marginTop: 12,
    textAlign: 'center',
  },
  premioDesc: {
    color: C.textDim,
    fontFamily: 'monospace',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: 1,
  },
  premioDivider: { width: 60, height: 1, backgroundColor: C.neonGreen, marginVertical: 16, opacity: 0.4 },
  premioInstr: { color: C.agedWhite, fontFamily: 'monospace', fontSize: 11, letterSpacing: 2, textAlign: 'center' },
  semPremioEmoji: { fontSize: 40, marginBottom: 8 },
  semPremioTitle: { color: C.agedWhite, fontFamily: 'monospace', fontWeight: '900', fontSize: 18, letterSpacing: 2 },
  semPremioDesc: {
    color: C.textDim,
    fontFamily: 'monospace',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: 1,
  },
  actions: { flexDirection: 'row', padding: 24, gap: 12 },
  btnSecondary: {
    flex: 1,
    borderWidth: 2,
    borderColor: C.neonGreen,
    padding: 18,
    alignItems: 'center',
  },
  btnSecondaryText: {
    color: C.neonGreen,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 2,
  },
  btnPrimary: {
    flex: 1,
    backgroundColor: C.neonGreen,
    padding: 18,
    alignItems: 'center',
  },
  btnPrimaryText: {
    color: C.black,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 2,
  },
})
