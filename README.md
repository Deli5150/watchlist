# WatchList

Track the shows and movies you watch — inspired by the iOS app Showline. For **macOS**, **Windows**, **Linux** and **Android**.

- **Up Next** — the next episode of every show you're watching; mark it watched in one click (with Undo, and an offer to mark earlier episodes too).
- **Library** — shows in Watchlist, Watch Later, Caught Up and Finished; movies in Watchlist, Watch Later and Watched; your ratings and sorting.
- **Show and movie pages** — backdrop, progress, seasons and episodes, skippable seasons, cast, where to watch in your region, trailer, collections and recommendations.
- **Scorecard** — every episode's rating in a season-by-season grid.
- **Calendar** — new episodes and movie releases as a list, a week or a month, with desktop new-episode alerts.
- **History** — watch time, episodes, shows and movies by year, a monthly chart, and editable watch dates.
- **Discover and Search** — trending, popular, airing today, in theaters, coming soon, top rated, genres; search shows, movies and people.
- **Sync with Google** — your library and history in a private Google Drive app folder, merged per item across devices.
- **In-app updates** from GitHub Releases, backups (JSON) and history export (CSV), 9 themes, 6 wallpapers (or your own picture), 8 languages.

## Install

Download the latest version from [Releases](https://github.com/Deli5150/watchlist/releases/latest): the `.dmg` for macOS, `WatchList-Setup-….exe` for Windows, the `.apk` for Android, or the `.flatpak` for Linux. WatchList updates itself after that.

### Linux (Flatpak)

1. Install Flatpak if your distribution doesn't have it (Fedora, Linux Mint and Pop!_OS do; on Ubuntu or Debian run `sudo apt install flatpak`), see [flatpak.org/setup](https://flatpak.org/setup/).
2. Add Flathub, where the Electron runtime WatchList needs comes from:
   ```sh
   flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
   ```
3. Download `WatchList-<version>-x86_64.flatpak` from the latest release and install it (it fetches the runtime the first time):
   ```sh
   flatpak install --user ~/Downloads/WatchList-*-x86_64.flatpak
   ```
4. Open WatchList from your applications menu, or run `flatpak run app.watchlist.tracker`.

To update by hand instead of in the app, install the newer `.flatpak` the same way, adding `--reinstall` (your library is kept). To remove it: `flatpak uninstall app.watchlist.tracker` (add `--delete-data` to remove your library too). If the menu doesn't show WatchList right after installing, log out and back in.

## Screenshots

### Desktop (macOS / Windows)

| | |
|---|---|
| ![Shows](docs/screenshots/desktop-shows.png) | ![Show page](docs/screenshots/desktop-title.png) |
| ![Progress](docs/screenshots/desktop-progress.png) | ![Library](docs/screenshots/desktop-library.png) |
| ![Discover](docs/screenshots/desktop-discover.png) | ![Calendar](docs/screenshots/desktop-calendar.png) |
| ![History](docs/screenshots/desktop-history.png) | ![Movies](docs/screenshots/desktop-movies.png) |

### Android

<img src="docs/screenshots/android-shows.png" width="24%" alt="Shows on Android"> <img src="docs/screenshots/android-title.png" width="24%" alt="Show page on Android"> <img src="docs/screenshots/android-library.png" width="24%" alt="Library on Android"> <img src="docs/screenshots/android-discover.png" width="24%" alt="Discover on Android">

## Data sources

The same sources Showline's features come from:

- **[TMDB](https://www.themoviedb.org)** — shows, movies, seasons, episodes, people, ratings and all artwork. *This product uses the TMDB API but is not endorsed or certified by TMDB.*
- **[JustWatch](https://www.justwatch.com)** — "Where to watch" availability, through TMDB's watch-provider data.

## Development

```sh
npm install && (cd desktop && npm install)
cp .env.example .env    # add EXPO_PUBLIC_TMDB_KEY (and the Google client for Sync)
npm run dev             # Expo dev server + the desktop app, live reload
npm test && npm run typecheck
```

### TMDB

Get a free API key at themoviedb.org → Settings → API, and put either the API key or the read access token in `.env` as `EXPO_PUBLIC_TMDB_KEY`. It's built into the app.

### Sync with Google

Google Cloud project "WatchList", scope `drive.appdata` (+ email). Desktop OAuth client id/secret go in `.env` (`WATCHLIST_GOOGLE_CLIENT_ID`, `WATCHLIST_GOOGLE_CLIENT_SECRET`); Android needs an Android OAuth client with the release key's SHA-1.

## Building

```sh
npm run dist:desktop    # dist/: WatchList-<v>.dmg, WatchList-<v>-mac.zip, WatchList-Setup-<v>.exe
npx expo prebuild --platform android && npm run dist:android   # APK (release key: credentials/, passwords in ~/.gradle/gradle.properties)
npm run release         # GitHub release for package.json's version, notes from CHANGELOG.md
```

The Linux Flatpak (`WatchList-<v>-x86_64.flatpak`) is built on GitHub by `.github/workflows/flatpak.yml` when a release is published, and attached to it (repo secrets: the `.env` values). Install steps: see Install → Linux above.

The version lives only in the root `package.json`. The updater only offers higher versions, so bump it for every release.

## License

MIT
