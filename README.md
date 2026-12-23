# KrishiHaat - Client

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![React](https://img.shields.io/badge/React-19-61dafb) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8) ![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Base%20UI-000000)

**Pre-order this season's harvest, straight from the farmer.**

KrishiHaat is a farm-to-home harvest pre-order platform for Bangladesh. Verified farmer groups list an upcoming harvest (for example "Rajshahi Himsagar Mango, 2,000 kg, harvest on 10 June, BDT 120/kg"). City buyers pre-order the kilograms they want and pay online. The farmer knows the demand before harvesting, gets a fair price without middlemen, and the buyer gets traceable, fresh produce.

This repository is the **web client**. The REST API lives in the server repository.

## Live links

| What | Link |
|---|---|
| Live website | Pending first Vercel deployment (update this table after deploying) |
| Server API | Pending first Vercel deployment (update this table after deploying) |
| Client repository | https://github.com/sakiburdev/KrishiHaat-Frontend |
| Server repository | https://github.com/sakiburdev/KrishiHaat-Backend |

## Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@krishihaat.com | Admin@123 |
| Operator (verified) | operator1@krishihaat.com | Operator@123 |
| Operator (verified) | operator2@krishihaat.com | Operator@123 |
| Operator (waiting for verification) | operator3@krishihaat.com | Operator@123 |
| User (buyer) | user@krishihaat.com | User@123 |
| User (buyer) | buyer2@krishihaat.com | User@123 |
| User (buyer, has an unreviewed delivered order) | buyer3@krishihaat.com | User@123 |

**The local demo configuration uses Stripe test mode.** Use the card `4242 4242 4242 4242`, any future expiry date and any CVC.

## Key features

### For everyone
- Home page with an animated hero, a harvest search bar, the latest open batches, "How it works" and a month-by-month **Harvest Calendar**
- Harvest Batches with **server-side search, category and district filters, sorting and pagination** (9 per page). Everything is kept in the URL, so a reload keeps the same results
- Batch details: photo, harvest date countdown, kilograms available out of total, farm information, buyer reviews
- Register and login with email and password or Google, password rules shown under the field
- Light and dark mode, fully responsive layout, custom 404 page, loading skeletons, toasts and confirmation windows

### For users (buyers)
- Pre-order form with a live price summary (kg x price per kg + delivery = total)
- Secure online payment (Stripe Checkout), with clear success, failed and cancelled pages
- Dashboard with animated statistics, order list with status filters, payment history
- **PDF invoice** for every paid order
- **Rating and review** after an order is delivered
- **AI Harvest Assistant** that recommends real open batches

### For operators (farmer groups)
- Verification banner until an admin verifies the account, Add Batch stays locked
- Statistics: total batches, open batches, kilograms sold, revenue
- Add and edit batches with photo upload and an **AI description writer**
- Dispatch, deliver, cancel or delete batches (with confirmation windows)
- Buyer list and summary for every batch

### For admins
- Platform statistics and a **revenue by crop category chart**
- Crop management (add, edit, activate, deactivate, safe delete)
- User management with operator verification
- All batches and all transactions with status filters

## AI features (Google Gemini)

The Gemini key is only on the server. This client calls the server's own API.

1. **Harvest Assistant (buyers):** a chat page where a buyer can write "I need 10 kg of good mango" in English or Bangla. The server gives Gemini the current open batches from the database, so the answer recommends real batches with price, available kilograms, harvest date and a link. It stays on topic and shows a friendly message when the free quota is reached.
2. **Batch description writer (operators):** on the Add Batch page a few keywords become a ready-to-edit description.

## Payment note

The assignment mentions SSLCommerz. Because the SSLCommerz sandbox was not working, this project uses **Stripe Checkout** with the same flow: the server calculates the total, saves the order as pending and unpaid, redirects to the payment page, verifies the payment on the server (success redirect, Stripe webhook and stale-order check) and only then confirms the order. Stripe does not support BDT, so the server converts the total to US dollars using `BDT_TO_USD_RATE` (demo default BDT 120 = USD 1), and the BDT amount is always shown to the user. Local/demo deployments use Stripe test keys; production uses the Stripe keys configured in the backend environment. The approach was agreed with the mentor.

The payment result pages read the order back from the API and only show payment received, failed, cancelled or refund-pending status after the server has verified it.

## Pages

| Route | Access |
|---|---|
| / , /batches , /batches/[id] , /about , /ai-assistant | Public (chat needs a buyer login) |
| /login , /register | Guests (logged-in users go to their dashboard) |
| /payment/success , /payment/fail , /payment/cancel | User |
| /dashboard/user , /orders , /payments | User |
| /dashboard/operator , /add-batch , /my-batches , /my-batches/[id] | Operator |
| /dashboard/admin , /crops , /users , /batches , /transactions | Admin |
| /dashboard/profile | Every logged-in user |

Every dashboard route is protected. A visitor who is not logged in goes to the login page and comes back to the page afterwards. A user who opens another role's dashboard is sent to their own. Reloading a private page keeps the user logged in.

## Design

A warm, minimal look: paper cream background, ink text, **mango yellow** for actions and **pine green** for contrast, with a matching dark theme. Headings use Bricolage Grotesque, text uses Plus Jakarta Sans. The signature touch is the harvest date, shown as a small calendar page on every batch card. Cards have equal height, images use one aspect ratio, and every status word has the same colour in every dashboard.

## Tech stack and npm packages

| Package | Used for |
|---|---|
| next, react, react-dom | App Router application |
| tailwindcss, tw-animate-css | Styling |
| shadcn/ui with @base-ui/react | Accessible UI components |
| motion | Animations |
| lucide-react | Icons |
| sonner | Toast notifications |
| recharts | Admin revenue chart |
| next-themes | Light and dark mode |
| better-auth | Login, sessions, Google login, JWT token |
| react-hook-form, zod, @hookform/resolvers | Forms and validation |
| jspdf, jspdf-autotable | PDF invoices |

## Project structure

```
src/
  app/            routes: (public), (auth), dashboard, payment
  components/     layout, home, batch, dashboard, ai, shared, ui
  lib/            api wrapper, auth client, formatters, constants
  hooks/          data fetching
```

## Run locally

```
npm install
npm run dev
```

The server must be running too. Copy `.env.example` to `.env.local` and fill in your values.

| Variable | Required | Where | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `.env.local` and Vercel Project Settings | Public URL of the backend API (no trailing slash), e.g. `http://localhost:5000` locally or `https://<backend>.vercel.app` in production. Also used for `/api/auth/*` rewrites. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Yes for image uploads | `.env.local` and Vercel Project Settings | ImgBB API key used by the browser for crop, batch and profile image uploads. It is a public client key; never put server secrets in `NEXT_PUBLIC_*` variables. |

## Deploy to Vercel (CLI)

This repository is the frontend Vercel project. Deploy the backend first (or deploy previews first to learn both URLs) because `NEXT_PUBLIC_API_URL` must be the backend URL before the production frontend build runs.

1. Deploy the backend repo as a separate Vercel project and note its production URL.
2. In Vercel, open the frontend project (Root Directory: repository root) and set `NEXT_PUBLIC_API_URL` to the backend HTTPS URL, plus `NEXT_PUBLIC_IMGBB_API_KEY`.
3. Set the backend's `CLIENT_URL` and `BETTER_AUTH_URL` to this frontend's production HTTPS URL, set `SERVER_URL` to the backend HTTPS URL, and configure the backend Stripe webhook endpoint (see the server README).
4. Redeploy the backend so the URL/auth settings take effect, then redeploy the frontend production build.

From this repository directory in the VS Code terminal:

```bash
npm run lint
npm run build
vercel login
vercel link
vercel env add NEXT_PUBLIC_API_URL production
vercel env add NEXT_PUBLIC_IMGBB_API_KEY production
vercel          # preview deployment
vercel --prod   # production deployment
```

Vercel auto-detects Next.js; no `vercel.json` is required. `next.config.mjs` refuses a production/Vercel build if `NEXT_PUBLIC_API_URL` is missing, uses `localhost`/`127.0.0.1`, or is not HTTPS. Update the **Live links** table in both READMEs after the first successful deployment.
