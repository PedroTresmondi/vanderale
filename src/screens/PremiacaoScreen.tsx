import React, { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated, Linking } from 'react-native'
import { C } from '../theme'
import { wp, hp, fp } from '../scale'
import { Cadastro, Partida, Premio } from '../types'
import { getPremios, decrementEstoque, saveResgate, getRanking, getResgates } from '../db/storage'

type Props = { cadastro: Cadastro; partida: Partida; onPlayAgain: () => void; onHome: () => void }

export default function PremiacaoScreen({ cadastro, partida, onPlayAgain, onHome }: Props) {
  const [premio, setPremio] = useState<Premio | null>(null)
  const [semEstoque, setSemEstoque] = useState(false)
  const [jaParticipou, setJaParticipou] = useState(false)   // jogador já resgatou prêmio antes
  const [ranking, setRanking] = useState(0)
  const [loading, setLoading] = useState(true)

  const fadeAnim  = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.92)).current

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    // ranking: melhor posição do jogador entre todas as pontuações
    const top = await getRanking(9999)
    const pos = top.findIndex(p => p.cadastroId === cadastro.id)
    setRanking(pos >= 0 ? pos + 1 : top.length + 1)

    // verifica se já resgatou prêmio em partida anterior
    const resgates = await getResgates()
    const jaResgatou = resgates.some(r => r.cadastroId === cadastro.id)

    if (jaResgatou) {
      // jogador retornou — pode melhorar ranking mas não ganha novo prêmio
      setJaParticipou(true)
    } else {
      // primeira vez — verifica e concede prêmio normalmente
      const premios = await getPremios()
      const match = premios
        .sort((a, b) => b.faixaMin - a.faixaMin)
        .find(p => partida.pontuacao >= p.faixaMin && partida.pontuacao <= p.faixaMax)

      if (match) {
        if (match.estoque > 0) {
          await decrementEstoque(match.id)
          setPremio(match)
          await saveResgate({
            id: Date.now().toString(),
            cadastroId: cadastro.id,
            partidaId: partida.id,
            premioId: match.id,
            premioNome: match.nome,
            pontuacao: partida.pontuacao,
            data: new Date().toISOString(),
            status: 'pendente',
          })
        } else {
          setSemEstoque(true)
        }
      }
    }

    setLoading(false)
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: false }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 7, useNativeDriver: false }),
    ]).start()
  }

  const msg = `🎉 Joguei o JOGO DA MEMÓRIA do Vanderale e fiz ${partida.pontuacao} pontos! Estou em ${ranking}º lugar!`

  return (
    <View style={s.root}>
      {/* ── TICKET ─────────────────────────────────────── flex: 1 */}
      <Animated.View style={[s.ticket, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>

        {/* Logo — flex 12 */}
        <View style={s.logoSection}>
          <View style={s.logoWrapper}><View style={s.logoBox}>
            <Text style={s.logoLine}>VAN</Text>
            <Text style={s.logoLine}>DER</Text>
            <Text style={s.logoLine}>ALE</Text>
          </View></View>
        </View>

        {/* Parabéns — flex 14 */}
        <View style={s.parabensSection}>
          <View style={s.parabensRow}>
            <Text style={s.bolt}>⚡</Text>
            <Text style={s.parabensText}>PARABÉNS!</Text>
            <Text style={s.bolt}>⚡</Text>
          </View>
          <Text style={s.incrivel}>VOCÊ É INCRÍVEL!</Text>
        </View>

        {/* Gift + label — bloco unificado flex 22 */}
        <View style={s.giftBlock}>
          {/* label SEU PRÊMIO */}
          <View style={s.premioLabelRow}>
            <View style={s.premioLine} />
            <View style={s.premioLabelBox}><Text style={s.premioLabelTxt}>SEU PRÊMIO</Text></View>
            <View style={s.premioLine} />
          </View>
          {/* caixa do prêmio */}
          <View style={s.giftSection}>
            {loading ? (
              <Text style={s.loadingTxt}>Calculando...</Text>
            ) : jaParticipou ? (
              <>
                <Text style={s.giftEmoji}>🏅</Text>
                <Text style={s.giftName}>RANKING ATUALIZADO!</Text>
                <Text style={s.giftDesc}>Você já resgatou seu prêmio anteriormente.</Text>
                <Text style={s.giftInstr}>Sua melhor pontuação conta no ranking geral</Text>
              </>
            ) : premio ? (
              <>
                <Text style={s.giftEmoji}>🎁</Text>
                <Text style={s.giftName}>{premio.nome}</Text>
                <Text style={s.giftDesc}>{premio.descricao}</Text>
                <Text style={s.giftInstr}>Apresente esta tela ao atendente</Text>
              </>
            ) : (
              <>
                <Text style={s.giftEmoji}>{semEstoque ? '😅' : '💪'}</Text>
                <Text style={s.giftName}>{semEstoque ? 'Estoque esgotado!' : 'Boa tentativa!'}</Text>
                <Text style={s.giftDesc}>{semEstoque ? 'Todos os prêmios foram distribuídos' : 'Continue jogando para ganhar!'}</Text>
              </>
            )}
          </View>
        </View>

        {/* Stats — flex 14 */}
        <View style={s.statsRow}>
          <View style={s.statCell}>
            <Text style={s.statLbl}>SUA{'\n'}PONTUAÇÃO</Text>
            <Text style={s.statVal}>{partida.pontuacao}</Text>
          </View>
          <View style={s.statDiv} />
          <View style={s.statCell}>
            <Text style={s.statLbl}>SEU{'\n'}RANKING</Text>
            <Text style={s.statVal}>{ranking}º</Text>
          </View>
          <View style={s.statDiv} />
          <View style={s.statCell}>
            <Text style={s.statLbl}>PARES{'\n'}ACERTOS</Text>
            <Text style={s.statVal}>{partida.pares}/6</Text>
          </View>
        </View>

        {/* Share — flex 14 */}
        <View style={s.shareSection}>
          <View style={s.shareHeaderRow}>
            <View style={s.shareLine} /><Text style={s.shareTitle}>COMPARTILHE SUA CONQUISTA!</Text><View style={s.shareLine} />
          </View>
          <View style={s.socialRow}>
            <TouchableOpacity style={s.socialBtn} onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`)}>
              <Text style={s.socialIco}>💬</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.socialBtn} onPress={() => Linking.openURL('https://www.instagram.com/')}>
              <Text style={s.socialIco}>📸</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.socialBtn} onPress={() => Linking.openURL(`https://facebook.com/sharer/sharer.php?u=vanderale.com.br`)}>
              <Text style={s.socialIco}>👍</Text>
            </TouchableOpacity>
          </View>
          <Text style={s.hopIcon}>🌿</Text>
        </View>
      </Animated.View>

      {/* ── AÇÕES ─────────────────────────────────────── flex: 0 */}
      <View style={s.actions}>
        <TouchableOpacity style={s.btnSec} onPress={onPlayAgain}>
          <Text style={s.btnSecTxt}>JOGAR DE NOVO</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.btnPri} onPress={onHome}>
          <Text style={s.btnPriTxt}>INÍCIO</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d1408' },

  ticket: {
    flex: 1,
    backgroundColor: '#e8e0d0',
    marginHorizontal: wp(4),
    marginTop: hp(1.5),
    borderWidth: 3,
    borderColor: '#111',
  },

  /* logo */
  logoSection: { flex: 10, alignItems: 'center', justifyContent: 'center' },
  logoWrapper: { borderWidth: 3, borderColor: '#111', backgroundColor: '#e8e0d0', padding: 3 },
  logoBox: { borderWidth: 3, borderColor: '#111', paddingHorizontal: wp(4), paddingVertical: hp(0.3), alignItems: 'center' },
  logoLine: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(5.5), color: '#111', letterSpacing: 4, lineHeight: fp(6.5) },

  /* parabéns */
  parabensSection: { flex: 11, alignItems: 'center', justifyContent: 'center' },
  parabensRow: { flexDirection: 'row', alignItems: 'center', gap: wp(2) },
  bolt: { color: C.neonGreen, fontSize: fp(3.5) },
  parabensText: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(8), color: C.neonGreen, letterSpacing: 2, textShadowColor: 'rgba(57,255,20,0.4)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
  incrivel: { fontFamily: 'monospace', fontWeight: '700', fontSize: fp(2.8), color: '#333', letterSpacing: 3, marginTop: hp(0.3) },

  /* gift block = label + caixa, unificados */
  giftBlock: { flex: 26, marginHorizontal: wp(4), justifyContent: 'flex-start' },
  premioLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: hp(0.6) },
  premioLine: { flex: 1, height: 1, backgroundColor: '#444' },
  premioLabelBox: { backgroundColor: C.neonGreen, paddingHorizontal: wp(3), paddingVertical: hp(0.5), marginHorizontal: wp(2) },
  premioLabelTxt: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.2), color: '#111', letterSpacing: 2 },

  /* gift */
  giftSection: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#444', backgroundColor: '#f0ebe0', paddingVertical: hp(1) },
  giftEmoji: { fontSize: fp(9) },
  giftName: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(3.5), color: '#111', textAlign: 'center', letterSpacing: 2, marginTop: hp(0.5) },
  giftDesc: { fontFamily: 'monospace', fontSize: fp(2), color: '#555', textAlign: 'center', marginTop: hp(0.3), paddingHorizontal: wp(2) },
  giftInstr: { fontFamily: 'monospace', fontSize: fp(1.8), color: '#777', textAlign: 'center', fontStyle: 'italic', marginTop: hp(0.4) },
  loadingTxt: { color: '#888', fontFamily: 'monospace', fontSize: fp(2.2) },

  /* stats */
  statsRow: { flex: 13, flexDirection: 'row', marginHorizontal: wp(4), marginTop: hp(0.5), borderWidth: 2, borderColor: '#444' },
  statCell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  statLbl: { fontFamily: 'monospace', fontSize: fp(1.8), color: '#555', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.5 },
  statVal: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(5.5), color: '#111', marginTop: hp(0.3) },
  statDiv: { width: 1, backgroundColor: '#444', marginVertical: hp(1) },

  /* share */
  shareSection: { flex: 10, alignItems: 'center', justifyContent: 'center' },
  shareHeaderRow: { flexDirection: 'row', alignItems: 'center', width: '88%', marginBottom: hp(1) },
  shareLine: { flex: 1, height: 1, backgroundColor: '#888' },
  shareTitle: { fontFamily: 'monospace', fontWeight: '700', fontSize: fp(1.8), color: '#444', letterSpacing: 1, marginHorizontal: wp(2), textAlign: 'center', textTransform: 'uppercase' },
  socialRow: { flexDirection: 'row', gap: wp(5) },
  socialBtn: { width: fp(8), height: fp(8), borderRadius: fp(4), borderWidth: 2, borderColor: '#444', backgroundColor: '#ddd', alignItems: 'center', justifyContent: 'center' },
  socialIco: { fontSize: fp(4.5) },
  hopIcon: { fontSize: fp(3), opacity: 0.5, marginTop: hp(0.5) },

  /* ações */
  actions: { flexDirection: 'row', padding: wp(4), gap: wp(3), paddingBottom: hp(1.5) },
  btnSec: { flex: 1, borderWidth: 2, borderColor: C.neonGreen, padding: hp(1.8), alignItems: 'center' },
  btnSecTxt: { color: C.neonGreen, fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.2), letterSpacing: 2 },
  btnPri: { flex: 1, backgroundColor: C.neonGreen, padding: hp(1.8), alignItems: 'center' },
  btnPriTxt: { color: C.black, fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.2), letterSpacing: 2 },
})
