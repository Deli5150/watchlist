# Changelog

## [1.0.11] - 2026-12-31

Changed
- Opening a show in the Episode Queue shows its episodes at once: the queue’s episode lists now load ahead of time

## [1.0.10] - 2026-12-27

Changed
- Faster sync when you open the app: the sync file downloads compressed (about 8× smaller), changes from your other devices show before anything uploads, and Google sign-in gets ready while the app opens

## [1.0.9] - 2026-12-27

Changed
- Shows opens with your progress right away: saved show details are used at once and refreshed in the background, sync with your other devices goes first, and shows you’re caught up on no longer flash into the Watchlist row while loading

## [1.0.8] - 2026-12-21

Changed
- Behind-the-scenes changes to in-app updates; nothing new on macOS, Windows or Android

## [1.0.7] - 2026-12-21

Changed
- Behind-the-scenes build changes; nothing new on macOS, Windows or Android

## [1.0.6] - 2026-12-21

Changed
- Behind-the-scenes build changes; nothing new on macOS, Windows or Android

## [1.0.5] - 2026-12-20

Changed
- The Watchlist row on Shows now lists the same shows as the Episode Queue: shows you're caught up on leave it (they're in Library → Caught Up) and come back when a new episode airs

## [1.0.4] - 2026-12-20

Changed
- Sync with Google is now near-live: a change you make reaches your other devices within seconds, and an open app picks up changes from your other devices within about 10 seconds
- Opening the app or switching back to it fetches your latest changes faster
- A thin bar across the top shows while changes from your other devices are loading
- Search starts fresh each time you come back to the Search tab

## [1.0.3] - 2026-11-23

New
- New app icons in Settings → App Icon: the WatchList monitor in eight new colours (Ocean, Emerald, Violet, Sunset, Gold, Graphite, Midnight, Daylight) and in eight art styles (Pixel Art, Watercolour, Oil Paint, Neon Sign, Paper Cut-Out, Blueprint, Stained Glass, Synthwave)
- On a Mac the dock icon changes, on Windows the taskbar icon, and on Android the launcher icon (once you leave the app)

## [1.0.2] - 2026-11-21

Changed
- Setting a show to Finished marks every aired episode watched (Undo in the message puts them back)
- A Finished show that gets new episodes stays Finished but moves to Library → Caught Up, showing how many new episodes there are, and joins the Episode Queue. A Finished show that hasn't ended is listed under Caught Up while you wait for its next season; Finished lists the shows that have ended
- Marking a whole season watched when earlier seasons aren't marked asks whether to mark those seasons too (as marking an episode does; Settings → "Mark earlier episodes too" sets whether it asks)

## [1.0.1] - 2026-11-21

Fixed
- Episode Queue: opening a show's episodes closes the one that was open, so only one show is open at a time (#1)
- Marking episodes on a show's page now updates the Episode Queue for shows TMDB numbers across seasons, like One Piece (season 23 starts at episode 1156). Episodes marked the old way are moved over (#2)
- Upcoming Episodes, the Calendar and episode lists show the day an episode comes out where you are: anime airing after midnight in Japan no longer show up a day late (#3)
- Report a bug or request a feature on phones: the form now opens inside the app, so the type (bug or feature) and the description reach GitHub, not just the title (#5)
- Caught Up: a finished show that gets a new season announced or new episodes goes back to your Watchlist, and shows in Caught Up while you wait (#7)

New
- Where to watch: tapping a service opens the show or movie on that service (The Boys on Prime Video), not just the list of services (#4)
- Library: titles that aren't out yet show when they come out ("Upcoming • October, 2027" and a countdown), or "Unknown Release Date" (#6)

## [1.0.0] - 2026-11-18

First release.

- A new look inspired by Showline: condensed headlines; show pages with Details, Progress and Cast & Crew tabs
- Shows: your pinned Watchlist (scrolls sideways with the mouse wheel), an Episode Queue you can open and scroll through, this week's episodes and upcoming seasons
- Movies: your Watchlist with runtimes, upcoming releases and recently watched
- Library at a glance: shows in Watchlist, Watch Later, Caught Up and Finished; movies in Watchlist, Watch Later and Watched
- Wallpapers: six built in, or import your own picture (Settings → Theme & Wallpaper)
- Discover: recommendations from your library, trending and most anticipated
- Search your library or all of TMDB, with recent searches
- Show and movie pages: progress, seasons, cast, where to watch, collections, more like this
- Trailers and clips play in the app, with Open in YouTube
- Episode Scorecard
- Calendar of new episodes and movie releases: list, week and month views, with new-episode alerts on desktop
- History with watch time by month
- Discover and Search
- Sync with Google
- Report a bug or request a feature from the app (Send feedback in the sidebar, or Settings)
- A new app icon
- In-app updates
