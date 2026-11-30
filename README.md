# Mind Trainer 365

Ten minutes a day of brain games, tuned to the work you do. Every day you play five short games (memory, maths, logic, patterns, vocabulary, typing, focus and a calm breather), and a seed grows into a tree. Miss a day and the tree wilts. Finish a challenge and the tree is planted in your orchard, with a certificate to prove it.

Accounts and progress are stored in Supabase (phase 2): sign in on any device and your trees are there. Organisations get a join code, a shared forest and an admin dashboard with a CSV export. Google and Facebook sign-in switch on once they are configured in Supabase (see `PROVIDERS` in `src/cloud/client.js`).

## Try it

Live site: https://delfwebx.github.io/MindTrainer365/

To run it on your computer:

```bash
npm install
npm run dev      # opens a local server, usually http://localhost:5173
npm test         # checks the rules (levels, wilting, plans, matchstick puzzles)
npm run build    # production build in dist/
```

## How it works

| Rule | Detail |
| --- | --- |
| Sessions | 5 games, 10 minutes, one session per day |
| Game mix | 5 games picked at random each day, each from a different skill area. Typing games only on computers (change it in **Me**) |
| Difficulty | Each level is about 7% harder. Average 55+ moves you up a level, under 35 eases you down one |
| Speed bonus | Finish early with an average of 50+ to earn bonus points (scaled by your score) |
| Time bank | Seconds saved go into a bank (max 5 minutes). If the clock runs out, the bank adds up to 60 seconds at a time |
| Missed days | Recorded in your history. 1 to 2 in a row: tree wilts. 3+ in a row: tree droops and stops growing. 2 sessions in a row brings it back (Comeback Kid badge) |
| Challenges | 5 (Sprout), 10 (Seedling), 30 (Sapling), 60 (Grove), 90 (Woodland), 180 (Forest), 365 (Evergreen) days. Longer challenge, bigger tree, higher certificate |
| After a challenge | Keep your level into the next challenge, or start fresh at Level 1 |
| Orchard | Every finished challenge plants a tree. More trees, more achievements |
| Forest | Your department grove and the whole organisation forest (sample colleagues for now) |
| Organisation | Upload a logo in **Me**. It shows on Home, the forest, the dashboard and certificates |

## Testing tools

Open **Me → Testing tools** to fake the passage of time:

- **Next day** / **Skip 3 days**: move the app's clock forward (skipping makes your tree wilt)
- **Auto-play today** / **Auto-play badly**: record a session without playing it
- **Play 7 days**: a week of sessions in one tap
- **Finish this plan**: plays every remaining day so you can see the certificate and the "what's next" screen

Every playable game can also be tried on its own from the **Games** tab (practice mode doesn't count towards your tree), at any level.

## Project layout

```
src/
  engine/      rules and data (no UI): progress.js is the heart of it
  games/       the 18 playable games, one component each
  screens/     every screen in the app
  components/  shared art (trees, characters, logo) and UI bits
tests/         node tests for the rules
```

## Backend (Supabase)

- `supabase/schema.sql` creates every table, security rule and function. It is safe to run again.
- Who sees what: your game history and mood only you; your forest tree, name and stats your organisation; mood averages only for groups of 5+ and only for admins.
- Organisation admins: create one in **Me**, share the join code, upload a logo, export achievements from the dashboard.

## Still to do

- Google and Facebook sign-in (needs app keys from Google Cloud and Meta)
- A real email sender (Resend or SMTP) so sign-up confirmation and password reset emails reach everyone
- The remaining 14 games in the library
- Reminders so trees don't wilt
