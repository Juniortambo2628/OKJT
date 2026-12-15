# Launch promo videos

45-second promos for the four OKJTech products and Tibu, a 67-second video of the OKJT integrations, a 48-second video of the studio's work by sector, and a 60-second launch reel that introduces the four products. They're made for phones (1080×1920, 9:16), loop cleanly, and each one uses its own product's colours, fonts, logo and original music.

| Video | For | Look and sound |
|---|---|---|
| `videos/naoa.mp4` | Couples and wedding planners | Ivory and cinnamon, Cormorant Garamond and Great Vibes; warm afro-pop |
| `videos/najenga.mp4` | Homeowners, managers, contractors | Chalk Blueprint (OpenMotion style): chalk lines sketch each device on a maroon-black grid, then the screen fills in; Figtree; steady build. Source: `products/najenga-blueprint` |
| `videos/tfe.mp4` | Football fans and travel partners | Pitch-black and TFE red, Figtree, pitch markings; stadium beat |
| `videos/tenafi.mp4` | Hosts, hotels and local businesses | Ink and TenaFi yellow, Figtree, signal waves; afro-house groove |
| `videos/integrations.mp4` | Businesses that need payments, invoicing, messaging, AI or collaboration connected | Near-black and OKJT gold, Figtree; the reel's music. Made with `focus.html`: each recording fills the frame blurred, and the part that matters rises into focus over it, as a flat phone or a clean card, arriving from blur and leaving into it. 67 seconds, grouped by need, recorded in four projects: M-Pesa, a quote sent and paid, the invoice and the SMS/WhatsApp/email alerts in Wisdom Nursery; guest orders, an SMS campaign and guest WiFi in TenaFi; WhatsApp filing, Claude's photo check, the weekly report and the 3D build in Najenga; Claude reading an invoice, presence, version history, roles and passkeys in Naoa. eTIMS is left out until it is finished |
| `videos/tibu.mp4` | Hospitals, clinics and health centres | Plum-black and Tibu pink, Source Sans 3; focus player. One patient through the real Tibu dashboard: reception, triage, doctor, lab, pharmacy, then her record from another Tibu hospital by SMS consent |
| `videos/sectors.mp4` | Organisations choosing a studio, by sector | Near-black and OKJT gold, Figtree, the reel's music; focus player. Sixteen live sites from okjtech.co.ke/projects, grouped as the studio groups them: health (Tibu, Nyalife), legal & policy (Lawyers Hub, Dickson Gitonga), construction & engineering (Najenga, TAMCON), events (Naoa, Africa Law Tech Festival, TFE), commerce (Kuba, Wisdom Capital), nonprofits & education (HUCAA, The Good Kenyan Foundation), automotive (South Ring Autos), advisory (Nissi Insights), ending on the studio's own projects page |
| `videos/naoa-vendors.mp4` | Couples looking for venues and vendors; vendors and venues | About 60 s. Warm brown and gold, Cormorant Garamond with a Great Vibes script, Naoa's music (own seed); focus player. Opens on a full-bleed venue photo, title bottom-left. The directory on a phone (eTIMS filter), a venue's storefront and terms, comparing venues in the dashboard, the capacity check ("Terrace holds at most 80"), booking on their terms, payment dates on the calendar, Naoa reading an invoice, paying by M-Pesa prompt, pasted M-Pesa messages recorded, what Naoa checked about a vendor and M-Pesa prompts to their own paybill, confirming a booking |
| `videos/naoa-traditions.mp4` | Couples planning customary ceremonies | About 60 s. Olive and ochre, Playfair Display with an Allura script, Naoa's music (own seed); focus player. Opens on a Maasai ceremony photo, title centred low. The traditions guide on a laptop, Kikuyu's steps on a phone, the Maasai page; then the automatic part: the wizard suggests dates, drafts invitations in English and Kiswahili and adds dated to-dos; ticking to-dos off, suggested tasks, one calendar |
| `videos/hatua.mp4` | Schools, clubs and programmes running hackathons | About 60 s. Deep teal and mint, Ubuntu with IBM Plex Sans eyebrows, the reel's music; focus player. Opens on a full-bleed photo of a team with coloured cards. Recorded in the real app (gen-alpha-hackathon, `claude/hatua-c2-paystack`, run as the Hatua site with sample data): the product site, a new event from a template, the challenge's tracks, white-label colours, a school consenting for its class, check-in at the door, the team draw, the run of show clock, the mentor's team workspace, the live wall and judging on a phone. Ends on "Coming soon", with no prices, while plans and payments are settled. Capture scripts: `products/hatua/capture/` |
| `videos/okjtech-reel.mp4` | The launch overview | The platform first: "One platform for" weddings, construction, sports travel and hospitality, then "Just built different." Then 13.85 s of each product (its opening and its strongest features, `CLIPS` in `tools/reel.sh`), ending on the four logos in a row and "Built for Africa, Built Different." Square versions of every video are in `videos/square/` |

