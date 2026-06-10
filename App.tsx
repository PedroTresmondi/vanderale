import { StatusBar } from 'expo-status-bar'
import React, { useState, useEffect } from 'react'
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native'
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
  const { width, height } = useWindowDimensions()

  // Garante que html/body/root preencham 100% do viewport no browser; carrega fontes customizadas
  useEffect(() => {
    if (Platform.OS === 'web') {
      const el = document.documentElement
      const bd = document.body
      ;[el, bd].forEach(node => {
        node.style.width    = '100%'
        node.style.height   = '100%'
        node.style.overflow = 'hidden'
        node.style.margin   = '0'
        node.style.padding  = '0'
        node.style.background = '#0a0a0a'
      })
      const root = document.getElementById('root')
      if (root) {
        root.style.width    = '100%'
        root.style.height   = '100%'
        root.style.overflow = 'hidden'
      }

      // Carrega fontes customizadas via @font-face
      const style = document.createElement('style')
      style.textContent = `
        @font-face {
          font-family: 'Anton';
          src: url('./assets/fonts/Anton.ttf') format('truetype');
        }
        @font-face {
          font-family: 'JustAnotherHand';
          src: url('./assets/fonts/JustAnotherHand.ttf') format('truetype');
        }
        @font-face {
          font-family: 'PlayfairDisplay';
          src: url('./assets/fonts/PlayfairDisplay.ttf') format('truetype');
        }
      `
      document.head.appendChild(style)
    }
  }, [])

  // No web usa 100% do viewport via CSS; no nativo usa as dimensões da janela
  const rootSize = Platform.OS === 'web'
    ? ({ width: '100%', height: '100%' } as any)
    : { width, height }

  return (
    <View style={[styles.root, rootSize]}>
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
