import React, { useState, useEffect, useCallback } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  TextInput, Alert, Platform,
} from 'react-native'
import { C } from '../theme'
import { FONTS } from '../fonts'
import VirtualKeyboard from '../components/VirtualKeyboard'
import {
  getPartidasComCadastro, getCadastros, getPremios, savePremios,
  getConfig, saveConfig, exportCSV, getResgates,
  saveCadastro, savePartida, saveResgate,
  getSessoes, getSessaoAtiva, novaSessao, getRankingDaSessao,
  dataHoraLocal, dataParaArquivo,
} from '../db/storage'
import { Cadastro, Partida, Premio, Configuracao, Resgate, Sessao } from '../types'

type Tab = 'ranking' | 'premios' | 'resgates' | 'dados' | 'config'

type Props = {
  onClose: () => void
}

// PIN screen shown first
function PinScreen({ onUnlock, onCancel }: { onUnlock: () => void; onCancel: () => void }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)

  const tryPin = async () => {
    const { getConfig } = await import('../db/storage')
    const cfg = await getConfig()
    if (pin === cfg.pinAdmin) {
      onUnlock()
    } else {
      setError(true)
      setPin('')
      setTimeout(() => setError(false), 1500)
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={onCancel}>
        <Text style={styles.backText}>← CANCELAR</Text>
      </TouchableOpacity>
      <View style={styles.pinHeader}>
        <Text style={styles.pinTitle}>ADMIN</Text>
        <Text style={styles.pinSubtitle}>Digite o PIN de acesso</Text>
      </View>
      <View style={styles.pinDisplay}>
        {[0,1,2,3].map(i => (
          <View key={i} style={[styles.pinDot, pin.length > i && styles.pinDotFilled, error && styles.pinDotError]} />
        ))}
      </View>
      {error && <Text style={styles.pinError}>PIN incorreto</Text>}
      <VirtualKeyboard value={pin} onChange={v => { setPin(v); setError(false) }} maxLength={4} mode="numeric" />
      <TouchableOpacity
        style={[styles.confirmBtn, pin.length < 4 && styles.btnDisabled]}
        onPress={tryPin}
        disabled={pin.length < 4}
      >
        <Text style={styles.confirmBtnText}>ENTRAR</Text>
      </TouchableOpacity>
    </View>
  )
}

