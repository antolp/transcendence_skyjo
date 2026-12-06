*This project has been created as part of the 42 curriculum by anle-pag, thantoni, assabich, hmimouni, yansquer*

#Description
-Project Name: 
ft_transcendence: Skyjo

-Key features:
a Multiplayer card game Skyjo for 2–8 players, with guest and registered players (only through browser dev console). Express and Socket.IO handle lobbies and matches in memory. PostgreSQL+Prisma store accounts and sessions.

#Instructions
## First-time setup
```bash
cp .env.example .env
# Edit .env : set POSTGRES_PASSWORD
docker compose up --build -d
```
Open https://localhost:8080. `docker compose down` shuts down the app.

### Play a game
1. Create a lobby and share its invitation code. Guests enter a username when joining. Tabs in the same browser profile share an identity.
2. The lobby creator is the administrator and can click **Start match** once at least two players are connected.
3. Each player reveals any two own cards, server selects the first turn.
4. On your turn, choose a pile, then click an occupied own slot to swap. If drawing from the deck, you can instead discard and reveal a hidden slot. Matching columns disappear automatically.
5. After the finisher and the other players' last turns, inspect scores and click **Next round** if the match is not over. Play until a win. The admin can start another match after the previous one finishes.

### Host-side dev (vite)
The Vite development server is localhost-only.
Same thing with `POSTGRES_PASSWORD`, except the password placeholder must also be replaced in `DATABASE_URL`. 
```
npm ci
npm run db:setup
npm run dev
```
db:up script also publish PostgreSQL, see docker-compose.dev.yml

### TEST public lobby search
With the host-side dev server running, start the demo from the repository root in a second terminal.

```bash
NODE_EXTRA_CA_CERTS=.skyjo/tls/cert.pem node apps/server/scripts/demo-lobbies.mjs
```

### commands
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
### project files/directories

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
## Accounts and avatars

Use **Register** or **Log in** above any lobby screen. Signing in leaves your guest seat and returns you to your account’s lobby if you already have one. **Log out** returns this browser to guest play.

Guests use the panda (default) avatar, accounts start with the panda and can pick any of the seven images under **Change avatar**. The choice is saved to the account and appears beside the player’s name in the lobby and at the table.

## Socket.IO

The browser connects to /socket.io on the same origin as the page
Nginx forwards HTTP polling and WebSocket upgrades to server:3001
Vite provides the equivalent proxy for development and only builds static files for production

The server authenticates the socket using the guest token or account cookie, then checks the membership ID when joining the lobby.
Registration and kicks broadcast a revision notice, then the browser fetches the lobby roster through the authenticated HTTP API
After reconnecting, the browser joins again and fetches the current roster and the viewer-specific match snapshot. Commands carry the expected revision; successful commands broadcast individualized snapshots, never raw private state.

ALLOWED_ORIGINS in .env lists the browser origins allowed to change state over HTTP and connect over Socket.IO.
Use the exact scheme, hostname and port of the frontend.

### misc
to fix VSCode error linter :
```
npm ci
npm run build:contracts
npm run db:generate
npx prisma generate
# Ctrl+shift+P -> Restart Typescript Engine 
```
#Team Information
-Technical Lead: anle-pag
-Product Owner: thantoni
-Project Manager: assabich
-Developers: hmimouni, thantoni, anle-pag, yansquer, assabich

#Project Management
-Project was managed through a ounce to twice a week meeting or call 
and endless discord texts through a dedicated discord channel devided to many subchannels 
(front, back, assets, notes, edge cases, ressources...)
-Notes of meetings and discussions as well as all ressources were stored on a Notion folder.
-Code, files, assets were pushed to a group repository on github created by anle-pag.

#Technical Stack

#Database Schema

#Features List

#Modules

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

#Individual Contributions
Each team member contributed to the design, development, and implementation of SKYJO, taking responsibility for different aspects of the project.

## anle-pag - Tech Lead 
Led the backend development and architecture, including server-side logic, database design and implementation, ORM integration, and Docker/containerization infrastructure helped also with the documentation.

## thantoni - PO
Designed the visual and interactive gaming experience, including player avatars, sound effects, gameplay animations, and card movements.

## assabich - PM 
Designed and implemented the website's header, footer, and language selector. Created and translated informational and legal pages, including the Privacy Policy, About the Game, and Terms and Conditions. Contributed to interface translations, including buttons and UI text, and wrote the project README documentation.

## hmimouni - Developer 
Designed and implemented the advanced search functionality and contributed to the creation and design of visual assets used throughout the application.

## yansquer

#Resources
- ft_transcendence subject
- React Documentation : https://react.dev/
- TypeScript Documentation: https://www.typescriptlang.org/docs/
- Vite Documentation: https://vite.dev/guide/
- Socket.IO Documentation: https://socket.io/docs/v4/
- Prisma Documentation: https://www.prisma.io/docs
- PostgreSQL Documentation: https://www.postgresql.org/docs/
- For game inspiration and rules:
  * https://magilano.com/en/products/skyjo
  * http://jeuxstrategieter.free.fr/Skyjo_complet.php
  * https://skyjoo.fr/

**AI Use**
- Proofreading and translating some texts of the pages.
- Assisting with the design of certain visual assets.
- Generating repetitive code structures.
- For explanations and troubleshooting during development.
