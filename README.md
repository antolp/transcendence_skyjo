# ft_transcendence – Jojo's Sky

*This project has been created as part of the 42 curriculum by anle-pag, thantoni, assabich, hmimouni, and yansquer.*

## Description

### Project Name

**ft_transcendence: Jojo's Sky**

### Brief Description

Jojo's Sky is a web-based multiplayer card game inspired by the original Skyjo game. It aims to recreate the original gaming experience in an online environment.

The application supports 2–8 players, with both guest and registered player profiles. Players can create lobbies, invite others, and compete in real-time matches.

The backend uses Express and Socket.IO to manage lobbies and matches in memory, while PostgreSQL and Prisma handle persistent account and session data.

### Key Features

- Multiplayer online game.
- Guest and registered player support.
- Real-time multiplayer gameplay using Socket.IO.
- Lobby creation and invitation codes.
- Account registration, login, and session management.
- Customizable player avatars.
- Advanced lobby search functionality.
- AI opponent.
- Spectator mode.
- Multiple language support: English, French, and Arabic.
- Right-to-left (RTL) support for Arabic.
- Interactive gameplay with sound effects and animations.

## Getting Started

### First-Time Setup

```bash
cp .env.example .env
```

Edit `.env` and set `POSTGRES_PASSWORD`.

```bash
docker compose up --build -d
```

Open [https://localhost:8080](https://localhost:8080).

To shut down the application:

```bash
docker compose down
```

### Play a Game

1. Create a lobby and share its invitation code. Guests enter a username when joining. Tabs in the same browser profile share an identity.
2. The lobby creator is the administrator and can click **Start match** once at least two players are connected.
3. Each player reveals any two of their own cards. The server selects the first turn.
4. On your turn, choose a pile, then click an occupied slot in your grid to swap. If drawing from the deck, you can instead discard the card and reveal a hidden slot. Matching columns disappear automatically.
5. After the finisher and the other players' last turns, inspect the scores and click **Next round** if the match is not over. Play until there is a winner. The administrator can start another match after the previous one finishes.

### Host-Side Development (Vite)

The Vite development server is localhost-only.

Set `POSTGRES_PASSWORD` in `.env`. The same password must also be used in `DATABASE_URL`.

Install dependencies and start the development environment:

```bash
npm ci
npm run db:setup
npm run dev
```

The `db:up` script also starts PostgreSQL. See `docker-compose.dev.yml` for details.

### Test Public Lobby Search

With the host-side development server running, start the demo from the repository root in a second terminal:

```bash
NODE_EXTRA_CA_CERTS=.skyjo/tls/cert.pem node apps/server/scripts/demo-lobbies.mjs
```

### Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the frontend and backend |
| `npm run build` | Build contracts, generated Prisma client, server, and frontend |
| `npm run typecheck` | Type-check server and frontend |
| `npm run db:up` | Start PostgreSQL and wait
