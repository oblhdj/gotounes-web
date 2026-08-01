# Contributing to GoTounes

**GoTounes helps people discover Tunisia safely** — verified places, honest prices in
TND, and safety ratings written by people who actually went.

You don't need to be a developer to help. Find your role below and start there.

---

## 🧭 Pick your role

| Role | You'd be good at this if… | Code needed? |
|---|---|---|
| [🗺️ Explorer](#-explorer) | You know good places and take decent photos | No |
| [🛡️ Moderator](#-moderator) | You're careful, fair, and know Tunisia well | No |
| [🌍 Translator](#-translator) | You write well in Arabic, French or English | No |
| [📣 Growth](#-growth) | You know social media, content, or community | No |
| [🎨 Designer](#-designer) | You do UI/UX, branding or illustration | No |
| [💻 Developer](#-developer) | You write React/TypeScript, or want to learn | Yes |

---

## 🗺️ Explorer

**The most valuable role.** GoTounes is only useful if it has real places with real
information. That's you.

**What you do:** submit places you actually know — with a good photo, an honest price,
and a genuine safety note.

**How to start**
1. Sign up at [gotounes.me](https://gotounes.me)
2. Tap **Submit** and add a place
3. A moderator reviews it, usually within 48h

**What makes a great submission**
- ✅ A photo *you* took, in daylight, showing what the place actually looks like
- ✅ A real price ("Coffee 3 TND, meal ~15 TND") — not "cheap"
- ✅ An honest safety note, including the bad parts ("quiet after 8pm, go in a group")
- ❌ Don't submit places you haven't visited
- ❌ Don't submit your own business as if you were a visitor

**Our one rule: honesty over promotion.** A place with an honest warning is worth more
to us than ten glowing reviews. Trust is the entire product.

---

## 🛡️ Moderator

**What you do:** review submitted places, check reports, keep the data trustworthy.

**How to start:** message the maintainer to get moderator access, then use the admin
dashboard at `/admin`.

**What to check on each submission**
1. Is the place real? (cross-check the map link)
2. Is the photo genuine, not stock or stolen?
3. Is the price plausible for that region?
4. Is the safety note honest rather than marketing?

**Approve** → it goes live · **Reject** → it stays hidden · **Flag** → needs discussion

**Watch for:** business owners posting as visitors, competitors leaving fake bad
reviews, prices that look too good.

---

## 🌍 Translator

**What you do:** make GoTounes readable in Arabic, French and English.

Tunisia is trilingual and our audience includes the diaspora and international
travellers — this directly widens who can use the app.

**How to start:** i18n isn't built yet. If you want this role, say so — it's next on
the roadmap and we'd build it around you. Native Tunisian Arabic speakers especially
welcome; dialect matters more than Modern Standard.

---

## 📣 Growth

**What you do:** get GoTounes in front of people.

**Where to help**
- **Content** — short videos ("5 safe, cheap spots in Sousse, with real prices")
- **Community** — recruit Explorers, keep them posting, make them feel seen
- **SEO** — help place pages rank on Google (our biggest free channel)
- **Partnerships** — student groups, hostels, local guides

**Start here:** pick **one city** and help us get 50 great places in it. Depth in one
place beats thin coverage everywhere — that's the strategy.

---

## 🎨 Designer

**What you do:** make GoTounes feel trustworthy. For a product about safety, looking
credible *is* a feature.

**Where to help**
- The share card people post to Instagram/WhatsApp stories
- Mobile browse and submit flows
- Brand: colours, typography, the logo
- Empty states, loading states, error states — the neglected screens

**Current stack:** Tailwind CSS. Figma files welcome, or edit the components directly.

---

## 💻 Developer

### Setup

```bash
git clone https://github.com/oblhdj/gotounes-web.git
cd gotounes-web
npm install
```

Create `.env.local` (ask the maintainer for values — never commit this file):

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

```bash
npm run dev     # http://localhost:3000
npm run build   # must pass before you open a PR
```

### Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind 4 · Supabase (PostgreSQL,
Auth, Storage) · Leaflet · Vercel

### Where things live

```
app/            Routes and server actions (keep these thin)
components/     Reusable UI
context/        AuthProvider — the single source of auth state
lib/
  repositories/ All database access, one file per domain
  supabase/     Client setup + generated DB types
  constants.ts  Regions, categories, limits
  validation.ts Input sanitization
  errors.ts     Typed DataError
db/migrations/  Schema, security policies, business rules
docs/adr/       Why the architecture is the way it is
```

### The five rules

1. **Never query Supabase from a component.** Add a function to
   `lib/repositories/` and call that. One place to change, one place to test.
2. **Never hardcode a list.** Regions, categories and limits live in
   `lib/constants.ts`.
3. **Never swallow an error.** Repositories throw `DataError`. A failure must be
   visible, not silently rendered as "no results".
4. **Never trust user input.** Sanitize through `lib/validation.ts` — URLs, uploads
   and search strings are all attacker-controlled.
5. **Security rules belong in the database.** Anything that *must* hold (permissions,
   limits, status transitions) goes in `db/migrations/`, not in TypeScript. The app
   is not the only client.

### Submitting a change

```bash
git checkout -b fix/short-description
# make your change
npm run build          # must pass
git commit -m "fix: what changed and why"
git push -u origin fix/short-description
```

Then open a pull request describing **what** changed and **why**.

### Good first issues
- Add a share button to the browse cards (currently only on the detail page)
- Write tests for `lib/validation.ts` (we have none — genuinely useful)
- Improve empty states across the app
- Add loading skeletons to pages that lack them
- Accessibility pass: keyboard navigation, alt text, contrast

---

## 🔒 Security

Found a vulnerability? **Don't open a public issue.** Message the maintainer
directly.

Things we care about: anything bypassing Row Level Security, privilege escalation,
XSS through user content, or leaking personal data.

---

## Ground rules

1. **Honesty over promotion** — inflated content is worse than no content
2. **Be kind in reviews** — critique the work, never the person
3. **Ask before building something big** — save yourself wasted effort
4. **Small changes beat perfect plans** — ship something, then improve it

## Questions?

Open an issue, or message [Oussema](https://linkedin.com/in/oussema-benelhadj).

New contributors are genuinely welcome — including if this would be your first ever
open-source contribution. Say so and we'll help you through it.
