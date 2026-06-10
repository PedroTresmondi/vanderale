import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { C } from '../theme'
import { B } from '../brand'
import { wp, hp, fp } from '../scale'
import { FONTS } from '../fonts'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { saveCadastro, getCadastroByTelefone } from '../db/storage'
import { Cadastro } from '../types'

type Props = { telefone: string; onComplete: (c: Cadastro) => void; onBack: () => void }

export default function CadastroScreen({ telefone, onComplete, onBack }: Props) {
  const [nome, setNome] = useState('')
  const [lgpd, setLgpd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = nome.trim().length >= 2 && lgpd && !loading

  const go = async () => {
    if (nome.trim().length < 2) { setError('Digite seu nome completo'); return }
    if (!lgpd) { setError('Você precisa aceitar os termos para continuar'); return }
    setError(''); setLoading(true)
    try {
      const existing = await getCadastroByTelefone(telefone)
      if (existing) {
        setError("Usuário já cadastrado. Utilize a opção 'Já tenho cadastro'.")
        return
      }
      const now = new Date().toISOString()
      const cadastro: Cadastro = {
        id: Date.now().toString(),
        nome: nome.trim().toUpperCase(),
        telefone,
        dataCadastro: now,
        aceitouLGPD: true,
        dataAceiteLGPD: now,
      }
      await saveCadastro(cadastro)
      onComplete(cadastro)
    } finally { setLoading(false) }
  }

  return (
    <View style={s.root}>
      {/* back sempre no topo */}
      <TouchableOpacity style={{ paddingHorizontal: wp(8), paddingTop: hp(1.5) }} onPress={onBack}>
        <Text style={s.back}>← VOLTAR</Text>
      </TouchableOpacity>

      {/* conteúdo centralizado */}
      <View style={s.top}>
        <Text style={s.title}>CADASTRO</Text>
        <Text style={s.sub}>Como devemos te chamar?</Text>
        <Text style={s.phone}>{telefone}</Text>
        <Text style={s.label}>NOME COMPLETO</Text>
        <View style={s.inputBox}>
          <Text style={[s.input, nome.length === 0 && s.placeholder]} numberOfLines={1}>
            {nome.length > 0 ? nome : 'SEU NOME AQUI'}
          </Text>
        </View>
        {error ? <Text style={s.error}>{error}</Text> : null}

        {/* Aceite LGPD */}
        <TouchableOpacity style={s.lgpdRow} onPress={() => setLgpd(v => !v)} activeOpacity={0.7}>
          <View style={[s.lgpdBox, lgpd && s.lgpdBoxChecked]}>
            {lgpd && <Text style={s.lgpdCheck}>✓</Text>}
          </View>
          <Text style={s.lgpdText}>
            Li e concordo com os termos de uso e política de privacidade.
          </Text>
        </TouchableOpacity>
      </View>

      {/* teclado + botão juntos na base */}
      <View>
        <VirtualKeyboard value={nome} onChange={setNome} maxLength={40} mode="alpha" />
        <TouchableOpacity
          style={[s.confirmBtn, !canSubmit && s.btnDis]}
          onPress={go} disabled={!canSubmit}
        >
          {loading ? <ActivityIndicator color={C.black} /> : <Text style={s.confirmTxt}>JOGAR! →</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: B.bg },
  top: { flex: 1, justifyContent: 'center', paddingHorizontal: wp(8) },
  back: { color: C.neonGreen, fontFamily: FONTS.subtitle, fontSize: fp(2.4), letterSpacing: 2, marginBottom: hp(1) },
  title: { fontFamily: FONTS.title, fontWeight: '900', fontSize: fp(5), color: C.neonGreen, letterSpacing: 6, textAlign: 'center' },
  sub: { fontFamily: FONTS.subtitle, fontSize: fp(2.2), color: C.agedWhite, textAlign: 'center', marginTop: hp(0.5) },
  phone: { fontFamily: FONTS.body, fontSize: fp(2), color: C.textDim, textAlign: 'center', marginTop: hp(0.3), marginBottom: hp(1.5) },
  label: { fontFamily: FONTS.subtitle, fontSize: fp(2), color: C.textDim, letterSpacing: 3, marginBottom: hp(0.8) },
  inputBox: { borderBottomWidth: 2, borderBottomColor: C.neonGreen, paddingVertical: hp(1) },
  input: { fontFamily: FONTS.body, fontSize: fp(4.5), color: C.agedWhite, letterSpacing: 2, textAlign: 'center', fontWeight: '700' },
  placeholder: { color: C.textDim, fontSize: fp(3), fontWeight: '400' },
  error: { color: C.danger, fontFamily: FONTS.body, fontSize: fp(2), textAlign: 'center', marginTop: hp(0.5) },
  kbWrap: { flex: 0 },
  confirmBtn: { backgroundColor: C.neonGreen, margin: wp(6), padding: hp(2), alignItems: 'center' },
  btnDis: { opacity: 0.35 },
  confirmTxt: { color: C.black, fontFamily: B.font, fontWeight: '900', fontSize: fp(3), letterSpacing: 4 },

  lgpdRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: hp(2) },
  lgpdBox: {
    width: fp(3.2), height: fp(3.2),
    borderWidth: 2, borderColor: C.neonGreen,
    marginRight: wp(3), marginTop: 2,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  lgpdBoxChecked: { backgroundColor: C.neonGreen },
  lgpdCheck: { color: C.black, fontFamily: B.font, fontWeight: '900', fontSize: fp(2) },
  lgpdText: { flex: 1, fontFamily: B.font, fontSize: fp(1.9), color: C.agedWhite, lineHeight: fp(2.8) },
})
