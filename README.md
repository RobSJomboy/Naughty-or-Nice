# Naughty or Nice (Talkin' Baseball)

- `index.html`: control page. Click a team to hang its tag, then ← naughty / → nice.
- `graphic.html`: OBS Browser Source, 1920×1080, transparent. 528×1004 column at x 1392, y 38 (Savant Spotlight's right-hand frame).
- `ticker.html`: OBS Browser Source, 1920×1080, transparent. 80px scarf, bottom edge 92px up, just over the title bar. Stops at the graphic when it is up.
- `?room=` must match on all three (default `naughty-nice`). `?bg=1` adds a grey background for checking.

State goes over the Jomboy Cloudflare relay. `knit.js` holds the stitch charts, `nn.js` the graphics and transport.

**Write-ins:** the control page's "Write in your own" box adds any name (plus an optional picture link). Without a picture it gets a holly sprig. Write-ins ride along in the state as `custom`.
Bump `?v=` on the script and style tags when the files change, so OBS doesn't keep old copies.
