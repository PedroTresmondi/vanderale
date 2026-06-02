import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { C } from '../theme'

type Mode = 'alpha' | 'numeric'

type Props = {
  value: string
  onChange: (val: string) => void
  maxLength?: number
  mode?: Mode
}

const ROWS_ALPHA = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L'],
  ['Z','X','C','V','B','N','M'],
]

const ROWS_NUM = [
  ['1','2','3'],
  ['4','5','6'],
  ['7','8','9'],
  ['','0','⌫'],
]

export default function VirtualKeyboard({ value, onChange, maxLength = 100, mode = 'alpha' }: Props) {
  const [currentMode, setCurrentMode] = useState<Mode>(mode)

  const press = (key: string) => {
    if (key === '⌫') {
      onChange(value.slice(0, -1))
    } else if (key === 'ESPAÇO') {
      if (value.length < maxLength) onChange(value + ' ')
    } else if (key) {
      if (value.length < maxLength) onChange(value + key)
    }
  }

  if (currentMode === 'numeric') {
    return (
      <View style={styles.container}>
        {ROWS_NUM.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((key, ki) => (
              <TouchableOpacity
                key={ki}
                style={[styles.key, styles.keyNumeric, !key && styles.keyEmpty]}
                onPress={() => press(key)}
                disabled={!key}
                activeOpacity={0.6}
              >
                <Text style={styles.keyText}>{key}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
        {mode === 'alpha' && (
          <TouchableOpacity style={styles.modeBtn} onPress={() => setCurrentMode('alpha')}>
            <Text style={styles.modeBtnText}>ABC</Text>
          </TouchableOpacity>
        )}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {ROWS_ALPHA.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((key, ki) => (
            <TouchableOpacity
              key={ki}
              style={styles.key}
              onPress={() => press(key)}
              activeOpacity={0.6}
            >
              <Text style={styles.keyText}>{key}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
      <View style={styles.row}>
        <TouchableOpacity style={[styles.key, { flex: 2, marginHorizontal: 4 }]} onPress={() => press('ESPAÇO')} activeOpacity={0.6}>
          <Text style={styles.keyText}>ESPAÇO</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.key, { flex: 1, marginHorizontal: 4 }]} onPress={() => press('⌫')} activeOpacity={0.6}>
          <Text style={[styles.keyText, { color: C.danger }]}>⌫</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.modeBtn} onPress={() => setCurrentMode('numeric')}>
        <Text style={styles.modeBtnText}>123</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: C.darkGray,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: C.mediumGray,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 5,
  },
  key: {
    backgroundColor: C.mediumGray,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    borderRadius: 4,
    minWidth: 38,
    height: 44,
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  keyNumeric: {
    minWidth: 80,
    height: 56,
    marginHorizontal: 8,
  },
  keyEmpty: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  keyText: {
    color: C.agedWhite,
    fontFamily: 'monospace',
    fontSize: 13,
    fontWeight: '700',
  },
  modeBtn: {
    backgroundColor: C.neonGreen,
    marginHorizontal: 16,
    marginTop: 4,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 4,
  },
  modeBtnText: {
    color: C.black,
    fontFamily: 'monospace',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 2,
  },
})
