# VANDERALE — LEMBRA? 🃏

Totem touchscreen interativo para o bar **Vanderale** (São Paulo, SP).  
Jogo da memória offline rodando em um painel de **1080 × 1920 px** (portrait) durante o período **08–12/06/2026**.

---

## Sobre o projeto

Os clientes se aproximam do totem, cadastram seu nome e telefone, e jogam o **Jogo da Memória** com cartas temáticas do bar (pratos do dia, dias da semana). Ao final, recebem uma pontuação e desbloqueiam prêmios reais (drinks, petiscos, prêmio especial).

---

## Funcionalidades

| Tela | Descrição |
|---|---|
| **Idle** | Tela de espera animada com ranking em tempo real e CTA pulsante |
| **Login** | Cadastro ou login por telefone |
| **Cadastro** | Registro de nome completo |
| **Jogo** | Grade 4×3 (12 cartas, 6 pares) com fase de preview e sistema de combo |
| **Premiação** | Ticket-style com prêmio desbloqueado, stats e compartilhamento social |
| **Dashboard Admin** | Painel protegido por PIN para gerenciar prêmios e configurações |

### Mecânicas do jogo
- **Fase preview:** todas as cartas são reveladas por N segundos antes de começar (configurável no painel)
- **Streak bonus:** +50 pts por cada acerto consecutivo além do primeiro
- **Pontuação base:** configurável via painel admin
- **Prêmios por faixa de pontos:** drink grátis / petisco especial / prêmio ouro

### Acesso ao painel admin
Toque **5 vezes** no canto superior direito da tela de espera (zona invisível 80×80 px). PIN padrão: `1234`.

---

## Stack

| Tecnologia | Versão |
|---|---|
| React Native | 0.85.3 |
| Expo SDK | 56 |
| React | 19.2 |
| TypeScript | 6.0 |
| AsyncStorage | 3.1 |
| react-native-web | 0.21 |

> **100% offline** — todos os dados ficam no `AsyncStorage` do dispositivo. Sem backend, sem internet.

---

## Estrutura do projeto

```
vanderale/
├── App.tsx                        # Máquina de estados das telas
├── src/
│   ├── scale.ts                   # Utilitários responsivos: wp(), hp(), fp()
│   ├── theme.ts                   # Paleta de cores (neon green, aged white...)
│   ├── types.ts                   # Tipos TypeScript: Player, Premio, Configuracao
│   ├── db/
│   │   └── storage.ts             # CRUD AsyncStorage (players, prêmios, config)
│   ├── components/
│   │   ├── MemoryCard.tsx          # Carta com animação de flip
│   │   └── VirtualKeyboard.tsx     # Teclado QWERTY / numérico on-screen
│   └── screens/
│       ├── IdleScreen.tsx          # Tela de espera + ranking
│       ├── LoginScreen.tsx         # Login por telefone
│       ├── CadastroScreen.tsx      # Cadastro de nome
│       ├── JogoScreen.tsx          # Jogo da memória
│       ├── PremiacaoScreen.tsx     # Resultado + prêmio
│       └── DashboardScreen.tsx     # Painel admin
└── tasks/
    ├── todo.md                    # Histórico de tarefas
    └── lessons.md                 # Lições aprendidas
```

---

## Como rodar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado
- Dependências instaladas:

```bash
npm install
```

### Web (preview no navegador)

```bash
npm run web
```

Acesse **http://localhost:8081** no navegador.

Para simular o totem (1080×1920) no Chrome:
1. Abra o DevTools → **F12**
2. Ative o modo responsivo → **Ctrl+Shift+M**
3. Adicione um dispositivo customizado: **1080 × 1920**, DPR 1
4. Selecione o dispositivo na lista

### Android

```bash
npm run android
```

> Requer Android Studio + emulador configurado ou dispositivo físico com USB Debugging.

### Se ocorrer erro `spawn npm ENOENT`

Use o caminho absoleto do Node:

```bash
"C:\Program Files\nodejs\node.exe" node_modules\expo\bin\cli start --web --clear
```

---

## Configurações do painel admin

| Campo | Padrão | Descrição |
|---|---|---|
| Pontos por par | 100 | Pontuação base ao acertar um par |
| Tempo máximo | 120s | Tempo limite da partida |
| Bônus de tempo | 200 | Pontos extras por terminar antes do limite |
| Tempo de preview | 5s | Segundos com cartas abertas no início |
| PIN admin | 1234 | Código de acesso ao dashboard |

---

## Exportar dados

No painel admin, aba **DADOS**, há um botão para exportar todos os jogadores em formato **CSV** com: Nome, Telefone, Pontuação, Pares, Tempo e Data.

---

## Evento

| | |
|---|---|
| **Local** | Vanderale Bar — São Paulo, SP |
| **Data** | 08 a 12 de junho de 2026 |
| **Dispositivo** | Totem touchscreen Android, portrait 1080×1920 |
| **Modo** | Offline (AsyncStorage local) |
