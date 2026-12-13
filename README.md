# SpawnPoint – Duo finder (module 1)

Players pick a game, post their rank with a note, and wait. Other players see the list of posts and press **Accept**. When someone accepts:

1. The post disappears from everyone's list straight away.
2. A chat window opens for **both** players, and they can talk in real time.
3. The duo is saved in both players' profiles under **Duo interactions**.
4. The conversation is saved and listed on the **Chats** page, beside Duo finder in the top bar.

There are no direct messages: two players can only chat after one of them accepts the other's duo post. Nothing is sent automatically; every message is typed by a player.

Valorant is live. EA FC and PUBG Mobile show as "Soon".

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite, React Router |
| Backend | Node.js, Express |
| Real time | Socket.IO (new posts, removed posts, matches, chat, typing) |
| Database | MySQL 8 (MariaDB 10.6+ also works) |
| Sign-in | Sign up / sign in with email + password (scrypt-hashed), or Google sign-in (a demo version while `DEV_LOGIN=true`) → our own JWT |

---

## 1. Run it locally

You need **Node.js 18+** and **MySQL 8** (or MariaDB).

### Database

```bash
mysql -u root -p < database/schema.sql      # creates the "spawnpoint" database and tables
mysql -u root -p spawnpoint < database/seed.sql   # optional: demo players and 5 sample posts
```

**Already ran version 1?** Keep your data and add the new columns and tables with:

```bash
mysql -u root -p spawnpoint < database/migrations/002_accounts_and_chat_reads.sql
```

(Or start fresh by running `schema.sql` and `seed.sql` again. That deletes everything.)

Create a MySQL user for the app (or use your own and put it in `.env`):

```sql
CREATE USER 'spawnpoint'@'localhost' IDENTIFIED BY 'spawnpoint';
GRANT ALL ON spawnpoint.* TO 'spawnpoint'@'localhost';
```

### Server (terminal 1)

```bash
cd server
cp .env.example .env        # then edit DB_*, JWT_SECRET, GOOGLE_CLIENT_ID
npm install
npm run dev                 # http://localhost:4000
```

Open http://localhost:4000/api/health. It should say `{"ok":true,"db":"up"}`.

### Client (terminal 2)

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

Open http://localhost:5173.

### Test accounts

| Email | Password | Player |
|---|---|---|
| user1@gmail.com | user1 | arian.exe – Platinum 2 Initiator, Mumbai |
| user2@gmail.com | user2 | nabi.sage – Gold 3 Sentinel, Singapore |

The other players in `seed.sql` (nightowl, kalboishakhi…) only fill the Duo finder list with sample posts. They have no password.

**Sign up:** the login page links to **Create an account** (`/signup`): name, gamer tag, email, password. New players get a random avatar and land on their profile to add their Valorant details.

**Demo "Continue with Google":** while `DEV_LOGIN=true` and no `GOOGLE_CLIENT_ID` is set, the Google button opens a pretend account picker (two sample accounts, or type any name and email). It never talks to Google and can't sign in to an account that was made with a password. With a real `GOOGLE_CLIENT_ID`, Google's own button shows instead. Set `DEV_LOGIN=false` before deploying.

**Avatars:** 16 built-in avatars in `client/public/assets/avatars/`. Every player gets one.

**Already have a database from version 2?** Add password sign-in and the two accounts with
`database/migrations/003_password_login.sql` (in phpMyAdmin: select `spawnpoint`, then **Import**). Run it once. Then run `004_avatars.sql` to give existing players avatars.

### Try it with two players

Sign-ins are kept per browser tab, so two tabs can be two different players:

1. Window 1: sign in as `user1@gmail.com`. Your rank, role and server are already filled in from the profile. Add a note and press **Find a duo**.
2. Window 2 (a second browser, or an incognito window): sign in as `user2@gmail.com`. arian.exe's post appears at the top of the list without refreshing.
3. In tab 2, press **Accept**. A chat opens in both tabs, and the post leaves the list.
4. Send messages both ways. You'll see "typing…" while the other player types.
5. **Chats** in the top bar shows a red count of unread messages. Open it to see every conversation, newest first, with the full history.
6. Open **My profile** in either tab to see the duo under **Duo interactions**, with an **Open chat** button. Press **Edit profile** to set your Riot ID, rank, main role, server and bio. Your next duo post is filled in from these.

---

## 2. Turn on Google sign-in

