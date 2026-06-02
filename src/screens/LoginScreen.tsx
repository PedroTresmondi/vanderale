import React, { useState, useRef } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, ActivityIndicator,
} from 'react-native'
import { C } from '../theme'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { getPlayers } from '../db/storage'
import { Player } from '../types'

const { width } = Dimensions.get('window')
const BASE = Math.min(width, 500)

type Props = {
  onExistingPlayer: (player: Player) => void
  onNewPlayer: (telefone: string) => void
  onBack: () => void
}

// ─── Tela de entrada de telefone (JÁ TENHO CADASTRO) ───────────────────────
function PhoneEntry({ onConfirm, onBack }: { onConfirm: (tel: string) => void; onBack: () => void }) {
  const [telefone, setTelefone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async () => {
    if (telefone.length < 8) { setError('Digite seu telefone (mín. 8 dígitos)'); return }
    setError('')
    setLoading(true)
    try { await onConfirm(telefone) } finally { setLoading(false) }
  }

  const display = telefone
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, 15)

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Text style={styles.backText}>← VOLTAR</Text>
      </TouchableOpacity>

      <View style={styles.phoneHeader}>
        <Text style={styles.phoneTitle}>SEU TELEFONE</Text>
        <Text style={styles.phoneSub}>Digite para identificar seu cadastro</Text>
      </View>

      <View style={styles.inputArea}>
        <Text style={styles.inputLabel}>TELEFONE</Text>
        <View style={styles.inputBox}>
          <Text style={[styles.inputValue, telefone.length === 0 && styles.placeholder]}>
            {telefone.length > 0 ? display : '(00) 00000-0000'}
          </Text>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      <VirtualKeyboard value={telefone} onChange={setTelefone} maxLength={11} mode="numeric" />

      <TouchableOpacity
        style={[styles.confirmBtn, (loading || telefone.length < 8) && styles.btnDisabled]}
        onPress={handleConfirm}
        disabled={loading || telefone.length < 8}
      >
        {loading
          ? <ActivityIndicator color={C.black} />
          : <Text style={styles.confirmBtnText}>ENTRAR →</Text>
        }
      </TouchableOpacity>
    </View>
  )
}