Every promo has the same build: the product's logo and tagline, sixteen features at 2.5 s each (one bar of music, so every cut lands on a downbeat), then the logo again with a call to action. Devices stay still and only the screens move: an iPhone for phone screens, a laptop for dashboards. Between devices, the old one leaves before the new one rises in; on the phone, the next page pushes the last one out.

## Scripts

**Naoa:** Plan your wedding with Naoa. Your wedding, set up in minutes. A plan that knows your traditions. Every guest, in one list. Design invitations your way. Guests reply from their phone. Seating plans, drag and drop. Drop in an invoice, Naoa reads it. Paste your M-Pesa, payments recorded. Every shilling, in its place. Book vendors, terms up front. Hour by hour, checked for you. Rooms for your guests. Every date, in one place. A website for your guests. Your whole team, on one page. Everything, at a glance. *Start planning today, naoa.okjtech.co.ke.*

**Najenga:** Build it right. Keep every shilling in sight. Every build, at a glance. Your floor plan, room by room. Watch it rise, in 3D. Measured against the drawing. Claude checks every photo. Your week, written up. Sent to the whole team. Every shilling, accounted for. Record costs from your phone. To-dos that find themselves. Reminders on WhatsApp. Every photo, dated for you. The site, week by week. Know where the project stands. The right say for everyone. *Start your first project, najenga.okjtech.co.ke.*

**TFE:** Follow your team. We plan the rest. Pick your matches, build your trip. One price for the whole trip. Book with verified partners. Fly into the stadium. See the view before you buy. Pay now, or spread the cost. Travel with your tribe. Trips you can book for AFCON 2027. Reach fans while they're planning. Price every stand. Sell boxes, whole. Publish your offers, answer requests. Your own page for fans. Coach, teach, play better. An estimate in three steps. Your matchday, in your pocket. *Let's build your matchday, tfe.okjtech.co.ke.*

**TenaFi:** Turn your WiFi into growth. Rentals, businesses & events. Guests log in to your brand. Nothing without a clear yes. Every yes, saved word for word. Messages they actually read. Reply STOP, and offers stop. More reviews, more regulars. WiFi that earns Google reviews. Sell extras, paid by M-Pesa. Know who came to your event. Not just who bought a ticket. We install it, on your internet. Fill more empty nights. Watch your growth, month by month. One login page, every tool. We set it up, you grow. *See TenaFi working, tena-fi.com.* No prices on screen for now.

**OKJT integrations:** Payments, messages, AI, built in. Customers pay by M-Pesa. Guests order extras, paid on the spot. Price a quote, send it in a click. Paid? The invoice issues itself. Every step sends the right alert. Texts that reach every phone. Updates filed from WhatsApp. Reads the invoice. You check it. Claude checks the site photo. The week, written up for you. Watch the build rise, day by day. See who's here, live. Undo any change, by anyone. Invite people with the right access. Online in seconds, with consent. Signed in with one tap. *Integrate with us, okjtech.co.ke.*

**Tibu:** One patient, every desk connected. Reception: checked in, numbered in order. Triage: vitals taken once, seen by everyone. Doctor: a lab test ordered in seconds. Laboratory: results go straight back to the doctor. Doctor: checked, verified, prescribed. Pharmacy: dispensed from the same record. Records from other hospitals: the patient's SMS code opens her history (consent first, read-only, ends in 24 h). From Kitui County Referral: the allergy is known before prescribing. For every facility: dispensary to referral hospital. Get started with Tibu, tibu.okjtech.co.ke.

**Studio by sector:** Real platforms, for every sector. Health, Tibu: every facility, one connected system. Nyalife: care, booked from a phone. Lawyers Hub: Africa's digital policy conversation. Dickson, Gitonga Advocates: a private space for every client. Najenga: every build, one shared truth. TAMCON: a portfolio the firm keeps current. Naoa: weddings, planned around tradition. Africa Law Tech Festival: tickets, live updates, the venue map. The Football Experience: the whole trip to the match. Kuba: find, book, chat and pay a pro. Wisdom Capital: farmers order from their phones. HUCAA: graduates reconnect and give back. The Good Kenyan Foundation: from school to dignified work. South Ring Autos: book the service, follow the repair. Nissi Insights: market intelligence, published. The studio: every sector, built end to end. *Build yours with us, okjtech.co.ke.*

**Naoa vendors & venues:** Find the venue. Book it on its terms. Venues and vendors, prices up front. Every storefront, the whole story. Read the terms before you book. Compare them inside your plan. Too many guests? Naoa says so. Book it on their terms. Every balance due, on your calendar. Drop in an invoice, Naoa reads it. Pay the vendor by M-Pesa prompt. Paste your M-Pesa, payments recorded. Checked by Naoa, paid to your paybill. Bookings arrive, confirm in a tap. Find your vendors on Naoa.

