# KrishiHaat - Client

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![React](https://img.shields.io/badge/React-19-61dafb) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8) ![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Base%20UI-000000)

**Pre-order this season's harvest, straight from the farmer.**

KrishiHaat is a farm-to-home harvest pre-order platform for Bangladesh. Verified farmer groups list an upcoming harvest (for example "Rajshahi Himsagar Mango, 2,000 kg, harvest on 10 June, BDT 120/kg"). City buyers pre-order the kilograms they want and pay online. The farmer knows the demand before harvesting, gets a fair price without middlemen, and the buyer gets traceable, fresh produce.

This repository is the **web client**. The REST API lives in the server repository.

## Live links

| What | Link |
|---|---|
| Live website | https://YOUR-CLIENT-DOMAIN.vercel.app |
| Server API | https://YOUR-SERVER-DOMAIN.vercel.app |
| Client repository | https://github.com/YOUR-GITHUB-USERNAME/krishihaat-client |
| Server repository | https://github.com/YOUR-GITHUB-USERNAME/krishihaat-server |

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

**Payments run in Stripe test mode.** Use the card `4242 4242 4242 4242`, any future expiry date and any CVC.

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

The assignment mentions SSLCommerz. Because the SSLCommerz sandbox was not working, this project uses **Stripe Checkout in test mode** with the same flow: the server calculates the total, saves the order as pending and unpaid, redirects to the payment page, verifies the payment on the server and only then confirms the order. Stripe does not support BDT, so the amount is converted to US dollars at BDT 120 = USD 1, and the BDT amount is always shown to the user. The approach was agreed with the mentor.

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

The server must be running too. Add your own keys to a `.env.local` file.
