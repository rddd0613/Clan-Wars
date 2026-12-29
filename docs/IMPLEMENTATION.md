# Clan Wars: implementation notes

## Setup

1. Create a Supabase project. Open the SQL Editor and run the files in `supabase/migrations` once, in order.
2. Copy `.env.example` to `.env.local` and fill it in:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: from the project's API settings. These are public.
   - `SUPABASE_SECRET_KEY`: from the same page. Server only. Never give it a `NEXT_PUBLIC_` name.
   - `DEVICE_COOKIE_SECRET`: a random string of at least 32 characters. Do not change it during a competition, because every device would be able to vote again.
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`: from a free Cloudflare Turnstile widget in Managed mode. Add your site's domain and `localhost` to its hostnames. Votes are refused until both are set.
3. Run `npm install`, then `npm run dev`, and open http://localhost:3000.

To deploy, import the project into Vercel (or any host that runs Next.js), add the same six variables, and deploy. Use HTTPS: the device cookie is not stored over plain HTTP in production. The public variables are built into the pages, so redeploy after changing them.

## Database

| Table | Purpose | Main constraints |
| --- | --- | --- |
| `competition` | Map size, start time, end time | One row only. The end is exactly 24 hours after the start. The times cannot change once set. |
| `clans` | Name, color and order of the six clans | Unique name and color. Positions 1 to 6 only. Clans cannot be added, edited or removed. |
| `participants` | Hash of each anonymous device ID that voted | Unique hash |
| `territories` | One row per claimed square | The square is the primary key. The participant is unique. Rows cannot be edited or deleted. |

Everyone can read the competition, clans and territories. Nobody can read participants through the API. No API role, including the secret key, can write to a table directly. Votes go through `claim_territory`, which only the server can call.

## How a vote works

1. The first page load sets a random ID in a signed, HttpOnly cookie that lasts 400 days. Page scripts cannot read it, and an edited cookie is rejected.
2. Cloudflare Turnstile checks that the visitor is human. The check starts when they pick a clan, so it is usually done before they claim. Most people see nothing. Some are asked to tick a box.
3. The browser sends the clan, the square and the Turnstile token to `/api/vote`. The server confirms the token with Cloudflare, reads the ID from the cookie and passes its hash to `claim_territory`.
4. The function locks the competition row, so votes are handled one at a time. It checks the time, the device and the square, then saves the claim.
5. If this is the first claim, the start and end times are saved in the same transaction.

If two people choose the same square, one gets it. The other is told it was taken and keeps their vote.

## Time and status

Status is calculated from the database clock on every request: `waiting` with no start time, `active` before the end time, `ended` after it. No scheduled job is needed, and votes are refused after the end time even if nobody has the site open.

Browsers receive the server time and count down from it, so a wrong clock on a visitor's device has no effect.

## Live updates

Supabase Realtime sends each new claim to every open page. Pages also reload the full state when they connect, when the tab becomes visible, and when the network returns. A visible page checks every 15 seconds while disconnected and every 60 seconds otherwise, so a dropped connection repairs itself.

## Design system

Colors and type sizes are defined in `app/globals.css`. Desktop starts at 1024px.

| Style | Font | Desktop | Mobile | Used for |
| --- | --- | --- | --- | --- |
| `type-hero` | Hubot Sans 800 | 40px | 28px | Winning clan |
| `type-title` | Hubot Sans 800 | 18px | 18px | Map title |
| `type-section` | Hubot Sans 800 | 18px | 18px | Logo and section titles |
| `type-name` | Hubot Sans 800 | 14px | 13px | Clan names and messages |
| `type-body` | Hubot Sans 400 | 12px | 12px | Sentences |
| `type-value` | Hubot Sans 700 | 12px | 12px | Numbers, countdown and buttons |
| `type-label` | Hubot Sans 400 | 12px | 12px | Labels and navigation |
| `type-tag` | Hubot Sans 500 | 8px | 8px | "Your clan" tag |

## Splash and link preview

The splash plays once per browser session. A tap skips it, and it is off for visitors who prefer reduced motion. The image shown when the link is shared is `app/opengraph-image.png`.

## Checks

Run `npm run typecheck`, `npm run lint` and `npm run build` before each deploy.

## Limits of voting without login

The one-vote rule applies to a browser, not a person. Someone can vote again by using another browser or device, clearing their cookies, or using private browsing. Turnstile makes automated voting much harder, but it does not stop a person from voting again by hand. Preventing that fully needs verified accounts.

## Competition rules worth knowing

- The map has 2,500 squares (50 by 50), so at most 2,500 devices can vote. It grew three times while voting was open, and `side` in `arena_state` is the current width and height. `getLayout` keeps every earlier square in place and puts the new ones around them. `arena_state` still returns the older `columns`, `rows` and `mapSize` values so pages opened before the last change keep working. If it fills early, the countdown continues and the results open when it ends. When every square is claimed, the result is shown right away while the countdown keeps running.
- Votes, claimed squares and players are always the same number, because each vote claims one square.
- Clans tied for first place are joint champions.

## Starting over after a test

This permanently deletes every vote. Run it in the Supabase SQL Editor:

```sql
truncate public.territories, public.participants, public.competition;
insert into public.competition default values;
```
