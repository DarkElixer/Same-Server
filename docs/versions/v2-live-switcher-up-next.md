# v2 – Live switcher and Up Next (`510edaf`)

## What changed
- **Channel drawer** on the live player: sibling channels from the same category, "Channels" button in the top bar, click to switch (replaces history entry). Category is passed through route state from `LiveChannels`. Direct links get no drawer.
- **Up Next card** restyled flat (stone surface, green accent, no violet).
- **Up Next timing:** the 10-second countdown starts when 10 seconds remain in the episode. `HlsPlayer` has a new unthrottled `onProgress` prop; `SeriesPlayer` keeps the countdown per episode.

## Known gaps
- Drawer "now playing" line is blank; drawer is hidden in fullscreen.

## Not verified
Countdown timing and channel switching were never tested by hand.
