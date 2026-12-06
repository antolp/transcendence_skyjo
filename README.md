                     ft_transcendence – Jojo's Sky
                     
*This project has been created as part of the 42 curriculum by anle-pag, thantoni, assabich, hmimouni, yansquer*

## Description
# Project Name:
ft_transcendence: jojo's sky
# Brief description:
Jojo's sky is wb based multiplayer card game inspired by the original Skyjo game, it aims to recreate the original gaming experience in an online environment.
The application supports 2–8 players, with both guest and registered player profiles. Players can create lobbies, invite others, and compete in real-time matches
The backend uses Express and Socket.IO to manage lobbies and matches in memory, while PostgreSQL and Prisma handle persistent account and session data.
# Key features:
Multiplayer online game.
Guest and registered player support.
Real-time multiplayer gameplay using Socket.IO.
Lobby creation and invitation codes.
Account registration, login, and session management.
Customizable player avatars.
Advanced lobby search functionality.
AI opponent.
Spectator mode.
Multiple language support: English, French, and Arabic.
Right-to-left (RTL) support for Arabic.
Interactive gameplay with sound effects and animations.

## Instructions
# First-time setup
```bash
cp .env.example .env
# Edit .env : set POSTGRES_PASSWORD
docker compose up --build -d
```
Open https://localhost:8080. `docker compose down` shuts down the app.

# Play a game
1. Create a lobby and share its invitation code. Guests enter a username when joining. Tabs in the same browser profile share an identity.
2. The lobby creator is the administrator and can click **Start match** once at least two players are connected.
3. Each player reveals any two own cards, server selects the first turn.
4. On your turn, choose a pile, then click an occupied own slot to swap. If drawing from the deck, you can instead discard and reveal a hidden slot. Matching columns disappear automatically.
5. After the finisher and the other players' last turns, inspect scores and click **Next round** if the match is not over. Play until a win. The admin can start another match after the previous one finishes.

# Host-side dev (vite)
The Vite development server is localhost-only.
Same thing with `POSTGRES_PASSWORD`, except the password placeholder must also be replaced in `DATABASE_URL`. 
```
npm ci
npm run db:setup
npm run dev
```
db:up script also publish PostgreSQL, see docker-compose.dev.yml

# Test public lobby search
With the host-side dev server running, start the demo from the repository root in a second terminal.

```bash
NODE_EXTRA_CA_CERTS=.skyjo/tls/cert.pem node apps/server/scripts/demo-lobbies.mjs
```

# commands
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the frontend and backend |
| `npm run build` | Build contracts, generated Prisma client, server, and frontend |
| `npm run typecheck` | Type-check server and frontend |
| `npm run db:up` | Start PostgreSQL and wait for its health check |
| `npm run db:generate` | Generate the TypeScript Prisma client |
| `npm run db:migrate` | Apply committed migrations |

explore prisma :
`npm exec -w @ft/server -- prisma studio`

When changing the Prisma schema, create a migration with `npm exec -w @ft/server -- prisma migrate dev --name <name>` and commit it. Do not run `docker compose down -v` unless you want to delete the entire database.
# project files/directories

```text
apps/web/                 React frontend and HTTP lobby client
apps/server/src/app.ts    Express API endpoints and error handling
apps/server/src/auth/     Account credentials and session management
apps/server/src/lobby/    Lobby membership and game socket transport
apps/server/src/game/     Authoritative in-memory Skyjo engine
doc/                      Rules and other stuff
apps/server/prisma/       Prisma schema and migrations
packages/contracts/       Shared TypeScript types and Zod request schemas
```
# Accounts and avatars

Use **Register** or **Log in** above any lobby screen. Signing in leaves your guest seat and returns you to your account’s lobby if you already have one. **Log out** returns this browser to guest play.

Guests use the panda (default) avatar, accounts start with the panda and can pick any of the seven images under **Change avatar**. The choice is saved to the account and appears beside the player’s name in the lobby and at the table.

# Socket.IO

The browser connects to /socket.io on the same origin as the page
Nginx forwards HTTP polling and WebSocket upgrades to server:3001
Vite provides the equivalent proxy for development and only builds static files for production

The server authenticates the socket using the guest token or account cookie, then checks the membership ID when joining the lobby.
Registration and kicks broadcast a revision notice, then the browser fetches the lobby roster through the authenticated HTTP API
After reconnecting, the browser joins again and fetches the current roster and the viewer-specific match snapshot. Commands carry the expected revision; successful commands broadcast individualized snapshots, never raw private state.

ALLOWED_ORIGINS in .env lists the browser origins allowed to change state over HTTP and connect over Socket.IO.
Use the exact scheme, hostname and port of the frontend.

# misc
to fix VSCode error linter :
```
npm ci
npm run build:contracts
npm run db:generate
npx prisma generate
# Ctrl+shift+P -> Restart Typescript Engine 
```



##Team Information
-Technical Lead: anle-pag
-Product Owner: thantoni
-Project Manager: assabich
-Developers: hmimouni, thantoni, anle-pag, assabich, yansquer

