import { StatusBar } from 'expo-status-bar'
import React, { useState } from 'react'
import { useAppFonts } from './src/hooks/useAppFonts'
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native'
import { R } from './src/theme'
import { Cadastro, Partida, Screen } from './src/types'
import ScreenTransition from './src/components/ScreenTransition'

import IdleScreen from './src/screens/IdleScreen'
import LoginScreen from './src/screens/LoginScreen'
import JogoScreen from './src/screens/JogoScreen'
import PremiacaoScreen from './src/screens/PremiacaoScreen'
import DashboardScreen from './src/screens/DashboardScreen'

export default function App() {
  const [fontsLoaded] = useAppFonts()

  const [screen, setScreen] = useState<Screen>('idle')
  const [cadastro, setCadastro] = useState<Cadastro | null>(null)
  const [partida, setPartida] = useState<Partida | null>(null)
  const { width, height } = useWindowDimensions()

  const rootSize = Platform.OS === 'web' ? ({ width: '100%', height: '100%' } as any) : { width, height }
  const screenWrap = Platform.OS === 'web' ? styles.screenWeb : styles.screenNative

  const renderScreen = () => {
    switch (screen) {
      case 'idle':
        return (
          <IdleScreen onStart={() => setScreen('login')} onAdmin={() => setScreen('dashboard')} />
        )
      case 'login':
        return (
          <LoginScreen
            onExistingCadastro={c => {
              setCadastro(c)
              setScreen('jogo')
            }}
            onCadastro={() => {}}
            onNewCadastro={() => {}}
            onBack={() => setScreen('idle')}
          />
        )
      case 'jogo':
        return cadastro ? (
          <JogoScreen
            cadastro={cadastro}
            onFinish={p => {
              setPartida(p)
              setScreen('premiacao')
            }}
          />
        ) : null
      case 'premiacao':
        return cadastro && partida ? (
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
        ) : null
      case 'dashboard':
        return <DashboardScreen onClose={() => setScreen('idle')} />
      default:
        return null
    }
  }

  if (!fontsLoaded) {
    return <View style={[styles.root, rootSize]} />
  }

  return (
    <View style={[styles.root, rootSize]}>
      <StatusBar style="light" />
      <ScreenTransition screenKey={screen} style={screenWrap}>
        {renderScreen()}
      </ScreenTransition>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: R.dark },
  screenWeb: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  screenNative: { flex: 1 },
})
