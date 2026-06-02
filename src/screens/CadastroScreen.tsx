import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { C } from '../theme'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { savePlayer } from '../db/storage'
import { Player } from '../types'

type Props = {
  telefone: string
  onComplete: (player: Player) => void
  onBack: () => void
}

export default function CadastroScreen({ telefone, onComplete, onBack }: Props) {
  const [nome, setNome] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async () => {
    if (nome.trim().length < 2) {
      setError('Digite seu nome completo')
      return
    }
    setError('')
    setLoading(true)
    try {
      const player: Player = {
        id: Date.now().toString(),
        nome: nome.trim().toUpperCase(),
        telefone,
        pontuacao: 0,
        tempo: 0,
        pares: 0,
        data: new Date().toISOString(),
      }
      await savePlayer(player)
      onComplete(player)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Text style={styles.backText}>← VOLTAR</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>CADASTRO</Text>
        <Text style={styles.subtitle}>Como devemos te chamar?</Text>
        <Text style={styles.phone}>{telefone}</Text>
      </View>

      <View style={styles.inputArea}>
        <Text style={styles.inputLabel}>NOME COMPLETO</Text>
        <View style={styles.inputBox}>
          <Text style={[styles.inputValue, nome.length === 0 && styles.placeholder]} numberOfLines={1}>
            {nome.length > 0 ? nome : 'SEU NOME AQUI'}
          </Text>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      <VirtualKeyboard value={nome} onChange={setNome} maxLength={40} mode="alpha" />

      <TouchableOpacity
        style={[styles.confirmBtn, (loading || nome.trim().length < 2) && styles.btnDisabled]}
        onPress={handleConfirm}
        disabled={loading || nome.trim().length < 2}
      >
        {loading
          ? <ActivityIndicator color={C.black} />
          : <Text style={styles.confirmBtnText}>JOGAR! →</Text>
        }
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.black },
  backBtn: { padding: 20 },
  backText: { color: C.neonGreen, fontFamily: 'monospace', fontSize: 14, letterSpacing: 2 },
  header: { alignItems: 'center', paddingVertical: 24 },
  title: {
    fontSize: 26,
    fontFamily: 'monospace',
    fontWeight: '900',
    color: C.neonGreen,
    letterSpacing: 6,
  },
  subtitle: { color: C.agedWhite, fontFamily: 'monospace', fontSize: 13, marginTop: 8, letterSpacing: 1 },
  phone: { color: C.textDim, fontFamily: 'monospace', fontSize: 12, marginTop: 4, letterSpacing: 2 },
  inputArea: { paddingHorizontal: 40, marginBottom: 16 },
  inputLabel: { color: C.textDim, fontFamily: 'monospace', fontSize: 11, letterSpacing: 3, marginBottom: 10 },
  inputBox: { borderBottomWidth: 2, borderBottomColor: C.neonGreen, paddingVertical: 12 },
  inputValue: {
    color: C.agedWhite,
    fontFamily: 'monospace',
    fontSize: 24,
    letterSpacing: 2,
    textAlign: 'center',
    fontWeight: '700',
  },
  placeholder: { color: C.textDim, fontSize: 16, fontWeight: '400' },
  error: { color: C.danger, fontFamily: 'monospace', fontSize: 12, marginTop: 8, textAlign: 'center' },
  confirmBtn: {
    backgroundColor: C.neonGreen,
    margin: 24,
    padding: 20,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.35 },
  confirmBtnText: {
    color: C.black,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 18,
    letterSpacing: 4,
  },
})