## Project Management
The project was managed through regular team meetings and continuous online communication.
**Meetings**: One or two meetings or calls per week to discuss progress, technical decisions, difficulties, and upcoming tasks.
**Discord**: A dedicated Discord server was used for daily communication, with separate channels for different project areas, including: (Frontend, Backend, Assets, Notes, Edge cases, Resources, Links, Bugs, Todo ...)
**Notion**: Meeting notes, discussions, documentation, and useful resources were centralized in a shared Notion workspace.
**GitHub**: A shared GitHub repository, created by anle-pag, was used to manage and centralize the project's code, files, and visual assets.
This organization helped the team coordinate development, share information, and track the project's progress.

## Technical Stack
The application uses a full-stack architecture based on TypeScript, React, Express, Socket.IO, and PostgreSQL.

## Database Schema
The application uses PostgreSQL as its persistent relational database, managed through Prisma ORM.
The architecture separates persistent account information from temporary multiplayer game state.
# Persistent Data
**PostgreSQL stores:**
- Accounts: Registered player information and authentication credentials.
- Sessions: Persistent authentication session information.
- Profiles: Player-related account information and avatar preferences, where stored in the account data model.
# In-memory Data
The backend manages temporary game information in memory:
- Lobbies: Active rooms, membership, and invitation information.
- Matches: Active game sessions and their progression.
- Game State: Cards, player turns, scores, and other gameplay information.
This separation allows account and session information to persist independently of active game sessions.
# Entity Relationship Diagram (ERD)
erDiagram
    Account ||--o{ AccountSession : has
    Account ||--o{ MatchPlayerResult : participates
    MatchResult ||--o{ MatchPlayerResult : contains
    Room ||--o{ Player : contains

    Account {
        UUID id PK
        String email UK
        String username UK
        String passwordHash
        AvatarId avatarId
        Int xp
    }

    AccountSession {
        String tokenHash PK
        UUID accountId FK
        DateTime expiresAt
    }

    MatchResult {
        UUID id PK
        DateTime finishedAt
    }

    MatchPlayerResult {
        UUID id PK
        UUID matchId FK
        UUID accountId FK
        Int score
        Int rank
        Int xpAwarded
    }

    Room {
        String id PK
        String code UK
        String name
        RoomVisibility visibility
    }

    Player {
        String id PK
        String roomId FK
        String username
        String usernameKey
        String tokenHash UK
    }
# Features List
**Authentication and User Management**
Account registration and login.
Guest player support.
Secure password handling.
Session management.
Player profiles.
Avatar selection and customization.
**Lobby Management**
Lobby creation and invitation codes.
Player joining and leaving.
Lobby administration.
Player management and kicking.
Advanced lobby search.
Real-time player presence.
**Gameplay**
Online Skyjo implementation.
Support for 2–8 players.
Real-time game synchronization.
Card drawing and discarding.
Card revealing and swapping.
Automatic removal of matching columns.
Turn and round management.
Match progression and scoring.
AI opponent.
Spectator mode.
**User Experience**
Custom-designed user interface.
Interactive card movements and animations.
Sound effects.
Customizable player avatars.
Multiple languages (English, French, and Arabic).
Right-to-left interface support for Arabic.
Dedicated informational and legal pages.

## Modules
**Web**
- Frontend and backend frameworks (2)
- Real-time features (2)
- ORM database (1)
- Custom-made design system (1)
- Advanced search functionality (1)

**Accessibility & Internationalization** 
- Multiple language support (1)
- Right-to-left (RTL) language support (1)

**User Management** 
- Standard user management and authentication (2)

**Artificial Intelligence** 
- AI Opponent (2)

**Gaming & User Experience** 
- Web-based game (2)
- Remote players (2)
- Multiplayer game (2)
- Game customization options (1)
- Spectator mode (1)

**Total** 21 points 

##Individual Contributions
Each team member contributed to the design, development, and implementation of SKYJO, taking responsibility for different aspects of the project.

# anle-pag - Tech Lead 
Led the backend development and architecture, including server-side logic, database design and implementation, ORM integration, and Docker/containerization infrastructure helped also with the documentation.

# thantoni - PO
Designed the visual and interactive gaming experience, including player avatars, sound effects, gameplay animations, and card movements.

# assabich - PM 
Designed and implemented the website's header, footer, and language selector. Created and translated informational and legal pages, including the Privacy Policy, About the Game, and Terms and Conditions. Contributed to interface translations, including buttons and UI text, and wrote the project README documentation.

# hmimouni - Developer 
Designed and implemented the advanced search functionality and contributed to the creation and design of visual assets used throughout the application.

## Resources
# Technical Documentation
- ft_transcendence subject
- React Documentation : https://react.dev/
- TypeScript Documentation: https://www.typescriptlang.org/docs/
- Vite Documentation: https://vite.dev/guide/
- Socket.IO Documentation: https://socket.io/docs/v4/
- Prisma Documentation: https://www.prisma.io/docs
- PostgreSQL Documentation: https://www.postgresql.org/docs/
# Game inspiration and rules:
- Magilano – Official Skyjo Game: https://magilano.com/en/products/skyjo
- Jeux Stratégie – Skyjo Rules: http://jeuxstrategieter.free.fr/Skyjo_complet.php
- Skyjoo: https://skyjoo.fr/

**AI Use**
AI tools were used as development assistance throughout the project in the following areas:
- Proofreading and translating some texts of the pages.
- Assisting with the design of certain visual assets.
- Generating repetitive code structures.
- For explanations and troubleshooting during development.
