# Launch promo videos

45-second promos for the four OKJTech products, and a 60-second launch reel that introduces all four. They're made for phones (1080×1920, 9:16), loop cleanly, and each one uses its own product's colours, fonts, logo and original music.

| Video | For | Look and sound |
|---|---|---|
| `videos/naoa.mp4` | Couples and wedding planners | Ivory and cinnamon, Cormorant Garamond and Great Vibes; warm afro-pop |
| `videos/najenga.mp4` | Homeowners, managers, contractors | Chalk Blueprint (OpenMotion style): chalk lines sketch each device on a maroon-black grid, then the screen fills in; Figtree; steady build. Source: `products/najenga-blueprint` |
| `videos/tfe.mp4` | Football fans and travel partners | Pitch-black and TFE red, Figtree, pitch markings; stadium beat |
| `videos/tenafi.mp4` | Hosts, hotels and local businesses | Ink and TenaFi yellow, Figtree, signal waves; afro-house groove |
| `videos/okjtech-reel.mp4` | The launch overview | The platform first: "One platform for" weddings, construction, sports travel and hospitality, then "Just built different." Then 13.85 s of each product (its opening and its strongest features, `CLIPS` in `tools/reel.sh`), ending on the four logos in a row and "Built for Africa, Built Different." Square versions of every video are in `videos/square/` |

Every promo has the same build: the product's logo and tagline, sixteen features at 2.5 s each (one bar of music, so every cut lands on a downbeat), then the logo again with a call to action. Devices stay still and only the screens move: an iPhone for phone screens, a laptop for dashboards. Between devices, the old one leaves before the new one rises in; on the phone, the next page pushes the last one out.

## Scripts

**Naoa:** Plan your wedding with Naoa. Your wedding, set up in minutes. A plan that knows your traditions. Every guest, in one list. Design invitations your way. Guests reply from their phone. Seating plans, drag and drop. Drop in an invoice, Naoa reads it. Paste your M-Pesa, payments recorded. Every shilling, in its place. Book vendors, terms up front. Hour by hour, checked for you. Rooms for your guests. Every date, in one place. A website for your guests. Your whole team, on one page. Everything, at a glance. *Start planning today, naoa.okjtech.co.ke.*

**Najenga:** Build it right. Keep every shilling in sight. Every build, at a glance. Your floor plan, room by room. Watch it rise, in 3D. Measured against the drawing. Claude checks every photo. Your week, written up. Sent to the whole team. Every shilling, accounted for. Record costs from your phone. To-dos that find themselves. Reminders on WhatsApp. Every photo, dated for you. The site, week by week. Know where the project stands. The right say for everyone. *Start your first project, najenga.okjtech.co.ke.*

**TFE:** Follow your team. We plan the rest. Pick your matches, build your trip. One price for the whole trip. Book with verified partners. Fly into the stadium. See the view before you buy. Pay now, or spread the cost. Travel with your tribe. Trips you can book for AFCON 2027. Reach fans while they're planning. Price every stand. Sell boxes, whole. Publish your offers, answer requests. Your own page for fans. Coach, teach, play better. An estimate in three steps. Your matchday, in your pocket. *Let's build your matchday, tfe.okjtech.co.ke.*

**TenaFi:** Turn your WiFi into growth. Rentals, businesses & events. Guests log in to your brand. Messages they actually read. More reviews, more regulars. WiFi that earns Google reviews. Sell extras, paid by M-Pesa. Know who came to your event. Not just who bought a ticket. Same internet, more guests. We install it, on your internet. Real hosts, real results. Fill more empty nights. Watch your growth, month by month. One login page, every tool. Free for 3 months, the device is yours (then from KES 1,500 a month). We set it up, you grow. *See TenaFi working, tena-fi.com.*

The exact words, timings and what each screen does are in each `products/<name>/product.js` (Najenga: `products/najenga-blueprint/index.html`). The newest features' screens (Naoa's document reading, M-Pesa messages, run-sheet, guest stays and calendar; TFE's stadium, seat pricing and hospitality boxes; Najenga's floor plans, checkpoints, reports and to-dos) were captured from each product's own frontend with demo data.

## Where the screens come from

All screens are real ones from the products. None are mock-ups.

- **Naoa:** Naoa's marketing screenshots and clips (`frontend/public/marketing` in the Naoa repo).
- **Najenga:** its dashboard screenshots (`public/marketing`), a phone snapshot from its visual tests, and its live public pages.
- **TFE:** its fan, partner and school screens (`public/assets/img/landing-v2`) and its live public pages.
- **TenaFi:** its guest and host phone screens (`public/legacy/assets/v2`, plus the two report screens on tena-fi.com/hosts) and its live public pages.

Before posting, check that the claims still hold, such as TenaFi's pricing and TFE's AFCON 2027 packages. TenaFi's video has no host dashboard screen. If one becomes available, add it to `products/tenafi/screens` and use it in `product.js`.

## Changing and re-rendering

`player.html` is the shared Three.js player; each product's `product.js` holds its theme, scenes and screen script. Open the player in a browser (served over HTTP from a product folder after one `render.sh` run) to watch it live, with sound, chapters and keyboard arrows.

Requirements: Node with Playwright and its Chromium, Python 3 with numpy and scipy, and ffmpeg.

```bash
cd launch/promo-videos/tools
```

```bash
./render.sh tenafi preview "3.6,11.2,26.4"
```

```bash
BARS=18 SECONDS_=45 ./render.sh tenafi
```

```bash
./reel.sh
```

- **preview:** renders stills at the times you give into `tools/prev`.
- **full render:** writes `videos/<name>.mp4`. It takes about 15 minutes with software WebGL.
- **reel:** rebuilds `videos/okjtech-reel.mp4` from the four videos.

Fonts are downloaded from Google Fonts on the first run. The music is generated by `tools/music2.py` (Naoa's by `tools/music_naoa.py`); both are seeded, so they give the same track every time.
