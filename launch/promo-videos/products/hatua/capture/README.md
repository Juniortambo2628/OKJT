# Re-recording the Hatua video

1. In gen-alpha-hackathon (branch `claude/hatua-c2-paystack` or later): `composer install`, `npm ci`, `npm run build`,
   then start the test site as the Hatua install: `HATUA_INSTALL=hatua bash scripts/e2e-server.sh` (port 8123, fresh sample data).
2. `node setup.mjs` renames the sample event to "Nairobi Schools Hackathon".
3. `node flows.mjs checkin school mentor judge wall live site newevent challenge branding` records into `raw/<flow>/`.
4. Teams last, because the draw replaces the sample teams: check everyone in first
   (`php artisan tinker --execute="App\Models\Registration::where('status','confirmed')->update(['status'=>'checked_in','checked_in_at'=>now()]);"`
   with `DB_CONNECTION=sqlite DB_DATABASE=database/e2e.sqlite`), then `node flows.mjs teams`.
5. Each scene's window (seconds after the flow's first mark) and length are in the header of `../product.js`'s
   frame counts: frames are sampled evenly over the window at 25 per second of screen time (about 1.3x speed).

The windows used (flow, from s, to s, scene s): site 0–6.5 (5.0), newevent 0.3–7.3 (5.2), challenge 2.4–9.0 (5.0),
branding 0.4–7.1 (5.0), school 0.2–6.9 (5.2), checkin 0.2–6.2 (4.6), teams 0.2–6.9 (5.2), live 0.3–5.9 (4.4),
mentor 1.0–6.8 (4.8), wall 10.0–15.9 (4.6), judge 0–6.3 (5.0). The raw frames are 40 ms apart, so frame i of a
scene is raw frame round((from + (to − from) · i / (n − 1)) / 0.04), written as `screens/rec_<scene>_NN.jpg`.
The music: `music.env` (the reel preset of `tools/music2.py`); `render.sh` makes it when `music.wav` is missing.
