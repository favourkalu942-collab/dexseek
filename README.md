# DexSeek

Find the right hands for every job. Compare skilled artisans and contact them directly by call, WhatsApp or in-app message. DexSeek has no bookings, quotes or payments, and no middleman.

DexSeek is open to everyone, and the brand and copy are not tied to any city. Artisans are **live in Ibadan** first, and the home page badge reads "Live in Ibadan · More cities coming soon". The location field accepts any Nigerian city or area. Searches for Ibadan or any Ibadan area (Bodija, Ring Road, Challenge, Agodi GRA, Dugbe, Akobo, Mokola, Jericho and others) show results. Any other place shows "No artisans in [city] yet" with a **Notify me** email form. Artisans who sign up from another city are added to an artisan waitlist, and no account or public profile is created for them. Waitlist requests are saved in the browser (`waitlist` in the stored data).

## Run it

Open `index.html` in a modern browser while you're online. React, htm, the font and the photos load from CDNs. There's no build step and no server.

## Sample accounts

| Role | Email | Password |
|---|---|---|
| Customer | ada@example.com | password123 |
| Artisan (electrician) | adebayo@example.com | password123 |

The login page has one-click buttons for both accounts.

## Pages

| Page | Route | What it does |
|---|---|---|
| Home | `/` | Search, trades, featured artisans, how it works, trust and safety |
| Find artisans | `/search` | Search with filters for trade, Ibadan area, price, rating, availability, experience and Verified, plus sorting and list or grid view |
| Artisan profile | `/artisan/:id` | Call, WhatsApp, Message, Save, Write a review, Report |
| Sign up / Log in | `/signup`, `/login` | Includes forgot and reset password |
| Saved artisans | `/saved` | For customers |
| Messages | `/messages` | For customers and artisans |
| Become an artisan | `/become-artisan` | Leads to `/join` (account), then `/pro/setup`: profile, services and photos, contact and hours, optional ID check, publish |
| Artisan dashboard | `/pro` | Profile views, contact clicks (call, WhatsApp, message), reviews with replies, hide or show profile, optional verification |
| Safety tips | `/safety` | |
| Support | `/support` | FAQs, contact form, reset demo data |
| About | `/about` | Vision, why people use DexSeek, sample stats, links to find or join |
| Terms and Conditions | `/terms` | Draft. Have a lawyer review it before launch |
| Privacy Policy | `/privacy` | Draft. Have a lawyer review it before launch |

## Sample data and simulation

- **Sample data:** all artisans, reviews, home and About page stats, and the sample artisan's dashboard numbers are sample data, and the UI labels them that way.
- **Placeholder numbers:** sample artisans have placeholder phone numbers, so Call and WhatsApp show the number but never dial or open a chat. For artisans created in the browser, these buttons use real `tel:` and `wa.me` links.
- **Simulated replies:** sample artisans and customers reply to messages automatically.
- **Live tracking:** profile views (once per browser session) and contact clicks are counted for real and appear on the artisan's dashboard.
- **ID checks:** a submitted ID goes to "check pending". There's no admin side, so nothing ever approves it in this prototype. ID photos are not stored.
- **Storage:** all data lives in `localStorage` under `dexseek_state_v2`. To start fresh, use **Support → Reset demo data**.

## Brand

- **Name:** DexSeek. In the logo, "Dex" is navy `#0B2A59` and "Seek" is bright blue `#1456D9`. On the dark footer the logo uses white and light blue so it stays readable.
- **Colours:** navy `#0B2A59`, bright blue `#1456D9`, white and `#F5F9FF` backgrounds, and green `#1E8E5A` for the Verified tick.
- **Contact emails:** hello@dexseek.ng (general, legal and privacy) and support@dexseek.ng (Support page).

## Files

| File | Contents |
|---|---|
| `js/data.js` | Trades, Ibadan areas, 21 sample artisans, sample reviews |
| `js/store.js` | State, persistence, router, simulated backend, view and contact tracking |
| `js/ui.js` | Icons, logo, badges, cards, modals, toasts, form parts |
| `js/layout.js` | Header, footer |
| `js/pages-public.js` | Home, search, profile, safety tips, support, become an artisan |
| `js/pages-company.js` | About, Terms and Conditions, Privacy Policy |
| `js/pages-auth.js` | Log in, sign up, join as an artisan, forgot and reset password |
| `js/messages.js` | Messaging |
| `js/saved.js` | Saved artisans |
| `js/artisan.js` | Artisan dashboard and profile setup wizard |
| `js/app.js` | Routes and access rules |

The earlier version with booking and admin is backed up at `C:\Users\livin\dexseek-backup-2026-11-08`.
