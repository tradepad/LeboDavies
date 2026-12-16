# Lebo Davies

The website for **https://lebodavies.com**, rebuilt from the old Wix site as plain HTML and CSS. There's no build step, and it's hosted free on GitHub Pages.

## Files

- `index.html`: the home page (Story, What she does, Ventures, Gallery, Moments)
- `table-manners/index.html`: Table manners, the Lebo’s Table how-it-works films (one `<article class="film">` per film; a film not yet made has the class `soon`)
- `pirate-film/index.html`: PiRate in a minute, the PiRate promo film with scene cards that jump to each moment (each card's `data-seek` is its start time in seconds)
- `pirate-launch/index.html`: the PiRate launch kit, short videos with Share, WhatsApp, Download and Copy link buttons (one `<article class="film share-card">` per video; `data-text` is the message shared with it; a video not yet made can use the class `soon`, as on Table manners)
- `ventures/index.html`: the Ventures page at `/ventures/`, a timeline with one chapter per venture
- `entrepreneur/index.html`: redirects the old `/entrepreneur/` address to `/ventures/`
- `404.html`: shown for any address that doesn't exist
- `assets/css/style.css`: all styling
- `assets/js/main.js`: mobile menu, header, scroll animations, the gallery photo viewer and the live crypto prices on the Ventures page (from CoinGecko; hidden if they can't load)
- `assets/img/`: photos (WebP), logo and icons
- `assets/video/`: videos
- `CNAME`: the custom domain (`lebodavies.com`)
- `robots.txt`, `sitemap.xml`: help search engines find the site

## Hosting

GitHub Pages publishes this branch automatically (**Settings → Pages**). Any change pushed here is live within a minute or two.

DNS is at Porkbun: four A records point to `185.199.108–111.153`, and `www` is a CNAME to `tradepad.github.io`. `lebodavies.co.za` (GoDaddy) forwards to `lebodavies.com`.

## Adding photos

Resize new photos to about 1600 px on the long side and save them as WebP (for example with squoosh.app). Put them in `assets/img/`, then copy one of the `<a>…</a>` lines in the gallery in `index.html`.

## Adding a venture

1. In `ventures/index.html`, copy a whole `<section class="chapter" …>` … `</section>` block, paste it in order, and change the `id`, label, logo, name, text and images. Use the class `past` for a closed venture, `now` for the current one and `next` for one in development; add `flip` to put the pictures on the left on desktop.
2. Add a card for it to the `journey` row at the top of `ventures/index.html` and in the Ventures section of `index.html`, linking to `/ventures/#<the new id>`.
