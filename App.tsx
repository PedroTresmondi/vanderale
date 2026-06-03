import { StatusBar } from 'expo-status-bar'
import React, { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { C } from './src/theme'
import { Player, Screen } from './src/types'

import IdleScreen from './src/screens/IdleScreen'
import LoginScreen from './src/screens/LoginScreen'
import CadastroScreen from './src/screens/CadastroScreen'
import JogoScreen from './src/screens/JogoScreen'
import PremiacaoScreen from './src/screens/PremiacaoScreen'
import DashboardScreen from './src/screens/DashboardScreen'

export default function App() {
  const [screen, setScreen] = useState<Screen>('idle')
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null)
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')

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
          onExistingPlayer={player => {
            setCurrentPlayer(player)
            setScreen('jogo')
          }}
          onNewPlayer={(tel, em) => {
            setTelefone(tel)
            setEmail(em)
            setScreen('cadastro')
          }}
          onBack={() => setScreen('idle')}
        />
      )}

      {screen === 'cadastro' && (
        <CadastroScreen
          telefone={telefone}
          email={email}
          onComplete={player => {
            setCurrentPlayer(player)
            setScreen('jogo')
          }}
          onBack={() => setScreen('login')}
        />
      )}

      {screen === 'jogo' && currentPlayer && (
        <JogoScreen
          player={currentPlayer}
          onFinish={player => {
            setCurrentPlayer(player)
            setScreen('premiacao')
          }}
        />
      )}

      {screen === 'premiacao' && currentPlayer && (
        <PremiacaoScreen
          player={currentPlayer}
          onPlayAgain={() => setScreen('jogo')}
          onHome={() => {
            setCurrentPlayer(null)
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
  root: {
    flex: 1,
    backgroundColor: C.black,
  },
})
