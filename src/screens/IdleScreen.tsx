import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { C } from '../theme'
import { wp, hp, fp } from '../scale'
import { getPlayers } from '../db/storage'
import { Player } from '../types'

type Props = { onStart: () => void; onAdmin: () => void }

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
        Animated.timing(pulse, { toValue: 1.03, duration: 900, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1,    duration: 900, useNativeDriver: false }),
      ])
    ).start()
    return () => clearInterval(iv)
  }, [])

  const loadRanking = async () => {
    const p = await getPlayers()
    setTopPlayers(p.sort((a, b) => b.pontuacao - a.pontuacao).slice(0, 5))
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

  return (
    <View style={s.root}>

      {/* ── TOPO: logo + título + CTA ── */}
      <View style={s.top}>
        <View style={s.logoWrapper}>
          <View style={s.logoBox}>
            <Text style={s.logoLine}>VAN</Text>
            <Text style={s.logoLine}>DER</Text>
            <Text style={s.logoLine}>ALE</Text>
          </View>
        </View>
        <Text style={s.titleTop}>JOGO DA</Text>
        <Text style={s.titleMain}>MEMÓRIA</Text>
        <Text style={s.titleSub}>DIAS DA SEMANA • PRATOS DO DIA</Text>
        <Animated.View style={[s.ctaWrap, { transform: [{ scale: pulse }] }]}>
          <TouchableOpacity style={s.ctaBtn} onPress={onStart} activeOpacity={0.8}>
            <Text style={s.ctaBolt}>⚡</Text>
            <Text style={s.ctaText}>JOGUE, DESCUBRA E GANHE PRÊMIOS</Text>
            <Text style={s.ctaBolt}>⚡</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* ── MEIO: ranking ── */}
      <View style={s.mid}>
        <View style={s.rankHeaderRow}>
          <View style={s.rankLine} />
          <Text style={s.rankBolt}>⚡</Text>
          <Text style={s.rankTitle}>TOP 5 RANKING</Text>
          <Text style={s.rankBolt}>⚡</Text>
          <View style={s.rankLine} />
        </View>
        {topPlayers.length === 0
          ? <Text style={s.emptyRank}>Seja o primeiro a jogar!</Text>
          : topPlayers.map((p, i) => (
            <View key={p.id} style={s.rankRow}>
              <View style={[s.rankBadge, i === 0 && s.rankBadgeFirst]}>
                <Text style={[s.rankBadgeText, i === 0 && s.rankBadgeTextFirst]}>{i + 1}</Text>
              </View>
              <Text style={s.rankName}>{fmt(p.nome)}</Text>
              <Text style={[s.rankScore, i === 0 && s.rankScoreFirst]}>{p.pontuacao}</Text>
            </View>
          ))
        }
      </View>

      {/* ── RODAPÉ ── */}
      <View style={s.footer}>
        <View style={s.footerRow}>
          <Text style={s.footerBolt}>⚡</Text>
          <Text style={s.footerTitle}>ACEITE O DESAFIO!</Text>
          <Text style={s.footerBolt}>⚡</Text>
        </View>
        <Text style={s.footerSub}>TESTE SUA MEMÓRIA E CONHEÇA NOSSOS PRATOS</Text>
        <Text style={s.hopIcon}>🌿</Text>
      </View>

      <TouchableOpacity style={s.adminZone} onPress={handleAdminTap} activeOpacity={1} />
    </View>
  )
}

const s = StyleSheet.create({
  /* root: flex proporcional — sem space-between para evitar buracos em resoluções altas */
  root: {
    flex: 1,
    backgroundColor: '#0d1408',
    paddingVertical: hp(1.5),
  },

  /* topo — flex 44 */
  top: { flex: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(6) },
  logoWrapper: { borderWidth: 3, borderColor: C.agedWhite, backgroundColor: C.agedWhite, padding: 4, marginBottom: hp(1) },
  logoBox: { borderWidth: 3, borderColor: '#111', backgroundColor: C.agedWhite, paddingHorizontal: wp(4), paddingVertical: hp(0.3), alignItems: 'center' },
  logoLine: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(6.5), color: '#111', letterSpacing: 4, lineHeight: fp(7.5) },
  titleTop:  { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(7), color: C.neonGreen, letterSpacing: 4, textShadowColor: C.neonGreen, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 },
  titleMain: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(11), color: C.neonGreen, letterSpacing: 3, textShadowColor: C.neonGreen, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 14, marginBottom: hp(0.5) },
  titleSub:  { fontFamily: 'monospace', fontSize: fp(2.2), color: C.agedWhite, letterSpacing: 0.5, marginBottom: hp(1.5), textAlign: 'center' },
  ctaWrap:   { width: '100%' },
  ctaBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.neonGreen, paddingVertical: hp(1.5), paddingHorizontal: wp(2), gap: wp(1) },
  ctaBolt:   { color: C.neonGreen, fontSize: fp(3) },
  ctaText:   { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.2), color: C.agedWhite, letterSpacing: 0.5, flex: 1, textAlign: 'center' },

  /* ranking — flex 42 */
  mid: { flex: 42, paddingHorizontal: wp(6), justifyContent: 'center' },
  rankHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: wp(2), marginBottom: hp(1) },
  rankLine:  { flex: 1, height: 1, backgroundColor: C.agedWhite, opacity: 0.25 },
  rankBolt:  { color: C.neonGreen, fontSize: fp(2.5) },
  rankTitle: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.8), color: C.agedWhite, letterSpacing: 2 },
  emptyRank: { color: C.textDim, fontFamily: 'monospace', fontSize: fp(2.5), textAlign: 'center', paddingVertical: hp(2) },
  rankRow:   { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.neonGreen, paddingVertical: hp(1.1), paddingHorizontal: wp(3), marginBottom: hp(0.8), backgroundColor: 'rgba(0,0,0,0.4)' },
  rankBadge: { width: fp(5), height: fp(5), borderWidth: 1, borderColor: C.agedWhite, alignItems: 'center', justifyContent: 'center', marginRight: wp(3) },
  rankBadgeFirst: { backgroundColor: C.neonGreen, borderColor: C.neonGreen },
  rankBadgeText: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.8), color: C.agedWhite },
  rankBadgeTextFirst: { color: C.black },
  rankName:  { flex: 1, fontFamily: 'monospace', fontWeight: '700', fontSize: fp(3), color: C.agedWhite, letterSpacing: 1 },
  rankScore: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(3.2), color: C.agedWhite },
  rankScoreFirst: { color: C.neonGreen },

  /* rodapé — flex 14 */
  footer: { flex: 14, alignItems: 'center', justifyContent: 'center', borderTopWidth: 1, borderTopColor: 'rgba(57,255,20,0.2)', paddingHorizontal: wp(4) },
  footerRow:  { flexDirection: 'row', alignItems: 'center', gap: wp(1.5) },
  footerBolt: { color: C.neonGreen, fontSize: fp(4) },
  footerTitle:{ fontFamily: 'monospace', fontWeight: '900', fontSize: fp(4), color: C.agedWhite, letterSpacing: 1, flexShrink: 1, textAlign: 'center' },
  footerSub:  { fontFamily: 'monospace', fontSize: fp(2.2), color: C.textDim, letterSpacing: 0.5, marginTop: hp(0.5), textAlign: 'center' },
  hopIcon:    { fontSize: fp(3.5), opacity: 0.6, marginTop: hp(0.5) },

  adminZone: { position: 'absolute', top: 0, right: 0, width: 80, height: 80 },
})
