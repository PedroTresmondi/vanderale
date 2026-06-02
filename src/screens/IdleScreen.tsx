import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { C } from '../theme'

type Props = {
  onStart: () => void
  onAdmin: () => void
}

export default function IdleScreen({ onStart, onAdmin }: Props) {
  const pulse = useRef(new Animated.Value(1)).current
  const glow = useRef(new Animated.Value(0.5)).current
  const [adminTaps, setAdminTaps] = useState(0)
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 900, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: false }),
      ])
    ).start()
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: false }),
        Animated.timing(glow, { toValue: 0.4, duration: 1400, useNativeDriver: false }),
      ])
    ).start()
  }, [])

  const handleAdminTap = () => {
    const next = adminTaps + 1
    setAdminTaps(next)
    if (tapTimer.current) clearTimeout(tapTimer.current)
    if (next >= 5) {
      setAdminTaps(0)
      onAdmin()
    } else {
      tapTimer.current = setTimeout(() => setAdminTaps(0), 3000)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Animated.Text style={[styles.logoV, { opacity: glow }]}>V</Animated.Text>
        <Text style={styles.title}>VANDERALE</Text>
        <Text style={styles.subtitle}>LEMBRA?</Text>
        <Text style={styles.tagline}>_ jogo da memória _</Text>

        <View style={styles.divider} />

        <Animated.View style={{ transform: [{ scale: pulse }] }}>
          <TouchableOpacity style={styles.startBtn} onPress={onStart} activeOpacity={0.8}>
            <Text style={styles.startBtnText}>TOQUE PARA JOGAR</Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.hint}>Encontre os pares e ganhe prêmios!</Text>
      </View>

      {/* Hidden admin zone: 5 taps no canto superior direito */}
      <TouchableOpacity style={styles.adminZone} onPress={handleAdminTap} activeOpacity={1} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoV: {
    fontSize: 110,
    fontFamily: 'monospace',
    fontWeight: '900',
    color: C.neonGreen,
    textShadowColor: C.neonGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
    lineHeight: 110,
  },
  title: {
    fontSize: 42,
    fontFamily: 'monospace',
    fontWeight: '900',
    color: C.neonGreen,
    letterSpacing: 10,
    textTransform: 'uppercase',
    textShadowColor: C.neonGreen,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  subtitle: {
    fontSize: 28,
    fontFamily: 'monospace',
    fontWeight: '900',
    color: C.agedWhite,
    letterSpacing: 8,
    marginTop: 4,
  },
  tagline: {
    fontSize: 13,
    fontFamily: 'monospace',
    color: C.textDim,
    letterSpacing: 4,
    marginTop: 20,
  },
  divider: {
    width: 180,
    height: 1,
    backgroundColor: C.neonGreen,
    marginVertical: 44,
    opacity: 0.4,
  },
  startBtn: {
    borderWidth: 2,
    borderColor: C.neonGreen,
    paddingVertical: 22,
    paddingHorizontal: 48,
  },
  startBtnText: {
    color: C.neonGreen,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 18,
    letterSpacing: 4,
  },
  hint: {
    color: C.textDim,
    fontFamily: 'monospace',
    fontSize: 12,
    marginTop: 28,
    letterSpacing: 2,
  },
  adminZone: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 80,
    height: 80,
  },
})
