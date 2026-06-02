import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { C } from '../theme'
import VirtualKeyboard from '../components/VirtualKeyboard'
import { getPlayers } from '../db/storage'
import { Player } from '../types'

type Props = {
  onExistingPlayer: (player: Player) => void
  onNewPlayer: (telefone: string) => void
  onBack: () => void
}

export default function LoginScreen({ onExistingPlayer, onNewPlayer, onBack }: Props) {
  const [telefone, setTelefone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async () => {
    if (telefone.length < 8) {
      setError('Digite seu telefone (mínimo 8 dígitos)')
      return
    }
    setError('')
    setLoading(true)
    try {
      const players = await getPlayers()
      const existing = players.find(p => p.telefone === telefone)
      if (existing) {
        onExistingPlayer(existing)
      } else {
        onNewPlayer(telefone)
      }
    } finally {
      setLoading(false)
    }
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

      <View style={styles.header}>
        <Text style={styles.title}>IDENTIFICAÇÃO</Text>
        <Text style={styles.subtitle}>Digite seu telefone para jogar</Text>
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
          : <Text style={styles.confirmBtnText}>CONFIRMAR →</Text>
        }
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.black },
  backBtn: { padding: 20 },
  backText: { color: C.neonGreen, fontFamily: 'monospace', fontSize: 14, letterSpacing: 2 },
  header: { alignItems: 'center', paddingVertical: 28 },
  title: {
    fontSize: 26,
    fontFamily: 'monospace',
    fontWeight: '900',
    color: C.neonGreen,
    letterSpacing: 6,
  },
  subtitle: { color: C.agedWhite, fontFamily: 'monospace', fontSize: 13, marginTop: 8, letterSpacing: 1 },
  inputArea: { paddingHorizontal: 40, marginBottom: 24 },
  inputLabel: { color: C.textDim, fontFamily: 'monospace', fontSize: 11, letterSpacing: 3, marginBottom: 10 },
  inputBox: { borderBottomWidth: 2, borderBottomColor: C.neonGreen, paddingVertical: 12 },
  inputValue: { color: C.agedWhite, fontFamily: 'monospace', fontSize: 28, letterSpacing: 4, textAlign: 'center' },
  placeholder: { color: C.textDim, fontSize: 20 },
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
