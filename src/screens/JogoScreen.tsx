import React, { useState, useEffect, useRef, useCallback } from 'react'
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native'
import { C } from '../theme'
import MemoryCard, { CardData } from '../components/MemoryCard'
import { Player, Configuracao } from '../types'
import { getConfig, savePlayer } from '../db/storage'

const PAIR_DATA = [
  { pairId: 1, label: 'SEGUNDA', emoji: '🌙' },
  { pairId: 2, label: 'TERÇA', emoji: '🔥' },
  { pairId: 3, label: 'QUARTA', emoji: '⚡' },
  { pairId: 4, label: 'QUINTA', emoji: '🌿' },
  { pairId: 5, label: 'SEXTA', emoji: '🎉' },
  { pairId: 6, label: 'VANDERALE', emoji: '⭐' },
]

function buildCards(): CardData[] {
  const doubled = PAIR_DATA.flatMap(p => [
    { id: 0, pairId: p.pairId, label: p.label, emoji: p.emoji },
    { id: 0, pairId: p.pairId, label: p.label, emoji: p.emoji },
  ])
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]]
  }
  return doubled.map((c, i) => ({ ...c, id: i }))
}

type Props = {
  player: Player
  onFinish: (player: Player) => void
}

export default function JogoScreen({ player, onFinish }: Props) {
  const [cards] = useState<CardData[]>(() => buildCards())
  const [flipped, setFlipped] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [config, setConfig] = useState<Configuracao | null>(null)
  const [timeLeft, setTimeLeft] = useState(120)
  const [locked, setLocked] = useState(false)

  const scoreRef = useRef(0)
  const [scoreDisplay, setScoreDisplay] = useState(0)
  const matchedRef = useRef<number[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const configRef = useRef<Configuracao | null>(null)
  const timeLeftRef = useRef(120)
  const finishedRef = useRef(false)
  const scoreAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    getConfig().then(cfg => {
      setConfig(cfg)
      configRef.current = cfg
      setTimeLeft(cfg.tempoMaximo)
      timeLeftRef.current = cfg.tempoMaximo
    })
  }, [])

  const finish = useCallback((finalScore: number, pairs: number, elapsed: number) => {
    if (finishedRef.current) return
    finishedRef.current = true
    clearInterval(timerRef.current!)
    const updated: Player = { ...player, pontuacao: finalScore, pares: pairs, tempo: elapsed, data: new Date().toISOString() }
    savePlayer(updated).then(() => onFinish(updated))
  }, [player, onFinish])

  useEffect(() => {
    if (!config) return
    const startAt = Date.now()
    timerRef.current = setInterval(() => {
      timeLeftRef.current -= 1
      setTimeLeft(timeLeftRef.current)
      if (timeLeftRef.current <= 0) {
        finish(scoreRef.current, matchedRef.current.length / 2, Math.floor((Date.now() - startAt) / 1000))
      }
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [config])

  const animateScore = () => {
    Animated.sequence([
      Animated.timing(scoreAnim, { toValue: 1.5, duration: 120, useNativeDriver: false }),
      Animated.timing(scoreAnim, { toValue: 1, duration: 180, useNativeDriver: false }),
    ]).start()
  }

  const handleCardPress = (cardId: number) => {
    if (locked || finishedRef.current) return
    if (flipped.includes(cardId) || matchedRef.current.includes(cardId)) return
    if (flipped.length >= 2) return

    const newFlipped = [...flipped, cardId]
    setFlipped(newFlipped)

    if (newFlipped.length === 2) {
      setLocked(true)
      const cardA = cards[newFlipped[0]]
      const cardB = cards[newFlipped[1]]

      if (cardA.pairId === cardB.pairId) {
        const newMatched = [...matchedRef.current, newFlipped[0], newFlipped[1]]
        matchedRef.current = newMatched
        setMatched(newMatched)
        setFlipped([])
        setLocked(false)

        const pts = configRef.current?.pontosPorPar ?? 100
        scoreRef.current += pts
        setScoreDisplay(scoreRef.current)
        animateScore()

        if (newMatched.length === cards.length) {
          const cfg = configRef.current
          const timeBonus = cfg ? Math.round((timeLeftRef.current / cfg.tempoMaximo) * cfg.bonusTempo) : 0
          scoreRef.current += timeBonus
          setScoreDisplay(scoreRef.current)
          setTimeout(() => finish(scoreRef.current, newMatched.length / 2, cfg ? cfg.tempoMaximo - timeLeftRef.current : 0), 600)
        }
      } else {
        setTimeout(() => { setFlipped([]); setLocked(false) }, 900)
      }
    }
  }

  // ── Layout: 4 colunas × 3 linhas ──────────────────────────────────────────
  const COLS = 4
  const ROWS = 3
  const CARD_MARGIN = 4
  const { width: sw, height: sh } = Dimensions.get('window')
  const HEADER_H = 64
  const TITLE_H = 72
  const FOOTER_H = 64
  const GRID_PAD = 8
  const availW = sw - GRID_PAD * 2 - CARD_MARGIN * 2 * COLS
  const availH = sh - HEADER_H - TITLE_H - FOOTER_H - GRID_PAD * 2 - CARD_MARGIN * 2 * ROWS
  const byWidth = availW / COLS
  const byHeight = availH / ROWS
  const cardW = Math.min(byWidth, byHeight * 0.72)
  const cardH = cardW / 0.72

  const rows: (typeof cards)[] = []
  for (let i = 0; i < cards.length; i += COLS) rows.push(cards.slice(i, i + COLS))

  const timerColor = timeLeft < 20 ? C.danger : timeLeft < 45 ? C.warning : C.neonGreen
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss = String(timeLeft % 60).padStart(2, '0')

  return (
    <View style={styles.container}>

      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        {/* Logo */}
        <View style={styles.headerLogo}>
          <View style={styles.miniLogoBox}>
            <Text style={styles.miniLogoLine}>VAN</Text>
            <Text style={styles.miniLogoLine}>DER</Text>
            <Text style={styles.miniLogoLine}>ALE</Text>
          </View>
        </View>

        <View style={styles.headerDivV} />

        {/* Pontos */}
        <View style={styles.headerStat}>
          <Text style={styles.statLabel}>PONTOS</Text>
          <Animated.Text style={[styles.statValue, { transform: [{ scale: scoreAnim }] }]}>
            {scoreDisplay}
          </Animated.Text>
        </View>

        {/* Raio divisor */}
        <Text style={styles.headerBolt}>⚡</Text>

        {/* Pares */}
        <View style={styles.headerStat}>
          <Text style={styles.statLabel}>PARES ACERTOS</Text>
          <Text style={styles.statValue}>{matched.length}/{cards.length}</Text>
        </View>

        {/* Tempo */}
        <View style={styles.headerStat}>
          <Text style={styles.statLabel}>TEMPO</Text>
          <Text style={[styles.statValue, { color: timerColor }]}>{mm}:{ss}</Text>
        </View>
      </View>

      {/* ── TÍTULO ─────────────────────────────────────────────────────── */}
      <View style={styles.titleSection}>
        <View style={styles.titleRow}>
          <Text style={styles.titleBolt}>⚡</Text>
          <Text style={styles.titleText}>ENCONTRE OS PARES!</Text>
          <Text style={styles.titleBolt}>⚡</Text>
        </View>
        <Text style={styles.titleSub}>DIAS DA SEMANA  •  PRATOS DO DIA  •  E UMA CARTA ESPECIAL</Text>
      </View>

      {/* ── GRID ───────────────────────────────────────────────────────── */}
      <View style={styles.grid}>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.gridRow}>
            {row.map(card => (
              <MemoryCard
                key={card.id}
                card={card}
                cardWidth={cardW}
                cardHeight={cardH}
                isFlipped={flipped.includes(card.id)}
                isMatched={matched.includes(card.id)}
                onPress={() => handleCardPress(card.id)}
              />
            ))}
          </View>
        ))}
      </View>

      {/* ── RODAPÉ / DICA ──────────────────────────────────────────────── */}
      <View style={styles.footer}>
        <View style={styles.footerRow}>
          <Text style={styles.dicaLabel}>DICA</Text>
          <Text style={styles.footerBolt}>⚡</Text>
        </View>
        <Text style={styles.footerText}>
          ACERTE OS PARES PARA REVELAR INFORMAÇÕES{'\n'}SOBRE NOSSOS PRATOS E O VANDERALE!
        </Text>
        <Text style={styles.hopIcon}>🌿</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1408' },

  /* header */
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    borderBottomWidth: 2,
    borderBottomColor: C.neonGreen,
    paddingHorizontal: 8,
  },
  headerLogo: { paddingHorizontal: 4 },
  miniLogoBox: {
    borderWidth: 2,
    borderColor: '#111',
    backgroundColor: C.agedWhite,
    paddingHorizontal: 6,
    paddingVertical: 1,
    alignItems: 'center',
  },
  miniLogoLine: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 9,
    color: '#111',
    letterSpacing: 1,
    lineHeight: 11,
  },
  headerDivV: { width: 2, height: 36, backgroundColor: C.neonGreen, marginHorizontal: 8, opacity: 0.5 },
  headerStat: { flex: 1, alignItems: 'center' },
  statLabel: { color: C.textDim, fontFamily: 'monospace', fontSize: 8, letterSpacing: 1 },
  statValue: { color: C.agedWhite, fontFamily: 'monospace', fontWeight: '900', fontSize: 18, marginTop: 1 },
  headerBolt: { color: C.neonGreen, fontSize: 18, paddingHorizontal: 4 },

  /* título */
  titleSection: {
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(57,255,20,0.2)',
    paddingHorizontal: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titleBolt: { color: C.neonGreen, fontSize: 16 },
  titleText: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 20,
    color: C.neonGreen,
    letterSpacing: 2,
    textShadowColor: C.neonGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  titleSub: {
    fontFamily: 'monospace',
    fontSize: 9,
    color: C.textDim,
    letterSpacing: 1,
    marginTop: 4,
    textAlign: 'center',
  },

  /* grid */
  grid: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },

  /* rodapé */
  footer: {
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(57,255,20,0.2)',
    paddingHorizontal: 16,
  },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dicaLabel: {
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 11,
    color: C.neonGreen,
    letterSpacing: 3,
  },
  footerBolt: { color: C.neonGreen, fontSize: 12 },
  footerText: {
    fontFamily: 'monospace',
    fontSize: 9,
    color: C.textDim,
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: 2,
  },
  hopIcon: { fontSize: 14, opacity: 0.6, marginTop: 2 },
})