1. Go to Google Cloud Console → APIs & Services → Credentials → **Create credentials → OAuth client ID** → *Web application*.
2. Under **Authorized JavaScript origins**, add `http://localhost:5173` (and your real domain later).
3. Copy the client ID into `server/.env`: `GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com`, then restart the server.

The login page then shows "Continue with Google". New Google users get a gamer tag made from their name, which they can change under **My profile → Edit profile**.

Before you deploy, set `DEV_LOGIN=false` so the demo login is hidden.

---

## 3. How it works

### Pages

| Address | Page | Who can see it |
|---|---|---|
| `/` | Homepage from the SpawnPoint design: hero, open scrims, everything in one place, how it works | Everyone |
| `/login`, `/signup` | Sign in, create an account | Everyone |
| `/duo` | Duo finder | Signed-in players (others are sent to sign in, then back) |
| `/chats`, `/chats/:id` | Chat history | Signed-in players |
| `/profile/:id` | Player profile and Duo interactions | Signed-in players |

On the homepage, only the Duo finder works today. Scrims, Coaching, Teams, Tournaments and Sponsors are marked **Coming soon**, and the open scrims are sample listings.

### Database (`database/schema.sql`)

| Table | What it stores |
|---|---|
| `users` | Account: Google ID, email (private), password hash (scrypt, never sent to the browser), display name, unique gamer tag, avatar, city, bio, `created_at`, `updated_at`, `last_seen_at` |
| `games` | `valorant` (active), `eafc`, `pubgm` (coming soon) |
| `player_game_profiles` | One row per player per game: in-game name (Riot ID), rank tier + division, main role, server |
| `duo_posts` | Each post: game, rank tier + division, role, server, mic, note, `status` (`live` / `matched` / `removed` / `expired`) |
| `duo_matches` | One row per accepted post: `post_id` (unique), `poster_id`, `accepter_id`. **This is the Duo interactions history.** |
| `chat_messages` | Every chat message: `match_id`, `sender_id`, `body`, `created_at`. Kept for good, so history survives reloads and logins |
| `chat_reads` | For each player in each chat, the last message they've read. Used for the unread counts |

A chat always belongs to a row in `duo_matches`, so a chat can't exist without an accepted duo post.

