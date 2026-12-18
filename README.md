# Japan trips

An interactive map of Japan built from my saved travel reels: places to eat, sights, festivals, flowers, snow and stays, with the best months for each.

It has four trip plans, each with day-by-day transport and fares:

- Tokyo, Fuji and Kansai (12 days)
- Hokkaido in winter (9 days)
- Late-summer fireworks in Tohoku (6 days, with a full plan and budget)
- Kyushu and the Seto Inland Sea (10 days)

## Files

- `index.html`: the page layout.
- `style.css`: the look, including the phone layout, night map and printable booklet.
- `data.js`: the content: places, trips, transport and fares, months and tips.
- `app.js`: the map and everything you can press: the "Is it on the map?" search, filters, trip playback, seasonal colours and effects, night fireworks, place cards and trip booklets.
- `japan-geo.json`: the map of Japan's prefectures and its neighbours that the page draws.
- `tools/make-map.mjs`: rebuilds `japan-geo.json`. Run `npm install`, download the Natural Earth file named at the top of the script into `tools/`, then `npm run map`.

## Viewing it

The page loads its files with `fetch` and scripts, so open it through a web server rather than by double-clicking the file:

```
python3 -m http.server
```

Then go to http://localhost:8000. Turning on GitHub Pages for this repository also works.

Fares were checked in December 2026; ones marked "estimate" on the page are rough figures.

## Credits

Coastlines are from [Natural Earth](https://www.naturalearthdata.com/) (public domain), through the `world-atlas` package and the Natural Earth admin-1 file. Mountain heights are rounded figures. The page uses [Apache ECharts](https://echarts.apache.org/).
