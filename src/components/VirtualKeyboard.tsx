import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { C } from '../theme'
import { hp, fp } from '../scale'
import { FONTS } from '../fonts'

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
    paddingVertical: hp(0.8),
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: C.mediumGray,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: hp(0.6),
  },
  key: {
    backgroundColor: C.mediumGray,
    borderWidth: 1,
    borderColor: '#3a3a3a',
    borderRadius: 4,
    minWidth: fp(5.5),
    height: hp(5.5),
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  keyNumeric: {
    minWidth: fp(18),
    height: hp(7),
    marginHorizontal: fp(2),
  },
  keyEmpty: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  keyText: {
    color: C.agedWhite,
    fontFamily: FONTS.subtitle,
    fontSize: fp(2.5),
    fontWeight: '700',
  },
  modeBtn: {
    backgroundColor: C.neonGreen,
    marginHorizontal: fp(4),
    marginTop: hp(0.5),
    paddingVertical: hp(0.8),
    alignItems: 'center',
    borderRadius: 4,
  },
  modeBtnText: {
    color: C.black,
    fontFamily: FONTS.title,
    fontWeight: '900',
    fontSize: fp(2.2),
    letterSpacing: 2,
  },
})
