# WCM Intramurals

A modern intramural sports league web app built for a ~300–400 person school community (`wcm-intramurals`). Tracks overall Commissioner's Cup standings across all sports, per-sport rankings & schedules, and individual team schedules.

## Features

- **Overall Standings (`/`)**: Commissioner's Cup leaderboard combining all sports with overall rank, total Cup points, aggregate W-L-T record & win %, per-sport placement breakdown, recent form, quick sport cards, and upcoming matchups across 6 color teams (Red, Orange, Yellow, Green, Blue, Purple).
- **Sports Directory & Per-Sport Views (`/sports`, `/sports/:sportId`)**: Sport-specific standings (W-L-T, points, sport-appropriate differentials such as PF/PA, GF/GA/GD, Sets, Courts, or Rounds, streak, and Cup points) alongside filterable upcoming schedules and completed results.
- **Team Directory, Schedules & House Rosters (`/teams`, `/teams/:teamId`)**: View any house's overall standing, per-sport rankings breakdown, full multi-sport schedule, and searchable/filterable house roster by class year (`1st Year` through `Post-4th`, with no emails stored).
- **Master Schedule & Scoreboard (`/schedule`)**: League-wide calendar and results filterable by status, sport, and house across all 6 sports (Basketball, Badminton, Volleyball, Futsal, Squash, and Dodgeball).
- **Commissioner Admin Portal (`/admin`)**: Browser-stored commissioner dashboard (with optional local PIN lock) to add/edit/delete games, quick-enter final scores, customize global and per-sport Commissioner's Cup point values by placement, edit house rosters (including bulk paste), manage teams and sports, and export/import JSON backups.

## Customizing League Data

All league metadata, teams, sports, scoring rules, and games live in one centralized file:

- `src/data/leagueData.ts`

Updating `LEAGUE_CONFIG`, `TEAMS`, `SPORTS`, or adding/editing scores in `GAMES` automatically recalculates every sport table, differential, streak, and Commissioner's Cup total.

## Development

```bash
npm install
npm run dev        # Start local dev server at http://127.0.0.1:5173
npm run typecheck  # TypeScript check
npm test           # Run data integrity & standings calculation tests
npm run build      # Typecheck + production build
```
