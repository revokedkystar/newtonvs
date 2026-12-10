# Newton Vehicle Solutions — Website

Marketing site for Newton Vehicle Solutions, a mobile mechanic based in Newton Abbot, Devon.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run typecheck
npm test
```

## File structure

```
public/images/              logo, van, and recent-work photos
src/
├─ app/
│  ├─ layout.tsx            fonts, SEO metadata, JSON-LD, shared navbar/footer/action bar
│  ├─ page.tsx              home page sections
│  ├─ ecu-remapping/        ECU remapping options page
│  ├─ sitemap.ts
│  └─ globals.css           brand theme tokens (colours, fonts), shared utilities & keyframes
├─ lib/site.ts              ★ business details, services, prices, remap options, example jobs, reviews
└─ components/
   ├─ Navbar.tsx            sticky nav + full-screen mobile menu
   ├─ MobileActionBar.tsx   sticky Messenger / Call bar on phones
   ├─ ScrollProgress.tsx    red scroll-progress bar
   ├─ Footer.tsx, icons.tsx, Providers.tsx
   ├─ ui/                   Button, Reveal, SectionHeading, CountUp, Marquee
   ├─ remap/                animated gauge + process timeline for the remap page
   └─ sections/             Hero, Services, ExampleJobs, About, Reviews, Contact
```

To change prices, services, remap options, example jobs, reviews or contact details, edit `src/lib/site.ts`.

## Contact

There is no contact form or email. Customers are sent to **Facebook Messenger** (`messengerUrl`, the
primary call to action everywhere) or can **call** (`phoneHref`, the secondary option).

## Number-plate lookup (ECU remapping page)

The reg box on `/ecu-remapping` looks cars up with the free
[DVLA Vehicle Enquiry Service API](https://register-for-ves.driver-vehicle-licensing.api.gov.uk/).
Apply for a key, then set it on the server (never commit it):

```bash
cp .env.example .env.local   # then fill in DVLA_API_KEY
```

Without a key the box still works: it tells visitors to ask James on Messenger. Which options are
suggested for which car is decided in `src/lib/vehicle.ts` (`suggestRemaps`). The site now needs a
host that runs Next.js server routes (e.g. Vercel), not plain static hosting.

## Hosting (Vercel)

The site is deployed on Vercel as the **`newtonvs-63wp`** project, which is connected to this GitHub
repo: pushes to `main` deploy to production (https://newtonvs-63wp.vercel.app), other branches get
preview deployments.

- `DVLA_API_KEY` is set in the project's Environment Variables (Production and Preview, marked
  Sensitive). It is never stored in the repo.
- After changing an environment variable, redeploy (Deployments → ⋯ → Redeploy): Vercel only applies
  it to new builds.
- A second, unused project called `newtonvs` is connected to the same repo and can be deleted, so each
  push isn't built twice.

## Before going live

- Set `siteUrl` in `src/lib/site.ts` to the real domain.
- Confirm the remap options and prices (`remapOptions`) and the MOT description with James.
- Replace the illustrative `exampleJobs` with real jobs and photos when available.
- Check the short service descriptions and "includes" bullets with James.
