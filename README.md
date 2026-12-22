# Creators.app: login and bookings

A take-home assignment built from a Figma design. A creator signs in, sets up a profile, chooses when people can book them, and accepts or declines 1:1 call requests.

It is one Next.js app with the pages, the API and the database code together. It runs with no setup at all, using demo data.

## Try it

Sign in with the demo account:

| | |
|---|---|
| Email | `aanya@example.com` |
| Password | `Creator@123` |
| Mobile code (any valid number) | `482916` |

The Google and Apple buttons also open the demo account.

Each demo sign-in gets its own fresh copy of the data, so you can accept, decline and cancel freely.

To see the "starts in 8 min" and "live now" screens, open the account menu at the bottom of the sidebar and change the demo clock.

## Run it on your computer

You need Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. That is all. Data is kept in memory and resets when you stop the app.

To keep the data, copy `.env.example` to `.env.local`, fill in `DATABASE_URL`, and start the app again. The tables are created for you. [DEPLOY.md](DEPLOY.md) shows where to get the value.

## What is included

- **Sign in:** email and password, new account, mobile code, forgot and reset password, with every error state in the design
- **Profile:** name, username check with suggestions, photo upload with crop and zoom
- **Website preview:** pick a colour and a font and see them change
- **Bookings:** requests, details panel, accept, decline with a reason and undo, cancel one or all calls, past calls
- **Availability:** weekly hours, copy hours to other days, unavailable days with a clash warning, booking rules, prices, and a warning before you lose unsaved changes
- **Home:** next calls, new requests, sample totals, a call reminder and live call notices
- **Landing page:** a working navbar, features, steps, sample prices and FAQ
- **Messages, Analytics, Brands, DM Automation, Scheduling, Wallet, Learn:** working pages with sample data

## Where this goes beyond the design

The sign-in and booking screens follow the Figma frames closely. Three things were grey placeholders in the design, so they are filled in here:

- The landing page keeps the wireframe's layout (navbar, headline, two buttons, large image). The original wireframe still shows, blurred, behind the sign-in cards.
- The Home dashboard keeps the same block sizes.
- The other menu pages have no frame. Their changes are saved in your browser only, and logging out clears them.

People, brands, prices and numbers are made up. Photos in `public/photos` are from [Unsplash](https://unsplash.com/license).

## Folders

| Folder | What is in it |
|---|---|
| `app/` | Pages and API routes |
| `frontend/` | Screens and components |
| `backend/` | Sign-in, bookings, database and demo data |
| `shared/` | Types and checks used by both sides |
| `scripts/` | Database setup |

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start for development |
| `npm run build` then `npm start` | Build and run the production version |
| `npm run typecheck` | Check the types |
| `npm run db:setup` | Create the tables (optional) |

## What is simulated

- No SMS is sent. The code is always `482916` and the screen says so.
- Google and Apple sign-in need developer accounts, so they open the demo account.
- Payments, refunds, video calls and the AI agent are text only.
- "Now" is fixed at Monday, 5 October 2026, 1:45 PM IST so the screens match the design's dates.

## Where it differs from the design

- The Figma frames show two versions of the Bookings page. The newest one is used everywhere.
- Some availability frames switch grey fills to beige while editing. The app keeps one colour.
- An error keeps the sign-in card where it is, so fields do not jump.
- The photo in the crop frame is a real person, so it is not included. You upload your own.
- Pricing, Past calls, cancel dialogs and the call lobby have no frame. They follow the same style.
