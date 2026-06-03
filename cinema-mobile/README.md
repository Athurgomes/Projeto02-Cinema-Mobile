# 🎬 CinePUC — App (React Native + Expo)

Aplicativo mobile da **Prova 2** — adaptação do projeto web (Prova 1) para rodar como
aplicativo, consumindo a API NestJS.

## ✅ Funcionalidades (requisitos do professor)

| Requisito | Onde está |
|---|---|
| Login, registrar usuário e recuperar senha | `src/screens/auth/` (Login, Register, ForgotPassword) |
| Listar filmes | `src/screens/FilmesScreen.tsx` |
| Listar sessões | `src/screens/SessoesScreen.tsx` |
| Comprar ingresso: escolher sessão → assento → combo → pagamento | `src/screens/booking/` (Assentos → Lanches → Pagamento) |
| Emitir comprovante | `src/screens/booking/ComprovanteScreen.tsx` |
| JWT | `src/context/AuthContext.tsx` + token injetado em `src/api/client.ts` |
| Armazenamento local dos ingressos (DB Sync) | `src/db/localTickets.ts` (SQLite) + `src/db/sync.ts` |

---

## 🚀 Como rodar

### 1. Suba o backend (NestJS)
Na pasta **raiz** do projeto (onde fica o `src` do NestJS):

```bash
npm install
npx prisma migrate dev      # aplica o banco (já versionado)
npm run seed                # popula filmes, sessões, lanches e usuário demo
npm run start:dev           # sobe a API em http://localhost:3000  (Swagger em /api)
```

> O seed cria o usuário **demo@cinema.com / 123456** e 6 filmes / 8 sessões futuras.

### 2. Configure o IP do backend
O celular precisa enxergar o seu PC pela rede. Edite **`src/config.ts`**:

```ts
export const API_URL = 'http://SEU_IP:3000';
```

- **Celular físico (Expo Go):** use o IP da sua máquina na mesma rede Wi-Fi.
  Descubra com `ipconfig` (procure "Endereço IPv4"). _Detectado nesta máquina:_ `192.168.1.176`.
- **Emulador Android:** `http://10.0.2.2:3000`
- **Simulador iOS:** `http://localhost:3000`

### 3. Rode o app
Nesta pasta (`cinema-mobile`):

```bash
npm install
npm run start
```

Abra o **Expo Go** no celular e escaneie o QR Code (o celular e o PC devem estar na
**mesma rede Wi-Fi**).

---

## 🔧 Resolução de problemas

- **"Network Error" / não conecta:**
  1. Confirme o IP em `src/config.ts` (mudou de Wi-Fi? o IP muda).
  2. Backend rodando? Teste no navegador do PC: `http://SEU_IP:3000/filmes`.
  3. **Firewall do Windows** pode bloquear conexões externas ao Node. Libere a porta
     (PowerShell **como Administrador**):
     ```powershell
     New-NetFirewallRule -DisplayName "Node 3000" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
     ```
- **Celular e PC em redes diferentes:** conecte ambos no mesmo Wi-Fi.

---

## 🧩 Arquitetura

```
src/
├── api/            # cliente axios + chamadas (auth, catálogo, pedidos)
├── context/        # AuthContext (JWT salvo em AsyncStorage)
├── db/             # SQLite local (ingressos) + sincronização com o servidor
├── components/     # Button, Input, Screen, Loading, EmptyState
├── navigation/     # AuthStack, AppTabs, RootNavigator + tipos
├── screens/        # telas (auth, filmes, sessões, fluxo de compra, ingressos, perfil)
├── config.ts       # URL do backend
├── theme.ts        # cores + formatação de moeda/data
└── types.ts        # tipos (espelham o backend)
```

### Como o "DB Sync" funciona
1. Ao comprar, o comprovante é gravado no **SQLite local** (`saveTicketLocal`).
2. A tela **Meus Ingressos** sempre lê do **banco local** (funciona offline).
3. Ao abrir/atualizar, `syncTickets()` busca `GET /pedidos/meus` no servidor e faz
   _upsert_ no SQLite. Um indicador mostra **"Sincronizado"** ou **"Modo offline"**.

---

## 🎟️ Fluxo de demonstração
1. **Login** com `demo@cinema.com` / `123456` (ou crie uma conta / recupere senha).
2. **Filmes** → toque em um filme para ver suas **Sessões** (ou use a aba Sessões).
3. Escolha a sessão → **selecione assentos** (Inteira/Meia) → **lanches** → **pagamento**.
4. Veja o **comprovante** emitido e depois confira em **Meus Ingressos** (sincronizado).
