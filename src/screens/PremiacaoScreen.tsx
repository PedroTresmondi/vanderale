import React, { useEffect, useRef, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, ScrollView, Linking, Dimensions, Platform,
} from 'react-native'
import { C } from '../theme'
import { Player, Premio } from '../types'
import { getPremios, decrementEstoque, getPlayers } from '../db/storage'

const { width } = Dimensions.get('window')
const BASE = Math.min(width, 500)

type Props = {
  player: Player
  onPlayAgain: () => void
  onHome: () => void
}

export default function PremiacaoScreen({ player, onPlayAgain, onHome }: Props) {
  const [premio, setPremio] = useState<Premio | null>(null)
  const [ranking, setRanking] = useState<number>(0)
  const [loading, setLoading] = useState(true)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.92)).current

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    // Ranking do jogador
    const all = await getPlayers()
    const sorted = all.sort((a, b) => b.pontuacao - a.pontuacao)
    const pos = sorted.findIndex(p => p.id === player.id)
    setRanking(pos >= 0 ? pos + 1 : all.length)

    // Prêmio
    const premios = await getPremios()
    const match = premios
      .sort((a, b) => b.faixaMin - a.faixaMin)
      .find(p => player.pontuacao >= p.faixaMin && player.pontuacao <= p.faixaMax)
    if (match && match.estoque > 0) {
      await decrementEstoque(match.id)
      setPremio(match)
    }

    setLoading(false)
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: false }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 7, useNativeDriver: false }),
    ]).start()
  }

  const shareMsg = `🎉 Joguei o JOGO DA MEMÓRIA do Vanderale e fiz ${player.pontuacao} pontos! Estou em ${ranking}º lugar! Venha jogar e ganhar prêmios! 🏆`

  const shareWhatsApp = () => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(shareMsg)}`)
  const shareInstagram = () => Linking.openURL('https://www.instagram.com/')
  const shareFacebook = () => Linking.openURL(`https://www.facebook.com/sharer/sharer.php?u=https://vanderale.com.br&quote=${encodeURIComponent(shareMsg)}`)

  const ordinal = (n: number) => `${n}º`

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* ── TICKET / VOUCHER ─────────────────────────────────────────── */}
        <Animated.View style={[styles.ticket, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>

          {/* LOGO */}
          <View style={styles.logoWrapper}>
            <View style={styles.logoBox}>
              <Text style={styles.logoLine}>VAN</Text>
              <Text style={styles.logoLine}>DER</Text>
              <Text style={styles.logoLine}>ALE</Text>
            </View>
          </View>

          {/* PARABÉNS */}
          <View style={styles.parabensRow}>
            <Text style={styles.bolt}>⚡</Text>
            <Text style={styles.parabensText}>PARABÉNS!</Text>
            <Text style={styles.bolt}>⚡</Text>
          </View>
          <Text style={styles.incrivel}>VOCÊ É INCRÍVEL!</Text>

          {/* SEU PRÊMIO */}
          <View style={styles.premioLabel}>
            <View style={styles.premioLabelLine} />
            <View style={styles.premioLabelBox}>
              <Text style={styles.premioLabelText}>SEU PRÊMIO</Text>
            </View>
            <View style={styles.premioLabelLine} />
          </View>

          {/* GIFT BOX */}
          <View style={styles.giftBox}>
            {loading ? (
              <Text style={styles.loadingText}>Calculando...</Text>
            ) : premio ? (
              <>
                <Text style={styles.giftEmoji}>🎁</Text>
                <Text style={styles.giftName}>{premio.nome}</Text>
                <Text style={styles.giftDesc}>{premio.descricao}</Text>
                <View style={styles.giftDivider} />
                <Text style={styles.giftInstr}>Apresente esta tela ao atendente</Text>
              </>
            ) : (
              <>
                <Text style={styles.giftEmoji}>💪</Text>
                <Text style={styles.giftName}>Boa tentativa!</Text>
                <Text style={styles.giftDesc}>Continue jogando para ganhar prêmios incríveis!</Text>
              </>
            )}
          </View>

          {/* STATS */}
          <View style={styles.statsRow}>
            <View style={styles.statCell}>
              <Text style={styles.statCellLabel}>SUA PONTUAÇÃO</Text>
              <Text style={styles.statCellValue}>{player.pontuacao}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <Text style={styles.statCellLabel}>SEU RANKING</Text>
              <Text style={styles.statCellValue}>{ordinal(ranking)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <Text style={styles.statCellLabel}>NO RANKING{'\n'}GERAL</Text>
              <Text style={styles.statCellValue}>{ordinal(ranking)}</Text>
            </View>
          </View>

          {/* COMPARTILHE */}
          <View style={styles.shareSection}>
            <View style={styles.shareHeaderRow}>
              <View style={styles.shareLine} />
              <Text style={styles.shareTitle}>COMPARTILHE SUA CONQUISTA!</Text>
              <View style={styles.shareLine} />
            </View>

            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialBtn} onPress={shareWhatsApp}>
                <Text style={styles.socialIcon}>💬</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialBtn} onPress={shareInstagram}>
                <Text style={styles.socialIcon}>📸</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialBtn} onPress={shareFacebook}>
                <Text style={styles.socialIcon}>👍</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* HOP ICON */}
          <Text style={styles.hopIcon}>🌿</Text>
        </Animated.View>

        {/* ── AÇÕES ────────────────────────────────────────────────────── */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.btnSecondary} onPress={onPlayAgain}>
            <Text style={styles.btnSecondaryText}>JOGAR DE NOVO</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnPrimary} onPress={onHome}>
            <Text style={styles.btnPrimaryText}>INÍCIO</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0d1408' },
  scroll: { paddingVertical: 20, paddingHorizontal: 16, alignItems: 'center' },

  /* ticket */
  ticket: {
    width: '100%',
    backgroundColor: '#e8e0d0',
    borderWidth: 3,
    borderColor: '#111',
    alignItems: 'center',
    paddingBottom: 20,
    overflow: 'hidden',
  },

  /* logo */
  logoWrapper: {
    marginTop: 20,
    borderWidth: 3,
    borderColor: '#111',
    backgroundColor: '#e8e0d0',
    padding: 4,
    marginBottom: 16,
  },
  logoBox: {
    borderWidth: 3,
    borderColor: '#111',
    paddingHorizontal: 18,
    paddingVertical: 4,
    alignItems: 'center',
  },
  logoLine: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.075,
    color: '#111',
    letterSpacing: 4,
    lineHeight: BASE * 0.085,
  },

  /* parabéns */
  parabensRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  bolt: { color: C.neonGreen, fontSize: 22 },
  parabensText: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.11,
    color: C.neonGreen,
    letterSpacing: 2,
    textShadowColor: 'rgba(57,255,20,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  incrivel: {
    fontFamily: 'monospace',
    fontWeight: '700',
    fontSize: BASE * 0.04,
    color: '#333',
    letterSpacing: 3,
    marginBottom: 20,
  },

  /* label SEU PRÊMIO */
  premioLabel: { flexDirection: 'row', alignItems: 'center', width: '88%', marginBottom: 12 },
  premioLabelLine: { flex: 1, height: 1, backgroundColor: '#444' },
  premioLabelBox: {
    borderWidth: 1,
    borderColor: C.neonGreen,
    backgroundColor: C.neonGreen,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginHorizontal: 8,
  },
  premioLabelText: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.035,
    color: '#111',
    letterSpacing: 3,
  },

  /* gift box */
  giftBox: {
    width: '88%',
    borderWidth: 2,
    borderColor: '#444',
    backgroundColor: '#f0ebe0',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  giftEmoji: { fontSize: BASE * 0.18, marginBottom: 8 },
  giftName: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.048,
    color: '#111',
    textAlign: 'center',
    letterSpacing: 2,
  },
  giftDesc: {
    fontFamily: 'monospace',
    fontSize: BASE * 0.03,
    color: '#555',
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 1,
  },
  giftDivider: { width: 40, height: 1, backgroundColor: '#444', marginVertical: 10, opacity: 0.4 },
  giftInstr: {
    fontFamily: 'monospace',
    fontSize: BASE * 0.028,
    color: '#555',
    textAlign: 'center',
    letterSpacing: 1,
    fontStyle: 'italic',
  },
  loadingText: { color: '#888', fontFamily: 'monospace', fontSize: 13 },

  /* stats */
  statsRow: {
    flexDirection: 'row',
    width: '88%',
    borderWidth: 2,
    borderColor: '#444',
    marginBottom: 20,
  },
  statCell: { flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4 },
  statCellLabel: {
    fontFamily: 'monospace',
    fontSize: BASE * 0.022,
    color: '#555',
    letterSpacing: 0.5,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  statCellValue: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: BASE * 0.065,
    color: '#111',
    marginTop: 4,
  },
  statDivider: { width: 1, backgroundColor: '#444', marginVertical: 6 },

  /* compartilhe */
  shareSection: { width: '88%', alignItems: 'center' },
  shareHeaderRow: { flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: 14 },
  shareLine: { flex: 1, height: 1, backgroundColor: '#888' },
  shareTitle: {
    fontFamily: 'monospace',
    fontWeight: '700',
    fontSize: BASE * 0.025,
    color: '#444',
    letterSpacing: 1,
    marginHorizontal: 8,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  socialRow: { flexDirection: 'row', gap: 20 },
  socialBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: '#444',
    backgroundColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIcon: { fontSize: 26 },

  /* hop */
  hopIcon: { fontSize: 20, opacity: 0.5, marginTop: 16 },

  /* ações */
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 12,
    width: '100%',
  },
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
    fontSize: 12,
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
    fontSize: 12,
    letterSpacing: 2,
  },
})
