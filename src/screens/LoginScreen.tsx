import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ImageBackground } from 'react-native'
import { C } from '../theme'
import { B } from '../brand'
import { wp, hp, fp } from '../scale'
import { FONTS } from '../fonts'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { getCadastroByTelefone } from '../db/storage'
import { Cadastro } from '../types'
import { BG_LOGIN } from '../gameAssets'

type Props = {
  onExistingCadastro: (cadastro: Cadastro) => void
  onNewCadastro: (telefone: string) => void
  onBack: () => void
}

// ─── Entrada de telefone (sem arte do designer — tela de input puro) ──────────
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
    <View style={s.phoneRoot}>
      <TouchableOpacity style={s.backRow} onPress={onBack}>
        <Text style={s.back}>← VOLTAR</Text>
      </TouchableOpacity>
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
      <View>
        <VirtualKeyboard value={tel} onChange={setTel} maxLength={11} mode="numeric" />
        <TouchableOpacity
          style={[s.confirmBtn, (loading || tel.length < 8) && s.btnDis]}
          onPress={go} disabled={loading || tel.length < 8}
        >
          {loading
            ? <ActivityIndicator color={C.black} />
            : <Text style={s.confirmTxt}>ENTRAR →</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  )
}

// ─── Tela de boas-vindas (usa arte do designer como fundo) ───────────────────
export default function LoginScreen({ onExistingCadastro, onNewCadastro, onBack }: Props) {
  const [mode, setMode] = useState<'welcome' | 'phone'>('welcome')

  const handlePhone = async (tel: string) => {
    const ex = await getCadastroByTelefone(tel)
    ex ? onExistingCadastro(ex) : onNewCadastro(tel)
  }

  if (mode === 'phone') {
    return <PhoneEntry onConfirm={handlePhone} onBack={() => setMode('welcome')} />
  }

  // ── WELCOME: imagem do designer + botões invisíveis sobrepostos ──────────────
  // Ajuste CADASTRAR_TOP_HP / CADASTRO_TOP_HP se os botões não estiverem alinhados
  const CADASTRAR_TOP_HP    = 67.5   // % do topo onde começa o botão CADASTRAR
  const CADASTRAR_H_HP      = 9.0    // altura do botão
  const JA_TENHO_TOP_HP     = 78.5   // % do topo onde começa o botão JÁ TENHO CADASTRO
  const JA_TENHO_H_HP       = 9.0

  return (
    <ImageBackground source={BG_LOGIN} style={s.root} resizeMode="cover">

      {/* Botão VOLTAR — topo esquerdo */}
      <TouchableOpacity style={s.backRow} onPress={onBack}>
        <Text style={s.back}>← VOLTAR</Text>
      </TouchableOpacity>

      {/* Área invisível sobre o botão CADASTRAR da imagem */}
      <TouchableOpacity
        style={[s.imgBtn, {
          top: hp(CADASTRAR_TOP_HP),
          height: hp(CADASTRAR_H_HP),
        }]}
        onPress={() => setMode('phone')}
        activeOpacity={0.18}
      />

      {/* Área invisível sobre o botão JÁ TENHO CADASTRO da imagem */}
      <TouchableOpacity
        style={[s.imgBtn, {
          top: hp(JA_TENHO_TOP_HP),
          height: hp(JA_TENHO_H_HP),
        }]}
        onPress={() => setMode('phone')}
        activeOpacity={0.18}
      />

    </ImageBackground>
  )
}

const s = StyleSheet.create({
  // ── Welcome ──────────────────────────────────────────────────────────────────
  root: { flex: 1 },

  // Botão invisível posicionado sobre a arte do designer
  imgBtn: {
    position: 'absolute',
    left: wp(8),
    right: wp(8),
  },

  // ── Compartilhado ────────────────────────────────────────────────────────────
  backRow: { paddingHorizontal: wp(5), paddingTop: hp(1.5) },
  back: { color: C.neonGreen, fontFamily: FONTS.subtitle, fontSize: fp(2.4), letterSpacing: 2 },

  // ── Phone Entry ───────────────────────────────────────────────────────────────
  phoneRoot: { flex: 1, backgroundColor: B.bg },
  phoneTop: { flex: 1, justifyContent: 'center', paddingHorizontal: wp(8), paddingBottom: hp(1) },
  phoneTitle: { fontFamily: FONTS.title, fontWeight: '900', fontSize: fp(5), color: C.neonGreen, letterSpacing: 5, textAlign: 'center', marginTop: hp(2) },
  phoneSub: { fontFamily: FONTS.subtitle, fontSize: fp(2.2), color: C.agedWhite, textAlign: 'center', marginTop: hp(0.5) },
  phoneInputBox: { borderBottomWidth: 2, borderBottomColor: C.neonGreen, paddingVertical: hp(1.2), marginTop: hp(2) },
  phoneInput: { fontFamily: FONTS.subtitle, fontSize: fp(5.5), color: C.agedWhite, letterSpacing: 4, textAlign: 'center' },
  placeholder: { color: C.textDim, fontSize: fp(3.5) },
  error: { color: C.danger, fontFamily: FONTS.subtitle, fontSize: fp(2), textAlign: 'center', marginTop: hp(0.5) },
  confirmBtn: { backgroundColor: C.neonGreen, margin: wp(6), padding: hp(2), alignItems: 'center' },
  btnDis: { opacity: 0.35 },
  confirmTxt: { color: C.black, fontFamily: FONTS.subtitle, fontWeight: '900', fontSize: fp(3), letterSpacing: 4 },
})