All times are stored in UTC (`db.js` sets the connection's time zone), and the browser shows them in local time.

Accepted posts are never deleted. Their status becomes `matched`, so they leave the public list (which only shows `live`) but stay linked to the match for the profile history.

### Rules the server enforces

| Rule | Where |
|---|---|
| One live post per player per game | `POST /api/duo/posts` (locked in a transaction) |
| You can't accept your own post | `POST /api/duo/posts/:id/accept` |
| A post can only be accepted once, even if two players click at the same moment | Row lock (`SELECT … FOR UPDATE`) + `UNIQUE(post_id)` on `duo_matches`. The second player sees "Someone else already accepted this post." |
| Only the two players can read or send messages in a chat | `/api/chats/:id…`, `/api/duo/matches/:id`, socket `chat:send` |
| No chat without an accepted duo post | Chats come only from `duo_matches`; there is no route to message a player directly |
| Messages are 1–500 characters | `realtime.js`, `routes/chats.js` |
| Gamer tags are unique; Riot ID looks like `name#TAG`; rank, role and server must be real values | `PATCH /api/auth/me` (`accounts.js`) |
| Email is never shown on public profiles | `GET /api/users/:id` |
| Only the poster can remove a post | `DELETE /api/duo/posts/:id` |
| Posts expire after `POST_TTL_MINUTES` (default 120) | A job runs every minute in `routes/duo.js` |

### REST API

All routes except sign-in need `Authorization: Bearer <token>`.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/auth/options` | Which sign-in methods are on |
| POST | `/api/auth/register` | `{ displayName, gamerTag, email, password }` → `{ token, user }` (201). 409 if the email or gamer tag is taken |
| POST | `/api/auth/google-demo` | `{ name, email }` → `{ token, user }`. Demo Google sign-in; only while `DEV_LOGIN=true` and Google isn't set up |
| POST | `/api/auth/login` | `{ email, password }` → `{ token, user }`. Wrong email or password both get "Email or password is incorrect." |
| POST | `/api/auth/google` | `{ credential }` from Google → `{ token, user }` |
| GET / POST | `/api/auth/dev-users`, `/api/auth/dev` | Test-only login used by automated tests (only if `DEV_LOGIN=true`; not shown on the page) |
| GET | `/api/auth/me` | Your account, with email and saved game profiles |
| PATCH | `/api/auth/me` | `{ displayName, gamerTag, city, bio, valorant: { inGameName, rankTier, rankDivision, mainRole, server } }` |
| GET | `/api/duo/games` | Games and whether each is active |
| GET | `/api/duo/posts?game=valorant` | Live posts, newest first |
| GET | `/api/duo/posts/mine?game=valorant` | Your live post, or `null` |
| POST | `/api/duo/posts` | `{ game, rankTier, rankDivision, role, server, hasMic, note }` |
| DELETE | `/api/duo/posts/:id` | Remove your post |
| POST | `/api/duo/posts/:id/accept` | Accept → creates the match, returns it |
| GET | `/api/duo/matches` | Your matches |
| GET | `/api/duo/matches/:id` | One match + its messages |
| POST | `/api/duo/matches/:id/messages` | Send a message (fallback; the app uses the socket) |
| GET | `/api/chats` | Your chats, newest first, each with `partner`, `lastMessage` and `unread`, plus `unreadTotal` |
| GET | `/api/chats/:id` | One chat + its messages (newest 500) |
| POST | `/api/chats/:id/read` | Mark the chat read up to its latest message |
| POST | `/api/chats/:id/messages` | Send a message (fallback; the app uses the socket) |
| GET | `/api/users/:id` | Public profile (game profile, stats) + `interactions` (Duo interactions) |

### Socket.IO events

The client connects with `io({ auth: { token } })`. Each player joins the room `user:<id>`.

| Event | Direction | Payload |
|---|---|---|
| `post:new` | server → everyone | The new post |
| `post:removed` | server → everyone | `{ id, game, reason: 'matched' \| 'removed' \| 'expired' }` |
| `match:created` | server → both players | The match, from each player's point of view (`partner`, `viewerRole`) |
| `chat:send` | client → server | `{ matchId, body }`, acknowledged with `{ message }` or `{ error }` |
| `chat:message` | server → both players | The saved message |
| `chat:typing` | both ways | `{ matchId }` |
| `chat:read` | server → that player | `{ matchId }`, so other open tabs clear their unread count |

### Folders

```
database/       schema.sql, seed.sql, migrations/002_…, 003_password_login.sql, 004_avatars.sql
server/src/
  index.js      Express app, error handler, expiry job, serves client/dist in production
  config.js     reads .env
  db.js         MySQL pool + transaction helper
  auth.js       JWT sign/verify, requireAuth middleware
  realtime.js   Socket.IO setup and chat
  ranks.js      allowed ranks, roles, servers + validation
  accounts.js   loads, checks and saves accounts and game profiles
  passwords.js  hashes and checks passwords (Node's built-in scrypt)
  avatars.js    picks a random built-in avatar for new players
  format.js     turns DB rows into API objects
  routes/       auth.js, duo.js, chats.js, users.js
client/src/
  lib/          api.js, auth.jsx, realtime.jsx (socket), chats.jsx (chat windows), ranks.js
  components/   GoogleSignIn (real or demo Google button), Header, ChatDock (small chat boxes), ChatThread (messages + input), ui (Avatar, RankChip)
  pages/        Home, Login, Signup, DuoFinder, Chats, Profile
client/public/assets/   logo, arena background, game logos, Valorant rank icons, avatars/ (16 player avatars), teams/ (banners for the sample scrims)
```

---

## 4. Deploy as one app

```bash
cd client && npm run build      # creates client/dist
cd ../server && npm start       # serves the API and the built app on PORT
```

Set `CLIENT_ORIGIN` to your site's URL, add that URL to the Google client's authorized origins, and set `DEV_LOGIN=false`.

---

## 5. What this module leaves for later

- EA FC and PUBG Mobile posts (add their ranks to `ranks.js` and set `is_active = 1`).
- Password reset, email verification and limiting repeated wrong passwords.
- Letting players pick or upload their own avatar.
- Scrims, Teams, Coaching, Tournaments and Sponsors (shown as Coming soon on the homepage).
- Reporting and blocking players from chat.
- EA FC and PUBG Mobile game profiles (the `player_game_profiles` table already has a row per game).
- Notifications when you're offline (email or push).

Game logos and Valorant rank icons belong to their publishers (Riot Games, EA, Krafton) and are used here for a university project.
