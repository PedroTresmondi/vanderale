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
}

type SizeProps = { cardWidth: number; cardHeight: number }

export default function MemoryCard({ card, isFlipped, isMatched, onPress, cardWidth, cardHeight }: Props & SizeProps) {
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

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isFlipped || isMatched}
      activeOpacity={0.85}
      style={[styles.container, { width: cardWidth, height: cardHeight }]}
    >
      {/* Card Back */}
      <Animated.View
        style={[
          styles.card,
          styles.cardBack,
          { transform: [{ rotateY: backRotate }], opacity: backOpacity, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
        ]}
      >
        <Text style={styles.backLogo}>V</Text>
        <View style={styles.backDot} />
      </Animated.View>

      {/* Card Front */}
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
            <Text style={styles.cardEmoji}>{card.emoji}</Text>
            <Text style={styles.cardLabel} numberOfLines={2}>{card.label}</Text>
          </>
        )}
        {isMatched && <View style={styles.matchOverlay} />}
      </Animated.View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    margin: 4,
  },
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    overflow: 'hidden',
  },
  cardBack: {
    backgroundColor: '#111',
    borderColor: C.neonGreen,
  },
  cardFront: {
    backgroundColor: C.mediumGray,
    borderColor: '#3a3a3a',
  },
  cardMatched: {
    backgroundColor: '#0d1f0d',
    borderColor: C.neonGreen,
  },
  backLogo: {
    color: C.neonGreen,
    fontSize: 44,
    fontFamily: 'monospace',
    fontWeight: '900',
    textShadowColor: C.neonGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  backDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.neonGreen,
    marginTop: 8,
    opacity: 0.6,
  },
  cardEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  cardLabel: {
    color: C.agedWhite,
    fontFamily: 'monospace',
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  matchOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(57,255,20,0.08)',
  },
})
