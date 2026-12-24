# KrishiHaat – Frontend

KrishiHaat is a modern, responsive agricultural marketplace that connects farmers and buyers through a user-friendly digital platform. The frontend provides an intuitive interface for browsing agricultural products, managing orders, completing payments, and accessing role-based dashboards.

## 🌐 Live Website

**Live URL:** https://krishihaat-frontend-rosy.vercel.app

## 🎯 Project Purpose

The purpose of the KrishiHaat frontend is to provide buyers, operators, and administrators with an easy-to-use interface for managing agricultural marketplace activities.

It allows buyers to discover and purchase fresh agricultural products, operators to manage their product batches, and administrators to monitor the platform through dedicated dashboards.

## ✨ Key Features

### Authentication & User Management
- Email and password authentication.
- Google OAuth authentication.
- Secure session management using Better Auth.
- Role-based access for Buyers, Operators, and Admins.
- Protected dashboard routes.

### Marketplace
- Browse agricultural products by category.
- Search and filter available products.
- View product details, pricing, quantity, and harvest information.
- Explore farmer and farm information.
- Display product availability and sold-out status.

### Buyer Dashboard
- Browse and purchase agricultural products.
- Manage orders and view order details.
- Complete payments using Stripe.
- Submit ratings and reviews for eligible purchases.
- Download order invoices as PDF.

### Operator Dashboard
- Manage agricultural batches and product listings.
- Monitor available quantities and sales.
- View order and revenue information.
- Manage farm-related information.

### Admin Dashboard
- Manage users and platform roles.
- Review operator accounts.
- Monitor products, batches, orders, and payments.
- View platform statistics and revenue reports.

### AI Assistant
- AI-powered agricultural marketplace assistant.
- Find suitable products based on buyer requirements.
- Get relevant product and batch recommendations.

### Additional Features
- Dark and Light theme support.
- Responsive design for mobile, tablet, and desktop.
- Loading, error, and empty states.
- Toast notifications.
- Interactive charts and dashboard statistics.
- Smooth animations and modern UI components.

## 🛠️ Technologies & NPM Packages

### Core Technologies
- Next.js 16
- React 19
- JavaScript (JSX)
- Tailwind CSS 4
- shadcn/ui
- Better Auth

### Dependencies

| Package | Purpose |
|---|---|
| `next` | React framework |
| `react` | UI library |
| `react-dom` | React DOM rendering |
| `better-auth` | Authentication |
| `@base-ui/react` | UI primitives |
| `shadcn` | UI component tooling |
| `tailwindcss` | Utility-first CSS |
| `tw-animate-css` | CSS animations |
| `motion` | Animations and transitions |
| `lucide-react` | Icons |
| `recharts` | Charts and data visualization |
| `react-hook-form` | Form management |
| `zod` | Schema validation |
| `@hookform/resolvers` | Form validation integration |
| `jspdf` | PDF generation |
| `jspdf-autotable` | PDF table generation |
| `next-themes` | Dark and Light theme |
| `sonner` | Toast notifications |
| `class-variance-authority` | Component variants |
| `cn` | Class name utility |

### Development Dependencies
- `eslint`
- `eslint-config-next`
- `@tailwindcss/postcss`
- `@tailwindcss/turbopack`

## 🚀 Installation & Setup

### Prerequisites
- Node.js
- npm

### 1. Clone the repository

```bash
git clone YOUR_CLIENT_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project directory

```bash
cd krishihaat-client
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root and configure the required environment variables.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

For production, use your deployed backend URL.

### 5. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build the production application |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## ☁️ Deployment

The frontend is deployed on **Vercel**.

**Production URL:** https://krishihaat-frontend-rosy.vercel.app

## 🔗 Related Repository

**Backend Repository:** YOUR_SERVER_GITHUB_REPOSITORY_URL

---

**KrishiHaat – Connecting Farmers and Buyers for a Better Agricultural Marketplace.**