// ─── Tela principal de boas-vindas ──────────────────────────────────────────
export default function LoginScreen({ onExistingPlayer, onNewPlayer, onBack }: Props) {
  const [mode, setMode] = useState<'welcome' | 'phone'>('welcome')

  const handlePhoneConfirm = async (telefone: string) => {
    const players = await getPlayers()
    const existing = players.find(p => p.telefone === telefone)
    if (existing) {
      onExistingPlayer(existing)
    } else {
      onNewPlayer(telefone)
    }
  }

  if (mode === 'phone') {
    return <PhoneEntry onConfirm={handlePhoneConfirm} onBack={() => setMode('welcome')} />
  }

  return (
    <View style={styles.container}>
      <View style={styles.bgOverlay} />

      {/* ─── CABEÇALHO (igual ao Idle) ─── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>← VOLTAR</Text>
        </TouchableOpacity>

        <View style={styles.logoWrapper}>
          <View style={styles.logoBox}>
            <Text style={styles.logoLine}>VAN</Text>
            <Text style={styles.logoLine}>DER</Text>
            <Text style={styles.logoLine}>ALE</Text>
          </View>
        </View>

        <Text style={styles.titleTop}>JOGO DA</Text>
        <Text style={styles.titleMain}>MEMÓRIA</Text>
        <Text style={styles.titleSub}>DIAS DA SEMANA  •  PRATOS DO DIA</Text>

        <View style={styles.ctaBorder}>
          <Text style={styles.ctaText}>JOGUE, DESCUBRA E GANHE PRÊMIOS</Text>
        </View>

        <Text style={styles.hopIcon}>🌿</Text>
      </View>

      {/* ─── BOAS-VINDAS ─── */}
      <View style={styles.welcomeSection}>
        <View style={styles.welcomeTitleRow}>
          <Text style={styles.bolt}>⚡</Text>
          <Text style={styles.welcomeTitle}>BEM-VINDO!</Text>
          <Text style={styles.bolt}>⚡</Text>
        </View>

        <Text style={styles.welcomeSub}>
          Faça{' '}
          <Text style={styles.welcomeHighlight}>LOGIN</Text>
          {' '}ou{' '}
          <Text style={styles.welcomeHighlight}>CADASTRE-SE</Text>
          {' '}para{'\n'}começar a jogar.
        </Text>

        {/* Botão CADASTRAR */}
        <TouchableOpacity style={styles.actionBtn} onPress={() => setMode('phone')} activeOpacity={0.8}>
          <Text style={styles.actionIcon}>👤+</Text>
          <Text style={styles.actionText}>CADASTRAR</Text>
          <Text style={styles.actionBolt}>⚡</Text>
        </TouchableOpacity>

        {/* Botão JÁ TENHO CADASTRO */}
        <TouchableOpacity style={styles.actionBtn} onPress={() => setMode('phone')} activeOpacity={0.8}>
          <Text style={styles.actionIcon}>👤</Text>
          <Text style={styles.actionText}>JÁ TENHO CADASTRO</Text>
          <Text style={styles.actionBolt}>⚡</Text>
        </TouchableOpacity>
      </View>

      {/* ─── RODAPÉ ─── */}
      <View style={styles.footer}>
        <Text style={styles.footerBolt}>⚡</Text>
        <Text style={styles.footerText}>JOGUE, DESCUBRA, CONQUISTE!</Text>
        <Text style={styles.footerBolt}>⚡</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1408' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)' },

  backBtn: { padding: 16 },
  backText: { color: C.neonGreen, fontFamily: 'monospace', fontSize: 13, letterSpacing: 2 },

  /* cabeçalho */
  header: { alignItems: 'center', paddingTop: 4, paddingHorizontal: 24 },
  logoWrapper: {
    borderWidth: 3, borderColor: C.agedWhite, backgroundColor: C.agedWhite,
    padding: 5, marginBottom: 12,
  },
  logoBox: {
    borderWidth: 3, borderColor: '#111', backgroundColor: C.agedWhite,
    paddingHorizontal: 16, paddingVertical: 4, alignItems: 'center',
  },
  logoLine: {
    fontFamily: 'monospace', fontWeight: '900',
    fontSize: BASE * 0.085, color: '#111',
    letterSpacing: 6, lineHeight: BASE * 0.095,
  },
  titleTop: {
    fontFamily: 'monospace', fontWeight: '900',
    fontSize: BASE * 0.09, color: C.neonGreen,
    letterSpacing: 6,
    textShadowColor: C.neonGreen, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10,
  },
  titleMain: {
    fontFamily: 'monospace', fontWeight: '900',
    fontSize: BASE * 0.14, color: C.neonGreen,
    letterSpacing: 4,
    textShadowColor: C.neonGreen, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 14,
    marginBottom: 4,
  },
  titleSub: {
    fontFamily: 'monospace', fontSize: BASE * 0.03,
    color: C.agedWhite, letterSpacing: 2, marginBottom: 12,
  },
  ctaBorder: {
    borderWidth: 1, borderColor: C.neonGreen,
    paddingVertical: 10, paddingHorizontal: 20, marginBottom: 10,
  },
  ctaText: {
    fontFamily: 'monospace', fontWeight: '700',
    fontSize: BASE * 0.03, color: C.agedWhite, letterSpacing: 1,
  },
  hopIcon: { fontSize: 24, opacity: 0.7, marginBottom: 4 },

  /* boas-vindas */
  welcomeSection: { flex: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 8 },
  welcomeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  bolt: { color: C.neonGreen, fontSize: 20 },
  welcomeTitle: {
    fontFamily: 'monospace', fontWeight: '900',
    fontSize: BASE * 0.075, color: C.agedWhite,
    letterSpacing: 4,
  },
  welcomeSub: {
    fontFamily: 'monospace', fontSize: BASE * 0.038,
    color: C.agedWhite, textAlign: 'center',
    lineHeight: BASE * 0.056, marginBottom: 24,
  },
  welcomeHighlight: { color: C.neonGreen, fontWeight: '900' },

  /* botões de ação */
  actionBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.agedWhite,
    borderWidth: 2, borderColor: C.neonGreen,
    paddingVertical: 18, paddingHorizontal: 20,
    marginBottom: 14, width: '100%',
  },
  actionIcon: { fontSize: 22, marginRight: 16, color: '#111' },
  actionText: {
    flex: 1,
    fontFamily: 'monospace', fontWeight: '900',
    fontSize: BASE * 0.048, color: '#111',
    letterSpacing: 2,
  },
  actionBolt: { color: C.neonGreen, fontSize: 20 },

  /* rodapé */
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16,
    borderTopWidth: 1, borderTopColor: C.neonGreen,
    backgroundColor: 'rgba(57,255,20,0.06)',
  },
  footerBolt: { color: C.neonGreen, fontSize: 16 },
  footerText: {
    fontFamily: 'monospace', fontWeight: '900',
    fontSize: BASE * 0.032, color: C.agedWhite, letterSpacing: 3,
  },

  /* phone entry */
  phoneHeader: { alignItems: 'center', paddingVertical: 32 },
  phoneTitle: {
    color: C.neonGreen, fontFamily: 'monospace',
    fontWeight: '900', fontSize: 26, letterSpacing: 6,
  },
  phoneSub: { color: C.agedWhite, fontFamily: 'monospace', fontSize: 13, marginTop: 8 },
  inputArea: { paddingHorizontal: 40, marginBottom: 24 },
  inputLabel: { color: C.textDim, fontFamily: 'monospace', fontSize: 11, letterSpacing: 3, marginBottom: 10 },
  inputBox: { borderBottomWidth: 2, borderBottomColor: C.neonGreen, paddingVertical: 12 },
  inputValue: { color: C.agedWhite, fontFamily: 'monospace', fontSize: 28, letterSpacing: 4, textAlign: 'center' },
  placeholder: { color: C.textDim, fontSize: 20 },
  error: { color: C.danger, fontFamily: 'monospace', fontSize: 12, marginTop: 8, textAlign: 'center' },
  confirmBtn: { backgroundColor: C.neonGreen, margin: 24, padding: 20, alignItems: 'center' },
  btnDisabled: { opacity: 0.35 },
  confirmBtnText: {
    color: C.black, fontFamily: 'monospace',
    fontWeight: '900', fontSize: 18, letterSpacing: 4,
  },
})
