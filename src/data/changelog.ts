/** What's New, newest first (also in CHANGELOG.md for the GitHub releases). */
export const CHANGELOG: Array<{ version: string; date: string; items: string[] }> = [
  {
    version: '1.0.11',
    date: '2026-12-31',
    items: [
      'Opening a show in the Episode Queue shows its episodes at once: the queue’s episode lists now load ahead of time'
    ]
  },
  {
    version: '1.0.10',
    date: '2026-12-27',
    items: [
      'Faster sync when you open the app: the sync file downloads compressed (about 8× smaller), changes from your other devices show before anything uploads, and Google sign-in gets ready while the app opens'
    ]
  },
  {
    version: '1.0.9',
    date: '2026-12-27',
    items: [
      'Shows opens with your progress right away: saved show details are used at once and refreshed in the background, sync with your other devices goes first, and shows you’re caught up on no longer flash into the Watchlist row while loading'
    ]
  },
  {
    version: '1.0.8',
    date: '2026-12-21',
    items: [
      'Behind-the-scenes changes to in-app updates; nothing new on macOS, Windows or Android'
    ]
  },
  {
    version: '1.0.7',
    date: '2026-12-21',
    items: [
      'Behind-the-scenes build changes; nothing new on macOS, Windows or Android'
    ]
  },
  {
    version: '1.0.6',
    date: '2026-12-21',
    items: [
      'Behind-the-scenes build changes; nothing new on macOS, Windows or Android'
    ]
  },
  {
    version: '1.0.5',
    date: '2026-12-20',
    items: [
      'The Watchlist row on Shows now lists the same shows as the Episode Queue: shows you’re caught up on leave it (they’re in Library → Caught Up) and come back when a new episode airs'
    ]
  },
  {
    version: '1.0.4',
    date: '2026-12-20',
    items: [
      'Sync with Google is now near-live: a change you make reaches your other devices within seconds, and an open app picks up changes from your other devices within about 10 seconds',
      'Opening the app or switching back to it fetches your latest changes faster',
      'A thin bar across the top shows while changes from your other devices are loading',
      'Search starts fresh each time you come back to the Search tab'
    ]
  },
  {
    version: '1.0.3',
    date: '2026-11-23',
    items: [
      'New app icons in Settings → App Icon: the WatchList monitor in eight new colours (Ocean, Emerald, Violet, Sunset, Gold, Graphite, Midnight, Daylight) and in eight art styles (Pixel Art, Watercolour, Oil Paint, Neon Sign, Paper Cut-Out, Blueprint, Stained Glass, Synthwave)',
      'On a Mac the dock icon changes, on Windows the taskbar icon, and on Android the launcher icon (once you leave the app)'
    ]
  },
  {
    version: '1.0.0',
    date: '2026-11-18',
    items: [
      'A new look inspired by Showline: condensed headlines, show pages with Details, Progress and Cast & Crew',
      'Shows: your pinned Watchlist (scrolls sideways with the mouse wheel), an Episode Queue you can open and scroll through, this week’s episodes and upcoming seasons',
      'Movies: your Watchlist with runtimes, upcoming releases and recently watched',
      'Library at a glance: shows in Watchlist, Watch Later, Caught Up and Finished; movies in Watchlist, Watch Later and Watched',
      'Wallpapers: six built in, or import your own picture (Settings → Theme & Wallpaper)',
      'Discover: recommendations from your library, trending and most anticipated',
      'Search your library or all of TMDB, with recent searches',
      'Show pages with progress, seasons, cast, where to watch, trailers and more like it',
      'Episode Scorecard: every episode’s rating in a season-by-season grid',
      'Calendar of new episodes and movie releases as a list, a week or a month, with new-episode alerts',
      'History with watch time by month',
      'Discover what’s trending, popular, airing and coming soon',
      'Sync with Google across your devices',
      'Report a bug or request a feature from the app (Send feedback in the sidebar, or Settings)',
      'A new app icon',
      'In-app updates'
    ]
  }
]
