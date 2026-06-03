import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { C } from '../theme'
import { wp, hp, fp } from '../scale'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { getPlayers } from '../db/storage'
import { Player } from '../types'

type Props = {
  onExistingPlayer: (player: Player) => void
  onNewPlayer: (telefone: string) => void
  onBack: () => void
}

// ─── Entrada de telefone ─────────────────────────────────────────────────────
function PhoneEntry({ onConfirm, onBack }: { onConfirm: (t: string) => void; onBack: () => void }) {
  const [tel, setTel] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const go = async () => {
    if (tel.length < 8) { setError('Mínimo 8 dígitos'); return }
    setError(''); setLoading(true)
    try { await onConfirm(tel) } finally { setLoading(false) }
  }

  const display = tel.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 15)

  return (
    <View style={s.root}>
      {/* back sempre no topo */}
      <TouchableOpacity style={s.backRow} onPress={onBack}>
        <Text style={s.back}>← VOLTAR</Text>
      </TouchableOpacity>

      {/* conteúdo centralizado no espaço disponível */}
      <View style={s.phoneTop}>
        <Text style={s.phoneTitle}>SEU TELEFONE</Text>
        <Text style={s.phoneSub}>Digite para identificar seu cadastro</Text>
        <View style={s.phoneInputBox}>
          <Text style={[s.phoneInput, tel.length === 0 && s.placeholder]}>
            {tel.length > 0 ? display : '(00) 00000-0000'}
          </Text>
        </View>
        {error ? <Text style={s.error}>{error}</Text> : null}
      </View>

      {/* teclado + botão juntos na base */}
      <View>
        <VirtualKeyboard value={tel} onChange={setTel} maxLength={11} mode="numeric" />
        <TouchableOpacity
          style={[s.confirmBtn, (loading || tel.length < 8) && s.btnDis]}
          onPress={go} disabled={loading || tel.length < 8}
        >
          {loading ? <ActivityIndicator color={C.black} /> : <Text style={s.confirmTxt}>ENTRAR →</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

// ─── Tela de boas-vindas ─────────────────────────────────────────────────────
export default function LoginScreen({ onExistingPlayer, onNewPlayer, onBack }: Props) {
  const [mode, setMode] = useState<'welcome' | 'phone'>('welcome')

  const handlePhone = async (tel: string) => {
    const players = await getPlayers()
    const ex = players.find(p => p.telefone === tel)
    ex ? onExistingPlayer(ex) : onNewPlayer(tel)
  }

  if (mode === 'phone') return <PhoneEntry onConfirm={handlePhone} onBack={() => setMode('welcome')} />

  return (
    <View style={s.root}>
      {/* back */}
      <TouchableOpacity style={s.backRow} onPress={onBack}><Text style={s.back}>← VOLTAR</Text></TouchableOpacity>

      {/* topo — logo + título: flex 4 */}
      <View style={s.wTop}>
        <View style={s.logoWrapper}><View style={s.logoBox}>
          <Text style={s.logoLine}>VAN</Text>
          <Text style={s.logoLine}>DER</Text>
          <Text style={s.logoLine}>ALE</Text>
        </View></View>
        <Text style={s.titleTop}>JOGO DA</Text>
        <Text style={s.titleMain}>MEMÓRIA</Text>
        <Text style={s.titleSub}>DIAS DA SEMANA • PRATOS DO DIA</Text>
        <View style={s.ctaBorder}><Text style={s.ctaText}>JOGUE, DESCUBRA E GANHE PRÊMIOS</Text></View>
        <Text style={s.hopIcon}>🌿</Text>
      </View>

      {/* meio — bem-vindo + botões: flex 5 */}
      <View style={s.wMid}>
        <View style={s.bemVindoRow}>
          <Text style={s.bolt}>⚡</Text><Text style={s.bemVindo}>BEM-VINDO!</Text><Text style={s.bolt}>⚡</Text>
        </View>
        <Text style={s.bemSub}>
          Faça <Text style={s.hl}>LOGIN</Text> ou <Text style={s.hl}>CADASTRE-SE</Text>{'\n'}para começar a jogar.
        </Text>

        <TouchableOpacity style={s.actionBtn} onPress={() => setMode('phone')} activeOpacity={0.8}>
          <Text style={s.actionIcon}>👤+</Text>
          <Text style={s.actionText}>CADASTRAR</Text>
          <Text style={s.actionBolt}>⚡</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.actionBtn} onPress={() => setMode('phone')} activeOpacity={0.8}>
          <Text style={s.actionIcon}>👤</Text>
          <Text style={s.actionText}>JÁ TENHO CADASTRO</Text>
          <Text style={s.actionBolt}>⚡</Text>
        </TouchableOpacity>
      </View>

      {/* rodapé — flex 1 */}
      <View style={s.wFooter}>
        <Text style={s.bolt}>⚡</Text>
        <Text style={s.footerTitle}>JOGUE, DESCUBRA, CONQUISTE!</Text>
        <Text style={s.bolt}>⚡</Text>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d1408' },
  back: { color: C.neonGreen, fontFamily: 'monospace', fontSize: fp(2.4), letterSpacing: 2 },
  backRow: { paddingHorizontal: wp(5), paddingTop: hp(1.5) },

  /* welcome — topo */
  wTop: { flex: 42, alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(6) },
  logoWrapper: { borderWidth: 3, borderColor: C.agedWhite, backgroundColor: C.agedWhite, padding: 4, marginBottom: hp(1) },
  logoBox: { borderWidth: 3, borderColor: '#111', paddingHorizontal: wp(3), paddingVertical: hp(0.2), alignItems: 'center' },
  logoLine: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(5.5), color: '#111', letterSpacing: 3, lineHeight: fp(6.5) },
  titleTop:  { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(6), color: C.neonGreen, letterSpacing: 6, textShadowColor: C.neonGreen, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
  titleMain: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(9.5), color: C.neonGreen, letterSpacing: 3, textShadowColor: C.neonGreen, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 },
  titleSub:  { fontFamily: 'monospace', fontSize: fp(2), color: C.agedWhite, letterSpacing: 0.5, marginBottom: hp(1), textAlign: 'center' },
  ctaBorder: { borderWidth: 1, borderColor: C.neonGreen, paddingVertical: hp(0.8), paddingHorizontal: wp(4), marginBottom: hp(0.5), alignSelf: 'stretch' },
  ctaText:   { fontFamily: 'monospace', fontWeight: '700', fontSize: fp(2), color: C.agedWhite, letterSpacing: 0.5, textAlign: 'center' },
  hopIcon:   { fontSize: fp(3), opacity: 0.7, marginTop: hp(0.5) },

  /* welcome — meio */
  wMid: { flex: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(6) },
  bemVindoRow: { flexDirection: 'row', alignItems: 'center', gap: wp(2), marginBottom: hp(0.8) },
  bolt: { color: C.neonGreen, fontSize: fp(3) },
  bemVindo: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(6), color: C.agedWhite, letterSpacing: 3 },
  bemSub: { fontFamily: 'monospace', fontSize: fp(2.5), color: C.agedWhite, textAlign: 'center', lineHeight: fp(4), marginBottom: hp(2) },
  hl: { color: C.neonGreen, fontWeight: '900' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.agedWhite, borderWidth: 2, borderColor: C.neonGreen, paddingVertical: hp(1.8), paddingHorizontal: wp(5), marginBottom: hp(1.5), width: '100%' },
  actionIcon: { fontSize: fp(3.5), marginRight: wp(4), color: '#111' },
  actionText: { flex: 1, fontFamily: 'monospace', fontWeight: '900', fontSize: fp(3.2), color: '#111', letterSpacing: 2 },
  actionBolt: { color: C.neonGreen, fontSize: fp(3) },

  /* welcome — rodapé */
  wFooter: { flex: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(1.5), paddingHorizontal: wp(4), borderTopWidth: 1, borderTopColor: C.neonGreen, backgroundColor: 'rgba(57,255,20,0.06)' },
  footerTitle: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.3), color: C.agedWhite, letterSpacing: 1, flexShrink: 1, textAlign: 'center' },

  /* phone entry */
  phoneTop: { flex: 1, justifyContent: 'center', paddingHorizontal: wp(8), paddingBottom: hp(1) },
  phoneTitle: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(5), color: C.neonGreen, letterSpacing: 5, textAlign: 'center', marginTop: hp(2) },
  phoneSub: { fontFamily: 'monospace', fontSize: fp(2.2), color: C.agedWhite, textAlign: 'center', marginTop: hp(0.5) },
  phoneInputBox: { borderBottomWidth: 2, borderBottomColor: C.neonGreen, paddingVertical: hp(1.2), marginTop: hp(2) },
  phoneInput: { fontFamily: 'monospace', fontSize: fp(5.5), color: C.agedWhite, letterSpacing: 4, textAlign: 'center' },
  placeholder: { color: C.textDim, fontSize: fp(3.5) },
  error: { color: C.danger, fontFamily: 'monospace', fontSize: fp(2), textAlign: 'center', marginTop: hp(0.5) },
  kbWrap: {},
  confirmBtn: { backgroundColor: C.neonGreen, margin: wp(6), padding: hp(2), alignItems: 'center' },
  btnDis: { opacity: 0.35 },
  confirmTxt: { color: C.black, fontFamily: 'monospace', fontWeight: '900', fontSize: fp(3), letterSpacing: 4 },
})
