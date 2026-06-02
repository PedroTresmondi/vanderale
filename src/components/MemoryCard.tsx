import React, { useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, Animated, StyleSheet, Image } from 'react-native'
import { C } from '../theme'

export type CardData = {
  id: number
  pairId: number
  label: string
  emoji: string
  imageUri?: string
}

type Props = {
  card: CardData
  isFlipped: boolean
  isMatched: boolean
  onPress: () => void
  cardWidth: number
  cardHeight: number
}

export default function MemoryCard({ card, isFlipped, isMatched, onPress, cardWidth, cardHeight }: Props) {
  const anim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.spring(anim, {
      toValue: isFlipped || isMatched ? 1 : 0,
      friction: 8,
      tension: 50,
      useNativeDriver: false,
    }).start()
  }, [isFlipped, isMatched])

  const frontRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] })
  const backRotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] })
  const frontOpacity = anim.interpolate({ inputRange: [0, 0.45, 0.55, 1], outputRange: [0, 0, 1, 1] })
  const backOpacity = anim.interpolate({ inputRange: [0, 0.45, 0.55, 1], outputRange: [1, 1, 0, 0] })

  const logoSize = Math.max(cardWidth * 0.22, 7)

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isFlipped || isMatched}
      activeOpacity={0.85}
      style={[styles.container, { width: cardWidth, height: cardHeight, margin: 4 }]}
    >
      {/* ── VERSO: logo VANDERALE ────────────────────────────────── */}
      <Animated.View
        style={[
          styles.card,
          styles.cardBack,
          {
            transform: [{ rotateY: backRotate }],
            opacity: backOpacity,
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          },
        ]}
      >
        {/* borda interna */}
        <View style={styles.backInner}>
          <View style={styles.backLogoBox}>
            <Text style={[styles.backLogoLine, { fontSize: logoSize, lineHeight: logoSize * 1.15 }]}>VAN</Text>
            <Text style={[styles.backLogoLine, { fontSize: logoSize, lineHeight: logoSize * 1.15 }]}>DER</Text>
            <Text style={[styles.backLogoLine, { fontSize: logoSize, lineHeight: logoSize * 1.15 }]}>ALE</Text>
          </View>
        </View>
      </Animated.View>

      {/* ── FRENTE: conteúdo do par ──────────────────────────────── */}
      <Animated.View
        style={[
          styles.card,
          isMatched ? styles.cardMatched : styles.cardFront,
          { transform: [{ rotateY: frontRotate }], opacity: frontOpacity },
        ]}
      >
        {card.imageUri ? (
          <Image source={{ uri: card.imageUri }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <>
            <Text style={[styles.cardEmoji, { fontSize: cardWidth * 0.28 }]}>{card.emoji}</Text>
            <Text style={[styles.cardLabel, { fontSize: Math.max(cardWidth * 0.09, 7) }]} numberOfLines={2}>
              {card.label}
            </Text>
          </>
        )}
        {isMatched && <View style={styles.matchOverlay} />}
      </Animated.View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {},
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    overflow: 'hidden',
  },

  /* verso */
  cardBack: {
    backgroundColor: C.agedWhite,
    borderColor: C.neonGreen,
  },
  backInner: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
    borderWidth: 1,
    borderColor: 'rgba(57,255,20,0.3)',
  },
  backLogoBox: {
    borderWidth: 2,
    borderColor: '#111',
    backgroundColor: C.agedWhite,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignItems: 'center',
  },
  backLogoLine: {
    fontFamily: 'monospace',
    fontWeight: '900',
    color: '#111',
    letterSpacing: 2,
  },

  /* frente */
  cardFront: {
    backgroundColor: C.agedWhite,
    borderColor: C.neonGreen,
  },
  cardMatched: {
    backgroundColor: '#d4f5c0',
    borderColor: C.neonGreen,
    borderWidth: 3,
  },
  cardEmoji: {
    marginBottom: 4,
  },
  cardLabel: {
    color: '#111',
    fontFamily: 'monospace',
    textAlign: 'center',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 2,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  matchOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(57,255,20,0.12)',
  },
})
