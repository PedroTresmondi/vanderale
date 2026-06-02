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
  const startedRef = useRef(false)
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
    const updated: Player = {
      ...player,
      pontuacao: finalScore,
      pares: pairs,
      tempo: elapsed,
      data: new Date().toISOString(),
    }
    savePlayer(updated).then(() => onFinish(updated))
  }, [player, onFinish])

  useEffect(() => {
    if (!config) return
    const startAt = Date.now()
    timerRef.current = setInterval(() => {
      timeLeftRef.current -= 1
      setTimeLeft(timeLeftRef.current)
      if (timeLeftRef.current <= 0) {
        const elapsed = Math.floor((Date.now() - startAt) / 1000)
        finish(scoreRef.current, matchedRef.current.length / 2, elapsed)
      }
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [config])

  const animateScore = () => {
    Animated.sequence([
      Animated.timing(scoreAnim, { toValue: 1.6, duration: 120, useNativeDriver: false }),
      Animated.timing(scoreAnim, { toValue: 1, duration: 200, useNativeDriver: false }),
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
          setTimeout(() => {
            finish(scoreRef.current, newMatched.length / 2, cfg ? cfg.tempoMaximo - timeLeftRef.current : 0)
          }, 600)
        }
      } else {
        setTimeout(() => {
          setFlipped([])
          setLocked(false)
        }, 900)
      }
    }
  }

  const cfg = config
  const timerPct = cfg ? timeLeft / cfg.tempoMaximo : 1
  const timerColor = timeLeft < 20 ? C.danger : timeLeft < 45 ? C.warning : C.neonGreen
  const pairsFound = matched.length / 2

  // Calcular tamanho das cartas em função da tela real
  const COLS = 3
  const ROWS = 4
  const MARGIN = 5
  const { width: sw, height: sh } = Dimensions.get('window')
  const HEADER_H = 60
  const TIMER_H = 36
  const GRID_PAD = 12
  const availW = sw - GRID_PAD * 2 - MARGIN * 2 * COLS
  const availH = sh - HEADER_H - TIMER_H - GRID_PAD * 2 - MARGIN * 2 * ROWS
  const cardW = availW / COLS
  const cardH = availH / ROWS
  // Usar a menor dimensão para manter proporção e garantir que caiba
  const finalW = Math.min(cardW, cardH * 0.72)
  const finalH = finalW / 0.72

  // Agrupar cartas em linhas de 3
  const rows: (typeof cards)[] = []
  for (let i = 0; i < cards.length; i += COLS) rows.push(cards.slice(i, i + COLS))

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>JOGADOR</Text>
          <Text style={styles.statValue} numberOfLines={1}>{player.nome}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>PARES</Text>
          <Text style={styles.statValue}>{pairsFound}/6</Text>
        </View>
        <Animated.View style={[styles.statBox, { transform: [{ scale: scoreAnim }] }]}>
          <Text style={styles.statLabel}>PONTOS</Text>
          <Text style={[styles.statValue, { color: C.neonGreen }]}>{scoreDisplay}</Text>
        </Animated.View>
      </View>

      <View style={styles.timerRow}>
        <View style={styles.timerBarBg}>
          <Animated.View style={[styles.timerBarFill, { width: `${timerPct * 100}%` as any, backgroundColor: timerColor }]} />
        </View>
        <Text style={[styles.timerText, { color: timerColor }]}>
          {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
        </Text>
      </View>

      <View style={styles.grid}>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.gridRow}>
            {row.map(card => (
              <MemoryCard
                key={card.id}
                card={card}
                cardWidth={finalW}
                cardHeight={finalH}
                isFlipped={flipped.includes(card.id)}
                isMatched={matched.includes(card.id)}
                onPress={() => handleCardPress(card.id)}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.black },
  header: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.darkGray,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statLabel: { color: C.textDim, fontFamily: 'monospace', fontSize: 9, letterSpacing: 2 },
  statValue: { color: C.agedWhite, fontFamily: 'monospace', fontWeight: '900', fontSize: 15, marginTop: 2 },
  timerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  timerBarBg: { flex: 1, height: 4, backgroundColor: C.darkGray, borderRadius: 2, overflow: 'hidden' },
  timerBarFill: { height: '100%', borderRadius: 2 },
  timerText: { fontFamily: 'monospace', fontSize: 13, letterSpacing: 2, minWidth: 48, textAlign: 'right' },
  grid: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
})
