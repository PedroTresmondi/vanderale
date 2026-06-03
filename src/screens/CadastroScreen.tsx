import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { C } from '../theme'
import { wp, hp, fp } from '../scale'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { savePlayer } from '../db/storage'
import { Player } from '../types'

type Props = { telefone: string; email: string; onComplete: (p: Player) => void; onBack: () => void }

export default function CadastroScreen({ telefone, email, onComplete, onBack }: Props) {
  const [nome, setNome] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const go = async () => {
    if (nome.trim().length < 2) { setError('Digite seu nome completo'); return }
    setError(''); setLoading(true)
    try {
      const player: Player = {
        id: Date.now().toString(), nome: nome.trim().toUpperCase(),
        telefone, email, pontuacao: 0, tempo: 0, pares: 0, data: new Date().toISOString(),
      }
      await savePlayer(player)
      onComplete(player)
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
        <Text style={s.phone}>{telefone}  •  {email}</Text>
        <Text style={s.label}>NOME COMPLETO</Text>
        <View style={s.inputBox}>
          <Text style={[s.input, nome.length === 0 && s.placeholder]} numberOfLines={1}>
            {nome.length > 0 ? nome : 'SEU NOME AQUI'}
          </Text>
        </View>
        {error ? <Text style={s.error}>{error}</Text> : null}
      </View>

      {/* teclado + botão juntos na base */}
      <View>
        <VirtualKeyboard value={nome} onChange={setNome} maxLength={40} mode="alpha" />
        <TouchableOpacity
          style={[s.confirmBtn, (loading || nome.trim().length < 2) && s.btnDis]}
          onPress={go} disabled={loading || nome.trim().length < 2}
        >
          {loading ? <ActivityIndicator color={C.black} /> : <Text style={s.confirmTxt}>JOGAR! →</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d1408' },
  top: { flex: 1, justifyContent: 'center', paddingHorizontal: wp(8) },
  back: { color: C.neonGreen, fontFamily: 'monospace', fontSize: fp(2.4), letterSpacing: 2, marginBottom: hp(1) },
  title: { fontFamily: 'monospace', fontWeight: '900', fontSize: fp(5), color: C.neonGreen, letterSpacing: 6, textAlign: 'center' },
  sub: { fontFamily: 'monospace', fontSize: fp(2.2), color: C.agedWhite, textAlign: 'center', marginTop: hp(0.5) },
  phone: { fontFamily: 'monospace', fontSize: fp(2), color: C.textDim, textAlign: 'center', marginTop: hp(0.3), marginBottom: hp(1.5) },
  label: { fontFamily: 'monospace', fontSize: fp(2), color: C.textDim, letterSpacing: 3, marginBottom: hp(0.8) },
  inputBox: { borderBottomWidth: 2, borderBottomColor: C.neonGreen, paddingVertical: hp(1) },
  input: { fontFamily: 'monospace', fontSize: fp(4.5), color: C.agedWhite, letterSpacing: 2, textAlign: 'center', fontWeight: '700' },
  placeholder: { color: C.textDim, fontSize: fp(3), fontWeight: '400' },
  error: { color: C.danger, fontFamily: 'monospace', fontSize: fp(2), textAlign: 'center', marginTop: hp(0.5) },
  kbWrap: { flex: 0 },
  confirmBtn: { backgroundColor: C.neonGreen, margin: wp(6), padding: hp(2), alignItems: 'center' },
  btnDis: { opacity: 0.35 },
  confirmTxt: { color: C.black, fontFamily: 'monospace', fontWeight: '900', fontSize: fp(3), letterSpacing: 4 },
})
