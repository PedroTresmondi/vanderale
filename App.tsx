import { StatusBar } from 'expo-status-bar'
import React, { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { C } from './src/theme'
import { Cadastro, Partida, Screen } from './src/types'

import IdleScreen      from './src/screens/IdleScreen'
import LoginScreen     from './src/screens/LoginScreen'
import CadastroScreen  from './src/screens/CadastroScreen'
import JogoScreen      from './src/screens/JogoScreen'
import PremiacaoScreen from './src/screens/PremiacaoScreen'
import DashboardScreen from './src/screens/DashboardScreen'

export default function App() {
  const [screen,   setScreen]   = useState<Screen>('idle')
  const [cadastro, setCadastro] = useState<Cadastro | null>(null)
  const [partida,  setPartida]  = useState<Partida  | null>(null)
  const [telefone, setTelefone] = useState('')

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor={C.black} />

      {screen === 'idle' && (
        <IdleScreen
          onStart={() => setScreen('login')}
          onAdmin={() => setScreen('dashboard')}
        />
      )}

      {screen === 'login' && (
        <LoginScreen
          onExistingCadastro={c => {
            setCadastro(c)
            setScreen('jogo')
          }}
          onNewCadastro={tel => {
            setTelefone(tel)
            setScreen('cadastro')
          }}
          onBack={() => setScreen('idle')}
        />
      )}

      {screen === 'cadastro' && (
        <CadastroScreen
          telefone={telefone}
          onComplete={c => {
            setCadastro(c)
            setScreen('jogo')
          }}
          onBack={() => setScreen('login')}
        />
      )}

      {screen === 'jogo' && cadastro && (
        <JogoScreen
          cadastro={cadastro}
          onFinish={p => {
            setPartida(p)
            setScreen('premiacao')
          }}
        />
      )}

      {screen === 'premiacao' && cadastro && partida && (
        <PremiacaoScreen
          cadastro={cadastro}
          partida={partida}
          onPlayAgain={() => setScreen('jogo')}
          onHome={() => {
            setCadastro(null)
            setPartida(null)
            setScreen('idle')
          }}
        />
      )}

      {screen === 'dashboard' && (
        <DashboardScreen onClose={() => setScreen('idle')} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.black },
})
