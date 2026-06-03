# Guia Mobile Version

Adaptação do projeto de cinema (versão web) para rodar como **aplicativo mobile**
(React Native + Expo), com autenticação **JWT**, compra de ingressos com escolha de
assento, combos, pagamento, emissão de comprovante e **armazenamento local com sincronização**.

## Estrutura

```
projeto01-nestjs-cinema/
├── src/                # Backend NestJS (API REST + JWT)   - porta 3000
├── prisma/             # Schema + migrations + seed (SQLite)
└── cinema-mobile/      # App mobile (React Native + Expo)  - ver README próprio
```

---

## 1) Backend (API NestJS)

### Rodar
```bash
npm install
npx prisma migrate dev     # cria/atualiza o banco SQLite
npm run seed               # popula catálogo + usuário demo
npm run start:dev          # http://localhost:3000  (Swagger: http://localhost:3000/api)
```
Usuário demo criado pelo seed: **demo@cinema.com / 123456**

### O que foi adicionado para a versão mobile

**Autenticação JWT** (`src/auth/`) - senhas com hash `bcrypt`:

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/register` | Cria usuário e retorna `access_token` (JWT) |
| POST | `/auth/login` | Autentica e retorna `access_token` |
| POST | `/auth/forgot-password` | Gera código de recuperação (simulado - retornado no corpo) |
| POST | `/auth/reset-password` | Redefine a senha usando o código |
| GET  | `/auth/me` | Dados do usuário autenticado (requer JWT) |

**Compra / Comprovante** (`src/pedidos/`, `src/sessoes/`):

| Método | Rota | Descrição |
|---|---|---|
| GET  | `/sessoes/:id/assentos` | Mapa de assentos (capacidade + ocupados) |
| POST | `/pedidos/checkout` | (requer JWT) Compra atômica: assentos + lanches + pagamento, retorna o comprovante |
| GET  | `/pedidos/meus` | (requer JWT) Pedidos do usuário (para sincronização local) |

O `checkout` valida sessão, assentos livres e capacidade; calcula valores
(Inteira / Meia / VIP); registra a forma de pagamento e o dono; e devolve o comprovante
completo (filme, sessão, sala, assentos, lanches, total).

**Modelo de dados** (mudanças aditivas em `prisma/schema.prisma`):
- `Ingresso.assento` - assento escolhido.
- `Pedido.userId`, `Pedido.formaPagamento`, `Pedido.status` - dono, pagamento e status.
- `User.resetCode`, `User.resetCodeExpires` - recuperação de senha.

> Também foi corrigido o endpoint de criação de usuário (`POST /users`) que estava
> quebrado, e as senhas deixaram de ser expostas/armazenadas em texto plano.

---

## 2) App mobile (Expo)

Veja **[`cinema-mobile/README.md`](cinema-mobile/README.md)** para instruções completas.

Resumo:
```bash
cd cinema-mobile
npm install
# edite src/config.ts com o IP do seu PC (ex.: http://192.168.1.176:3000)
npm run start      # abra no Expo Go (mesma rede Wi-Fi)
```

---

## Checklist dos requisitos

- [x] **Login, registrar usuário e recuperar senha** - telas de Auth + endpoints `/auth/*`
- [x] **Listar filmes** - aba Filmes (`GET /filmes`)
- [x] **Listar sessões** - aba Sessões (`GET /sessoes`)
- [x] **Compra de ingressos** - escolher sessão, assento, combo de lanches e pagamento
- [x] **Emitir comprovante** - tela de comprovante (ticket digital com código)
- [x] **JWT** - token salvo no dispositivo e enviado nas rotas protegidas
- [x] **Armazenamento local dos ingressos (DB Sync)** - SQLite local + sync com `/pedidos/meus`