export default function DashboardScreen({ onClose }: Props) {
  const [unlocked, setUnlocked] = useState(false)
  const [tab, setTab] = useState<Tab>('ranking')
  const [horaAtual, setHoraAtual] = useState(() => dataHoraLocal())

  useEffect(() => {
    const iv = setInterval(() => setHoraAtual(dataHoraLocal()), 10000)
    return () => clearInterval(iv)
  }, [])
  const [partidas, setPartidas] = useState<(ReturnType<typeof getPartidasComCadastro> extends Promise<infer T> ? T : never)>([])
  const [premios,  setPremios]  = useState<Premio[]>([])
  const [resgates, setResgates] = useState<Resgate[]>([])
  const [config,   setConfig]   = useState<Configuracao | null>(null)
  const [sessoes,  setSessoes]  = useState<Sessao[]>([])
  const [sessaoVista, setSessaoVista] = useState<string | null>(null)   // null = ativa
  const [rankHistorico, setRankHistorico] = useState<(Partida & { nome: string })[]>([])

  const load = useCallback(async () => {
    const [pts, pr, rsg, cfg, sess] = await Promise.all([
      getPartidasComCadastro(), getPremios(), getResgates(), getConfig(), getSessoes(),
    ])
    setPartidas(pts.sort((a, b) => b.pontuacao - a.pontuacao))
    setPremios(pr)
    setResgates(rsg)
    setConfig(cfg)
    setSessoes(sess.slice().reverse())  // mais recente primeiro
  }, [])

  useEffect(() => { if (unlocked) load() }, [unlocked])

  const notify = (msg: string) => {
    if (Platform.OS === 'web') (window as any).alert(msg)
    else Alert.alert('Salvo!', msg)
  }

  const handleSaveConfig = async () => {
    if (!config) return
    await saveConfig(config)
    notify('Configurações atualizadas.')
  }

  const handleSavePremios = async () => {
    await savePremios(premios)
    notify('Prêmios atualizados.')
  }

  const handleExport = async () => {
    const csv = await exportCSV()
    if (Platform.OS === 'web') {
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `vanderale-${new Date().toISOString().slice(0,10)}.csv`
      a.click()
    } else {
      Alert.alert('CSV', csv.slice(0, 300) + '\n...')
    }
  }

  // ── Export / Import JSON por entidade ─────────────────────────────────────
  const downloadJSON = (filename: string, data: unknown) => {
    if (Platform.OS !== 'web') { notify('Export JSON só disponível no web.'); return }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const importJSON = (onLoad: (data: unknown) => void) => {
    if (Platform.OS !== 'web') { notify('Import JSON só disponível no web.'); return }
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = ev => {
        try {
          const parsed = JSON.parse(ev.target?.result as string)
          onLoad(parsed)
        } catch { notify('JSON inválido.') }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const handleNovoRanking = () => {
    const doReset = async () => {
      await novaSessao()
      await load()
      setSessaoVista(null)
      notify('Novo ranking iniciado!')
    }
    if (Platform.OS === 'web') {
      if ((window as any).confirm('Iniciar novo ranking? O ranking atual será arquivado.')) doReset()
    } else {
      Alert.alert('Novo Ranking', 'O ranking atual será arquivado e um novo será iniciado.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Confirmar', onPress: doReset },
      ])
    }
  }

  const handleVerSessao = async (sessaoId: string) => {
    const rank = await getRankingDaSessao(sessaoId, 9999)
    setRankHistorico(rank)
    setSessaoVista(sessaoId)
  }

  const stamp = () => dataParaArquivo()
  const handleExportCadastros = async () => downloadJSON(`cadastros_${stamp()}.json`, await getCadastros())
  const handleExportPartidas  = async () => downloadJSON(`partidas_${stamp()}.json`,  await getPartidasComCadastro())
  const handleExportResgates  = async () => downloadJSON(`resgates_${stamp()}.json`,  await getResgates())
  const handleExportPremios   = async () => downloadJSON(`premios_${stamp()}.json`,   await getPremios())
  const handleExportConfig    = async () => downloadJSON(`config_${stamp()}.json`,    await getConfig())

  const handleImportCadastros = () => importJSON(async data => {
    for (const c of data as Cadastro[]) await saveCadastro(c)
    await load(); notify(`${(data as Cadastro[]).length} cadastros importados.`)
  })
  const handleImportPartidas = () => importJSON(async data => {
    for (const p of data as Partida[]) await savePartida(p)
    await load(); notify(`${(data as Partida[]).length} partidas importadas.`)
  })
  const handleImportResgates = () => importJSON(async data => {
    for (const r of data as Resgate[]) await saveResgate(r)
    await load(); notify(`${(data as Resgate[]).length} resgates importados.`)
  })
  const handleImportPremios = () => importJSON(async data => {
    await savePremios(data as Premio[])
    await load(); notify('Prêmios importados.')
  })

  if (!unlocked) {
    return <PinScreen onUnlock={() => setUnlocked(true)} onCancel={onClose} />
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>DASHBOARD</Text>
        <Text style={styles.topClock}>🕐 {horaAtual}</Text>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeBtn}>✕ FECHAR</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        {(['ranking','premios','resgates','dados','config'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'ranking' ? 'RANKING' : t === 'premios' ? 'PRÊMIOS' : t === 'resgates' ? 'RESGATES' : t === 'dados' ? 'DADOS' : 'CONFIG'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 32 }}>
        {tab === 'ranking' && (
          <>
            {/* ── Sessão sendo exibida ── */}
            {sessaoVista ? (
              <>
                <View style={styles.sectionHeader}>
                  <TouchableOpacity onPress={() => setSessaoVista(null)}>
                    <Text style={styles.exportBtn}>← VOLTAR</Text>
                  </TouchableOpacity>
                  <Text style={styles.sessaoNome}>
                    {sessoes.find(s => s.id === sessaoVista)?.nome}
                  </Text>
                </View>
                {rankHistorico.length === 0
                  ? <Text style={styles.emptyText}>Sem partidas nesta sessão.</Text>
                  : rankHistorico.map((p, i) => (
                    <View key={p.id} style={styles.rankRow}>
                      <Text style={[styles.rankPos, i < 3 && { color: C.neonGreen }]}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`}
                      </Text>
                      <View style={styles.rankInfo}>
                        <Text style={styles.rankName}>{p.nome}</Text>
                        <Text style={styles.rankSub}>{p.pares}/6 pares · {p.tempo}s</Text>
                      </View>
                      <Text style={styles.rankScore}>{p.pontuacao}</Text>
                    </View>
                  ))
                }
              </>
            ) : (
              <>
                {/* ── Ranking ativo ── */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    RANKING ATUAL ({partidas.filter(p => {
                      const ativa = sessoes.find(s => !s.dataFim)
                      return ativa ? p.sessaoId === ativa.id : true
                    }).length} partidas)
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity onPress={handleExport}>
                      <Text style={styles.exportBtn}>↓ CSV</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleNovoRanking}>
                      <Text style={[styles.exportBtn, { color: C.warning }]}>⟳ NOVO</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                {partidas.filter(p => {
                  const ativa = sessoes.find(s => !s.dataFim)
                  return ativa ? p.sessaoId === ativa.id : true
                }).length === 0
                  ? <Text style={styles.emptyText}>Nenhum jogo registrado ainda.</Text>
                  : partidas.filter(p => {
                      const ativa = sessoes.find(s => !s.dataFim)
                      return ativa ? p.sessaoId === ativa.id : true
                    }).slice(0, 50).map((p, i) => (
                    <View key={p.id} style={styles.rankRow}>
                      <Text style={[styles.rankPos, i < 3 && { color: C.neonGreen }]}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`}
                      </Text>
                      <View style={styles.rankInfo}>
                        <Text style={styles.rankName}>{p.nome}</Text>
                        <Text style={styles.rankSub}>{p.pares}/6 pares · {p.tempo}s · {new Date(p.data).toLocaleDateString('pt-BR')}</Text>
                      </View>
                      <Text style={styles.rankScore}>{p.pontuacao}</Text>
                    </View>
                  ))
                }

                {/* ── Rankings históricos ── */}
                {sessoes.filter(s => s.dataFim).length > 0 && (
                  <>
                    <View style={[styles.cfgDivider, { marginTop: 24 }]} />
                    <Text style={styles.sectionTitle}>RANKINGS ANTERIORES</Text>
                    {sessoes.filter(s => s.dataFim).map(s => (
                      <TouchableOpacity
                        key={s.id}
                        style={styles.sessaoRow}
                        onPress={() => handleVerSessao(s.id)}
                      >
                        <View style={styles.rankInfo}>
                          <Text style={styles.rankName}>{s.nome}</Text>
                          <Text style={styles.rankSub}>
                            {new Date(s.dataInicio).toLocaleString('pt-BR')} →{' '}
                            {new Date(s.dataFim!).toLocaleString('pt-BR')}
                          </Text>
                        </View>
                        <Text style={styles.exportBtn}>ver →</Text>
                      </TouchableOpacity>
                    ))}
                  </>
                )}
              </>
            )}
          </>
        )}

        {tab === 'resgates' && (
          <>
            <Text style={styles.sectionTitle}>RESGATES ({resgates.length})</Text>
            {resgates.length === 0 && (
              <Text style={styles.emptyText}>Nenhum prêmio resgatado ainda.</Text>
            )}
            {resgates.slice().reverse().map(r => (
              <View key={r.id} style={styles.rankRow}>
                <View style={styles.rankInfo}>
                  <Text style={styles.rankName}>{r.premioNome}</Text>
                  <Text style={styles.rankSub}>{r.pontuacao} pts · {new Date(r.data).toLocaleString('pt-BR')}</Text>
                </View>
                <View style={[styles.statusBadge, r.status === 'resgatado' && styles.statusDone]}>
                  <Text style={styles.statusText}>{r.status.toUpperCase()}</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {tab === 'premios' && (
          <>
            {/* cabeçalho com botão + */}
            <View style={styles.premiosHeader}>
              <Text style={styles.sectionTitle}>FAIXAS DE PRÊMIOS</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => {
                  const novo = {
                    id: Date.now().toString(),
                    nome: 'Novo Prêmio',
                    descricao: 'Descrição do prêmio',
                    faixaMin: 0,
                    faixaMax: 9999,
                    estoque: 10,
                  }
                  setPremios([...premios, novo])
                }}
              >
                <Text style={styles.addBtnText}>＋ ADICIONAR</Text>
              </TouchableOpacity>
            </View>

            {premios.map((pr, i) => (
              <View key={pr.id} style={styles.premioRow}>
                {/* header do card: número + botão excluir */}
                <View style={styles.premioCardHeader}>
                  <Text style={styles.premioCardNum}>PRÊMIO {i + 1}</Text>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => {
                      const doDelete = () => setPremios(prev => prev.filter((_, idx) => idx !== i))
                      if (Platform.OS === 'web') {
                        // Alert.alert não suporta callbacks no web — usa confirm nativo do browser
                        if ((window as any).confirm(`Remover "${pr.nome}"?`)) doDelete()
                      } else {
                        Alert.alert('Excluir prêmio', `Remover "${pr.nome}"?`, [
                          { text: 'Cancelar', style: 'cancel' },
                          { text: 'Excluir', style: 'destructive', onPress: doDelete },
                        ])
                      }
                    }}
                  >
                    <Text style={styles.deleteBtnText}>✕ EXCLUIR</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.premioInputRow}>
                  <Text style={styles.premioLabel}>NOME</Text>
                  <TextInput
                    style={styles.premioInput}
                    value={pr.nome}
                    onChangeText={v => {
                      const next = [...premios]; next[i] = { ...next[i], nome: v }; setPremios(next)
                    }}
                    placeholderTextColor={C.textDim}
                  />
                </View>
                <View style={styles.premioInputRow}>
                  <Text style={styles.premioLabel}>DESCRIÇÃO</Text>
                  <TextInput
                    style={styles.premioInput}
                    value={pr.descricao}
                    onChangeText={v => {
                      const next = [...premios]; next[i] = { ...next[i], descricao: v }; setPremios(next)
                    }}
                    placeholderTextColor={C.textDim}
                  />
                </View>
                <View style={styles.premioRangeRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.premioLabel}>MIN PTS</Text>
                    <TextInput
                      style={styles.premioInputSmall}
                      value={String(pr.faixaMin)}
                      keyboardType="numeric"
                      onChangeText={v => {
                        const next = [...premios]; next[i] = { ...next[i], faixaMin: parseInt(v) || 0 }; setPremios(next)
                      }}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.premioLabel}>MAX PTS</Text>
                    <TextInput
                      style={styles.premioInputSmall}
                      value={String(pr.faixaMax)}
                      keyboardType="numeric"
                      onChangeText={v => {
                        const next = [...premios]; next[i] = { ...next[i], faixaMax: parseInt(v) || 9999 }; setPremios(next)
                      }}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.premioLabel}>ESTOQUE</Text>
                    <TextInput
                      style={styles.premioInputSmall}
                      value={String(pr.estoque)}
                      keyboardType="numeric"
                      onChangeText={v => {
                        const next = [...premios]; next[i] = { ...next[i], estoque: parseInt(v) || 0 }; setPremios(next)
                      }}
                    />
                  </View>
                </View>
              </View>
            ))}

            {premios.length === 0 && (
              <Text style={styles.emptyText}>Nenhum prêmio cadastrado. Clique em + ADICIONAR.</Text>
            )}

            <TouchableOpacity style={styles.saveBtn} onPress={handleSavePremios}>
              <Text style={styles.saveBtnText}>SALVAR PRÊMIOS</Text>
            </TouchableOpacity>
          </>
        )}

        {tab === 'dados' && (
          <>
            <Text style={styles.sectionTitle}>EXPORTAR JSON</Text>
            <Text style={styles.dadosNote}>Baixa o arquivo para visualizar ou editar fora do app.</Text>

            {[
              { label: '📋  cadastros.json',  onPress: handleExportCadastros },
              { label: '🎮  partidas.json',   onPress: handleExportPartidas  },
              { label: '🎁  resgates.json',   onPress: handleExportResgates  },
              { label: '🏆  premios.json',    onPress: handleExportPremios   },
              { label: '⚙️   config.json',    onPress: handleExportConfig    },
            ].map(item => (
              <TouchableOpacity key={item.label} style={styles.dadosBtn} onPress={item.onPress}>
                <Text style={styles.dadosBtnText}>{item.label}</Text>
                <Text style={styles.dadosBtnIcon}>↓</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.cfgDivider} />
            <Text style={styles.sectionTitle}>IMPORTAR JSON</Text>
            <Text style={styles.dadosNote}>Seleciona um arquivo .json para restaurar os dados. Os registros existentes são mantidos.</Text>

            {[
              { label: '📋  cadastros.json',  onPress: handleImportCadastros },
              { label: '🎮  partidas.json',   onPress: handleImportPartidas  },
              { label: '🎁  resgates.json',   onPress: handleImportResgates  },
              { label: '🏆  premios.json',    onPress: handleImportPremios   },
            ].map(item => (
              <TouchableOpacity key={item.label} style={[styles.dadosBtn, styles.dadosBtnImport]} onPress={item.onPress}>
                <Text style={styles.dadosBtnText}>{item.label}</Text>
                <Text style={styles.dadosBtnIcon}>↑</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.cfgDivider} />
            <TouchableOpacity style={styles.saveBtn} onPress={handleExport}>
              <Text style={styles.saveBtnText}>↓ EXPORTAR TUDO EM CSV</Text>
            </TouchableOpacity>
          </>
        )}

        {tab === 'config' && config && (
          <>
            <Text style={styles.sectionTitle}>CONFIGURAÇÕES DO JOGO</Text>

            <View style={styles.cfgRow}>
              <Text style={styles.cfgLabel}>Pontos por par encontrado</Text>
              <TextInput
                style={styles.cfgInput}
                value={String(config.pontosPorPar)}
                keyboardType="numeric"
                onChangeText={v => setConfig({ ...config, pontosPorPar: parseInt(v) || 100 })}
              />
            </View>
            <View style={styles.cfgRow}>
              <Text style={styles.cfgLabel}>Tempo máximo (segundos)</Text>
              <TextInput
                style={styles.cfgInput}
                value={String(config.tempoMaximo)}
                keyboardType="numeric"
                onChangeText={v => setConfig({ ...config, tempoMaximo: parseInt(v) || 120 })}
              />
            </View>
            <View style={styles.cfgRow}>
              <Text style={styles.cfgLabel}>Preview inicial das cartas (segundos)</Text>
              <TextInput
                style={styles.cfgInput}
                value={String(config.previewTime ?? 5)}
                keyboardType="numeric"
                onChangeText={v => setConfig({ ...config, previewTime: parseInt(v) || 5 })}
              />
            </View>
            <View style={styles.cfgRow}>
              <Text style={styles.cfgLabel}>Bônus máximo de tempo</Text>
              <TextInput
                style={styles.cfgInput}
                value={String(config.bonusTempo)}
                keyboardType="numeric"
                onChangeText={v => setConfig({ ...config, bonusTempo: parseInt(v) || 200 })}
              />
            </View>
            <View style={styles.cfgRow}>
              <Text style={styles.cfgLabel}>Tempo do pop-up informativo (segundos)</Text>
              <TextInput
                style={styles.cfgInput}
                value={String(config.tempoInformativo ?? 8)}
                keyboardType="numeric"
                onChangeText={v => setConfig({ ...config, tempoInformativo: parseInt(v) || 8 })}
              />
            </View>
            <View style={styles.cfgRow}>
              <Text style={styles.cfgLabel}>PIN Admin</Text>
              <TextInput
                style={styles.cfgInput}
                value={config.pinAdmin}
                keyboardType="numeric"
                secureTextEntry
                maxLength={6}
                onChangeText={v => setConfig({ ...config, pinAdmin: v })}
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveConfig}>
              <Text style={styles.saveBtnText}>SALVAR CONFIGURAÇÕES</Text>
            </TouchableOpacity>

            <View style={styles.cfgDivider} />
            <Text style={styles.cfgNote}>
              Score máximo possível: {config.pontosPorPar * 6 + config.bonusTempo} pts
              {'\n'}(6 pares × {config.pontosPorPar} + bônus tempo {config.bonusTempo})
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.black },
  backBtn: { padding: 20 },
  backText: { color: C.neonGreen, fontFamily: FONTS.body, fontSize: 13, letterSpacing: 2 },
  pinHeader: { alignItems: 'center', paddingVertical: 32 },
  pinTitle: { color: C.neonGreen, fontFamily: FONTS.title, fontWeight: '900', fontSize: 28, letterSpacing: 8 },
  pinSubtitle: { color: C.agedWhite, fontFamily: FONTS.body, fontSize: 13, marginTop: 8 },
  pinDisplay: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginBottom: 16 },
  pinDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: C.neonGreen },
  pinDotFilled: { backgroundColor: C.neonGreen },
  pinDotError: { borderColor: C.danger, backgroundColor: C.danger },
  pinError: { color: C.danger, fontFamily: FONTS.body, fontSize: 12, textAlign: 'center', marginBottom: 8 },
  confirmBtn: { backgroundColor: C.neonGreen, margin: 24, padding: 18, alignItems: 'center' },
  btnDisabled: { opacity: 0.35 },
  confirmBtnText: { color: C.black, fontFamily: FONTS.body, fontWeight: '900', fontSize: 16, letterSpacing: 4 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: C.darkGray,
  },
  topTitle: { color: C.neonGreen, fontFamily: FONTS.title, fontWeight: '900', fontSize: 18, letterSpacing: 6 },
  topClock: { color: C.textDim, fontFamily: FONTS.body, fontSize: 11, letterSpacing: 1, flex: 1, textAlign: 'center' },
  closeBtn: { color: C.textDim, fontFamily: FONTS.body, fontSize: 13, letterSpacing: 2 },

  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.darkGray },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: C.neonGreen },
  tabText: { color: C.textDim, fontFamily: FONTS.body, fontSize: 11, letterSpacing: 2 },
  tabTextActive: { color: C.neonGreen },

  content: { flex: 1, padding: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { color: C.agedWhite, fontFamily: FONTS.title, fontWeight: '900', fontSize: 13, letterSpacing: 3, marginBottom: 16 },
  exportBtn: { color: C.neonGreen, fontFamily: FONTS.body, fontSize: 12, letterSpacing: 2 },

  emptyText: { color: C.textDim, fontFamily: FONTS.body, fontSize: 13, textAlign: 'center', marginTop: 32 },
  rankRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.darkGray },
  rankPos: { color: C.textDim, fontFamily: FONTS.body, fontSize: 14, minWidth: 36 },
  rankInfo: { flex: 1 },
  rankName: { color: C.agedWhite, fontFamily: FONTS.body, fontWeight: '700', fontSize: 13 },
  rankSub: { color: C.textDim, fontFamily: FONTS.body, fontSize: 10, marginTop: 2 },
  rankScore: { color: C.neonGreen, fontFamily: FONTS.body, fontWeight: '900', fontSize: 16 },

  /* header da seção prêmios */
  premiosHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  addBtn: {
    backgroundColor: C.neonGreen,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 2,
  },
  addBtnText: {
    color: C.black,
    fontFamily: FONTS.body,
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1,
  },

  /* card de prêmio */
  premioRow: {
    borderWidth: 1, borderColor: C.darkGray, padding: 16, marginBottom: 16,
  },
  premioCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.darkGray,
  },
  premioCardNum: {
    color: C.neonGreen,
    fontFamily: FONTS.body,
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 3,
  },
  deleteBtn: {
    borderWidth: 1,
    borderColor: C.danger,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
  },
  deleteBtnText: {
    color: C.danger,
    fontFamily: FONTS.body,
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 1,
  },
  premioInputRow: { marginBottom: 10 },
  premioLabel: { color: C.textDim, fontFamily: FONTS.body, fontSize: 10, letterSpacing: 2, marginBottom: 4 },
  premioInput: {
    backgroundColor: C.darkGray, color: C.agedWhite, fontFamily: FONTS.body,
    fontSize: 13, padding: 10, borderWidth: 1, borderColor: C.mediumGray,
  },
  premioRangeRow: { flexDirection: 'row', gap: 8 },
  premioInputSmall: {
    backgroundColor: C.darkGray, color: C.agedWhite, fontFamily: FONTS.body,
    fontSize: 13, padding: 10, borderWidth: 1, borderColor: C.mediumGray,
  },

  saveBtn: { backgroundColor: C.neonGreen, padding: 18, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: C.black, fontFamily: FONTS.body, fontWeight: '900', fontSize: 14, letterSpacing: 3 },

  cfgRow: { marginBottom: 20 },
  cfgLabel: { color: C.textDim, fontFamily: FONTS.body, fontSize: 11, letterSpacing: 2, marginBottom: 6 },
  cfgInput: {
    backgroundColor: C.darkGray, color: C.agedWhite, fontFamily: FONTS.body,
    fontSize: 16, padding: 12, borderWidth: 1, borderColor: C.mediumGray,
  },
  cfgDivider: { height: 1, backgroundColor: C.darkGray, marginVertical: 20 },
  cfgNote: { color: C.textDim, fontFamily: FONTS.body, fontSize: 11, lineHeight: 18 },

  statusBadge: { borderWidth: 1, borderColor: C.warning, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 2 },
  statusDone:  { borderColor: C.neonGreen },
  statusText:  { color: C.warning, fontFamily: FONTS.body, fontSize: 9, letterSpacing: 1 },

  sessaoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.darkGray },
  sessaoNome: { color: C.neonGreen, fontFamily: FONTS.body, fontWeight: '900', fontSize: 12, letterSpacing: 2, flex: 1, textAlign: 'right' },

  dadosNote: { color: C.textDim, fontFamily: FONTS.body, fontSize: 11, marginBottom: 14, lineHeight: 17 },
  dadosBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: C.neonGreen,
    paddingVertical: 14, paddingHorizontal: 16,
    marginBottom: 8,
  },
  dadosBtnImport: { borderColor: C.mediumGray },
  dadosBtnText: { color: C.agedWhite, fontFamily: FONTS.body, fontSize: 13 },
  dadosBtnIcon: { color: C.neonGreen, fontFamily: FONTS.body, fontWeight: '900', fontSize: 18 },
})