**Naoa traditions:** Your traditions, planned for you. Twenty communities, in plain words. Every step, and what it means. Read your partner's side too. Pick your community, Naoa does the rest. Keep only the ones you'll hold. Dates suggested, details filled in. Drafted in English and Kiswahili. Events and to-dos, made for you. Tick them off as you go. Missed something? Naoa suggests it. Every ceremony, every deadline. Plan your ceremonies on Naoa.

The exact words, timings and what each screen does are in each `products/<name>/product.js` (Najenga: `products/najenga-blueprint/index.html`). The newest features' screens (Naoa's document reading, M-Pesa messages, run-sheet, guest stays and calendar; TFE's stadium, seat pricing and hospitality boxes; Najenga's floor plans, checkpoints, reports and to-dos) were captured from each product's own frontend with demo data.

## Where the screens come from

All screens are real ones from the products. None are mock-ups.

- **Naoa:** Naoa's marketing screenshots and clips (`frontend/public/marketing` in the Naoa repo).
- **Najenga:** its dashboard screenshots (`public/marketing`), a phone snapshot from its visual tests, and its live public pages.
- **TFE:** its fan, partner and school screens (`public/assets/img/landing-v2`) and its live public pages.
- **TenaFi:** its guest and host phone screens (`public/legacy/assets/v2`, plus the two report screens on tena-fi.com/hosts) and its live public pages. The privacy scenes: the guest WiFi page's consent boxes, drawn from `resources/views/portal` (splash template, its own styles and consent wording) for the café demo; the host's guest record (`Host/Guests/Show`) from its frontend with demo data; and a WhatsApp chat carrying TenaFi's real opt-out footer and STOP reply (`OptOutService`). The pricing strip and Pricing heading were covered on the two homepage screens.
- **OKJT integrations:** screen recordings (frame sequences, `rec_*`) of real frontends with demo data, plus four stills (`still_*`). Wisdom Nursery ran as the full app locally: the quote request, Filament "Save and send", the pay page and the alert log are real; M-Pesa's answer was posted to the kit's callback route as Safaricom would, and SMS went to a local stand-in for Africa's Talking (WhatsApp is on the log driver, so it shows "logged"). The invoice still is the app's own PDF. TenaFi's WiFi page is its public `/demo` ("nothing you type is saved"); its guest orders and campaign studio ran through an Inertia harness. Najenga and Naoa ran their real frontends with each page's data mocked (Naoa through its visual tests' mocks): the 3D view's Play, the photo check (Claude's answer is mocked), the document reader's stages, version history and restore, the share dialog. Passkey sign-in uses a stand-in for the phone's passkey prompt. Laptop scenes are cropped closer.
- **Tibu:** recorded in a local copy of the Tibu dashboard with its demo facilities (Demo Clinic and Kitui County Referral Hospital) and demo patients. Each step is the real app, signed in as that role. The consent code was read from the local SMS log, and Kitui's record for the patient was filled in locally. The closing website still is from tibu.okjtech.co.ke.

- **Studio by sector:** each client's live site, recorded in a browser (1440×900 desktop or a 390 px phone) scrolling from its homepage after accepting its cookie banner; the lines follow each project's description on okjtech.co.ke/projects. OmniShop (omnispace3d.com) is left out because its homepage didn't render in the recording browser; Mizizi, Silversky and Tena didn't load from the recording machine.
- **Naoa vendors & venues, Naoa traditions:** screen recordings (frame sequences, `rec_*`) of Naoa's real frontend (its Vite dev server) with the API mocked with demo data: demo storefronts using Naoa's own marketing photos, a demo Kikuyu plan and its to-dos. The opening photos are Naoa's marketing photos (`ceremony-1`, `tradition-maasai-2`). Phone scenes are 390 px at 1.5×, scrolled by real touch drags (native momentum); laptop scenes 1440×900. Scenes play at about real speed (1–1.3×).

Before posting, check that the claims still hold, such as TFE's AFCON 2027 packages. TenaFi's video has no host dashboard screen. If one becomes available, add it to `products/tenafi/screens` and use it in `product.js`.

## Changing and re-rendering

`player.html` is the shared Three.js player; each product's `product.js` holds its theme, scenes and screen script. Open the player in a browser (served over HTTP from a product folder after one `render.sh` run) to watch it live, with sound, chapters and keyboard arrows. `focus.html` is a 2D player for screen recordings (blurred recording behind, the key part in focus); a product opts in with `player: 'focus'` and gives each scene a `src` (a recording or a still) and an optional `crop` box, or two boxes to pan between.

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
