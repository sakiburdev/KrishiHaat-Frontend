# 🌱 KrishiHaat — Farm-to-Home Harvest Pre-Order Platform

KrishiHaat is a full-stack farm-to-home harvest pre-order platform that connects farmers directly with buyers. It allows buyers to discover upcoming harvests, pre-order fresh agricultural products, and purchase directly from verified farmer groups.

The platform provides separate dashboards for Buyers, Operators, and Admins to manage orders, harvest batches, users, and platform activities.

## 🔗 Live Application

**Frontend:** https://krishihaat-frontend-rosy.vercel.app

**Backend API:** https://krishihaat-backend-sigma.vercel.app

**Client Repository:** https://github.com/sakiburdev/KrishiHaat-Frontend.git

**Server Repository:** https://github.com/sakiburdev/KrishiHaat-Backend.git

## 🎯 Project Purpose

In traditional agricultural markets, farmers often depend on multiple intermediaries to sell their products, while buyers have limited opportunities to purchase fresh produce directly from the source.

KrishiHaat aims to reduce this gap by introducing a pre-order-based marketplace where:

- Farmers and agricultural groups can publish upcoming harvest batches.
- Buyers can browse available harvests and place pre-orders.
- Buyers can make secure online payments.
- Operators can manage their harvest batches and track orders.
- Admins can manage users, verify operators, and monitor platform activities.

The main goal is to create a transparent and convenient connection between farmers and consumers.

## 🔐 Demo Admin Credentials

**Admin Email:** admin@gmail.com

**Admin Password:** Krishi


## ✨ Key Features

### Authentication & User Management
- Email and password authentication using Better Auth.
- Google authentication.
- Role-based access for Buyer, Operator, and Admin.
- Operator verification by Admin.
- Profile management.

### Harvest Marketplace
- Browse available harvest batches.
- View detailed crop and harvest information.
- Search batches by title or crop name.
- Filter by crop category and district.
- Sort by price and harvest date.
- Server-side pagination.
- Sold-out and availability status.

### Buyer Features
- Place harvest pre-orders by kilogram.
- Calculate order totals with delivery charges.
- Complete payments using Stripe.
- Track order status.
- View payment history.
- Download order invoices as PDF.
- Submit ratings and reviews.

### Operator Dashboard
- Create and manage harvest batches.
- Monitor available and sold quantities.
- View buyers and orders.
- Update harvest batch status.
- Access sales and revenue statistics.

### Admin Dashboard
- Manage crop categories and crop information.
- Verify and manage operators.
- Manage platform users.
- Monitor harvest batches and transactions.
- View platform statistics and revenue analytics.

### AI Assistant
- AI-powered harvest assistance using Google Gemini.
- Helps buyers find suitable harvest batches.
- Uses relevant platform data to provide useful recommendations.

### Additional Features
- Responsive design for mobile, tablet, and desktop.
- Dark and Light theme.
- Loading skeletons and friendly empty states.
- Custom 404 Not Found page.
- Toast notifications and confirmation dialogs.
- Interactive charts and dashboard statistics.
- Smooth animations using Motion.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Framework | Next.js 16 |
| UI Library | React 19 |
| Language | JavaScript (JSX) |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui |
| Authentication | Better Auth |
| Form Handling | React Hook Form |
| Validation | Zod |
| Animation | Motion |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | Sonner |
| Theme | next-themes |
| PDF Invoice | jsPDF, jsPDF AutoTable |
| API Communication | Fetch API |

## 📦 NPM Packages Used

### Dependencies

- `next`
- `react`
- `react-dom`
- `better-auth`
- `@base-ui/react`
- `@hookform/resolvers`
- `react-hook-form`
- `zod`
- `lucide-react`
- `motion`
- `recharts`
- `next-themes`
- `jspdf`
- `jspdf-autotable`
- `sonner`
- `class-variance-authority`
- `cn`
- `shadcn`
- `tw-animate-css`

### Development Dependencies

- `tailwindcss`
- `@tailwindcss/postcss`
- `@tailwindcss/turbopack`
- `eslint`
- `eslint-config-next`

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
[git clone https://github.com/sakiburdev/KrishiHaat-Frontend.git]
```

### 2. Navigate to the Project Directory

```bash
cd krishihaat-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=https://krishihaat-backend-sigma.vercel.app
```

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚀 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## 💳 Payment Integration

KrishiHaat uses **Stripe** for secure online payments.

Buyers can pay for their harvest pre-orders and access their payment history and downloadable PDF invoices.


## 🤖 AI Integration

The frontend provides an AI assistant interface that communicates with the project's backend API.

Google Gemini is used on the server side. The Gemini API key is never exposed in the frontend.

## 🌐 Deployment

The frontend is deployed on **Vercel**.
