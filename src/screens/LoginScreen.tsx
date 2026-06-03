import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { C } from '../theme'
import { wp, hp, fp } from '../scale'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { getPlayers } from '../db/storage'
import { Player } from '../types'

type Props = {
  onExistingPlayer: (player: Player) => void
  onNewPlayer: (telefone: string, email: string) => void
  onBack: () => void
}

// ─── Entrada de telefone + email ──────────────────────────────────────────────
function PhoneEntry({
  onConfirm,
  onBack,
}: {
  onConfirm: (tel: string, email: string) => void
  onBack: () => void
}) {
  const [tel, setTel] = useState('')
  const [email, setEmail] = useState('')
  const [activeField, setActiveField] = useState<'phone' | 'email'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isEmailValid = (e: string) => e.includes('@') && e.includes('.')
  const canConfirm = tel.length >= 8 && isEmailValid(email)

  const go = async () => {
    if (tel.length < 8) { setError('Mínimo 8 dígitos no telefone'); return }
    if (!isEmailValid(email)) { setError('E-mail inválido'); return }
    setError(''); setLoading(true)
    try { await onConfirm(tel, email) } finally { setLoading(false) }
  }

  const handleKeyboard = (val: string) => {
    if (activeField === 'phone') setTel(val)
    else setEmail(val.toLowerCase())
  }

  const currentValue = activeField === 'phone' ? tel : email
  const maxLength    = activeField === 'phone' ? 11 : 60
  const kbMode       = activeField === 'phone' ? 'numeric' : 'alpha'

  const displayTel = tel
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, 15)

  return (
    <View style={s.root}>
      {/* back sempre no topo */}
      <TouchableOpacity style={s.backRow} onPress={onBack}>
        <Text style={s.back}>← VOLTAR</Text>
      </TouchableOpacity>

      {/* título + campos */}
      <View style={s.phoneTop}>
        <Text style={s.phoneTitle}>IDENTIFICAÇÃO</Text>
        <Text style={s.phoneSub}>Toque no campo e preencha com o teclado</Text>

        {/* campo telefone */}
        <TouchableOpacity
          style={[s.fieldWrap, activeField === 'phone' && s.fieldWrapActive]}
          onPress={() => setActiveField('phone')}
          activeOpacity={0.8}
        >
          <Text style={s.fieldLabel}>TELEFONE</Text>
          <Text style={[s.fieldValue, tel.length === 0 && s.placeholder]}>
            {tel.length > 0 ? displayTel : '(00) 00000-0000'}
          </Text>
          {activeField === 'phone' && <View style={s.cursor} />}
        </TouchableOpacity>

        {/* campo email */}
        <TouchableOpacity
          style={[s.fieldWrap, activeField === 'email' && s.fieldWrapActive]}
          onPress={() => setActiveField('email')}
          activeOpacity={0.8}
        >
          <Text style={s.fieldLabel}>E-MAIL</Text>
          <Text style={[s.fieldValue, email.length === 0 && s.placeholder]}>
            {email.length > 0 ? email : 'seu@email.com'}
          </Text>
          {activeField === 'email' && <View style={s.cursor} />}
        </TouchableOpacity>

        {error ? <Text style={s.error}>{error}</Text> : null}
      </View>

      {/* teclado + botão juntos na base */}
      <View>
        <VirtualKeyboard
          value={currentValue}
          onChange={handleKeyboard}
          maxLength={maxLength}
          mode={kbMode}
        />
        <TouchableOpacity
          style={[s.confirmBtn, (!canConfirm || loading) && s.btnDis]}
          onPress={go}
          disabled={!canConfirm || loading}
        >
          {loading
            ? <ActivityIndicator color={C.black} />
            : <Text style={s.confirmTxt}>ENTRAR →</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

// ─── Tela de boas-vindas ─────────────────────────────────────────────────────
export default function LoginScreen({ onExistingPlayer, onNewPlayer, onBack }: Props) {
  const [mode, setMode] = useState<'welcome' | 'phone'>('welcome')

  const handleConfirm = async (tel: string, email: string) => {
    const players = await getPlayers()
    const ex = players.find(p => p.telefone === tel)
    ex ? onExistingPlayer(ex) : onNewPlayer(tel, email)
  }

  if (mode === 'phone') return <PhoneEntry onConfirm={handleConfirm} onBack={() => setMode('welcome')} />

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
        <Text style={s.titleSub}>DIAS DA SEMANA  •  PRATOS DO DIA</Text>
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
  titleSub:  { fontFamily: 'monospace', fontSize: fp(2), color: C.agedWhite, letterSpacing: 1, marginBottom: hp(1) },
  ctaBorder: { borderWidth: 1, borderColor: C.neonGreen, paddingVertical: hp(0.8), paddingHorizontal: wp(4), marginBottom: hp(0.5) },
  ctaText:   { fontFamily: 'monospace', fontWeight: '700', fontSize: fp(2), color: C.agedWhite, letterSpacing: 1 },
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
  wFooter: { flex: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(2), borderTopWidth: 1, borderTopColor: C.neonGreen, backgroundColor: 'rgba(57,255,20,0.06)' },
  footerTitle: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(2.5), color: C.agedWhite, letterSpacing: 3 },

  /* phone + email entry */
  phoneTop: { flex: 1, justifyContent: 'center', paddingHorizontal: wp(8), paddingBottom: hp(1) },
  phoneTitle: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(4.5), color: C.neonGreen, letterSpacing: 5, textAlign: 'center', marginBottom: hp(0.5) },
  phoneSub: { fontFamily: 'monospace', fontSize: fp(2), color: C.textDim, textAlign: 'center', marginBottom: hp(2.5) },

  fieldWrap: {
    borderWidth: 2,
    borderColor: C.mediumGray,
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(4),
    marginBottom: hp(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  fieldWrapActive: {
    borderColor: C.neonGreen,
    backgroundColor: 'rgba(52,235,18,0.06)',
  },
  fieldLabel: {
    fontFamily: 'monospace',
    fontSize: fp(1.8),
    color: C.textDim,
    letterSpacing: 2,
    width: wp(22),
  },
  fieldValue: {
    flex: 1,
    fontFamily: 'monospace',
    fontSize: fp(3),
    color: C.agedWhite,
    letterSpacing: 1,
    fontWeight: '700',
  },
  placeholder: { color: C.textDim, fontWeight: '400', fontSize: fp(2.5) },
  cursor: {
    width: 2,
    height: fp(4),
    backgroundColor: C.neonGreen,
    marginLeft: wp(1),
  },
  error: { color: C.danger, fontFamily: 'monospace', fontSize: fp(2), textAlign: 'center', marginTop: hp(0.5) },
  confirmBtn: { backgroundColor: C.neonGreen, margin: wp(6), padding: hp(2), alignItems: 'center' },
  btnDis: { opacity: 0.35 },
  confirmTxt: { color: C.black, fontFamily: 'monospace', fontWeight: '900', fontSize: fp(3), letterSpacing: 4 },
})
