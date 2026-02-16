# PayPal NVP API Tester

A web-based security testing tool for PayPal's legacy NVP APIs. Supports all major NVP operations with full HTTP request/response debugging.

## Features

- **Credential Management** — Store multiple API credential profiles (sandbox/live), with localStorage persistence
- **All Major NVP Operations** — Express Checkout, Direct Payment, Auth/Capture, Transactions, Billing Agreements, Recurring Payments, Mass Pay
- **Raw NVP Mode** — Send arbitrary NVP requests for custom testing
- **Full HTTP Debug** — View complete request/response including headers, URL-encoded body, raw response, and timing
- **Request History** — Clickable history sidebar to review past requests
- **Vercel-deployable** — Next.js API route proxies requests to PayPal (avoids CORS)

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

```bash
# Option 1: Vercel CLI
npm i -g vercel
vercel

# Option 2: Push to GitHub and connect in vercel.com dashboard
```

## Supported Operations

| Category | Operations |
|---|---|
| Express Checkout | SetExpressCheckout, GetExpressCheckoutDetails, DoExpressCheckoutPayment |
| Direct Payment | DoDirectPayment |
| Auth & Capture | DoAuthorization, DoCapture, DoReauthorization, DoVoid |
| Transactions | GetTransactionDetails, TransactionSearch, RefundTransaction |
| Account | GetBalance, GetPalDetails |
| Billing Agreements | CreateBillingAgreement, BAUpdate, DoReferenceTransaction |
| Recurring Payments | CreateRecurringPaymentsProfile, GetRecurringPaymentsProfileDetails, ManageRecurringPaymentsProfileStatus |
| Mass Pay | MassPay |
| Custom | Raw NVP request editor |

## Architecture

- `app/page.js` — Main React SPA (client component)
- `app/api/nvp/route.js` — Server-side proxy that forwards NVP requests to PayPal and captures full HTTP debug info
- Credentials are stored in browser localStorage only (never sent to any server except PayPal)

## API Endpoints Used

| Auth Type | Sandbox | Live |
|---|---|---|
| API Signature | `https://api-3t.sandbox.paypal.com/nvp` | `https://api-3t.paypal.com/nvp` |

NVP API Version: 204
