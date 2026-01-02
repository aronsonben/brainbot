# Brainbot (Mac Local Only)

This template should help get you started developing with Tauri, React and Typescript in Vite.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)


## Tech Stack

- **Tauri** - Native Mac desktop app (lightweight ~10MB vs Electron's 150MB+)
- **React + TypeScript + Vite** - Fast frontend with type safety
- **TailwindCSS** - Minimalist dark theme with custom brain color palette
- **Zustand** - Lightweight state management with localStorage persistence
- **@dnd-kit** - Accessible drag-and-drop for ranking

### Run & Build

To run: 
`npm run dev`

To build:
`source "$HOME/.cargo/env" && npm run tauri build`

This will create a `.dmg` installer in `src-tauri/target/release/bundle/dmg`.

## Screens & Views

- **HomeScreen** - New braindump, history, all-time board access, recent sessions
- **BraindumpScreen** - Multi-line textarea for task entry
- **RankingScreen** - 4-step drag-drop ranking carousel (Priority → Shininess → Quickness → Impact)
- **ResultsScreen** - Final scores with visual breakdown bars
- **HistoryScreen** - View/continue/delete past sessions
- **AllTimeScreen** - Aggregated leaderboard with longevity bonus

## Scoring Algorithm

The tasks are ranked using the following weighted algorithm:
```
Score = (Priority × 35%) + (Quickness × 25%) + (Impact × 30%) − (Shininess × 10%)
AllTimeScore = avgScore × 1.15^(appearances-1)
```

