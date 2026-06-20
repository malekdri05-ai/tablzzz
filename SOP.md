# Tablz POS — Product Requirements Document (PRD) & SOP
### Version 1.0 | Visible24 Internal Document
### Product: Restaurant Management & Billing System (SaaS)
### Status: Pre-Development Planning

---

## TABLE OF CONTENTS

1. [Product Vision](#1-product-vision)
2. [Problem Statement](#2-problem-statement)
3. [Target Market & Personas](#3-target-market--personas)
4. [Product Goals & Non-Goals](#4-product-goals--non-goals)
5. [Core Feature Modules](#5-core-feature-modules)
6. [User Stories by Persona](#6-user-stories-by-persona)
7. [Full Requirements (P0 / P1 / P2)](#7-full-requirements-p0--p1--p2)
8. [System Architecture Overview](#8-system-architecture-overview)
9. [Tech Stack Recommendation (Vibe-Coding Friendly)](#9-tech-stack-recommendation-vibe-coding-friendly)
10. [Go-Live Checklist](#10-go-live-checklist)
11. [QR Code System — How It Works](#11-qr-code-system--how-it-works)
12. [Monetization & Pricing Strategy](#12-monetization--pricing-strategy)
13. [Open Questions](#13-open-questions)
14. [Build Phases (Execution Roadmap)](#14-build-phases-execution-roadmap)
15. [Success Metrics](#15-success-metrics)

---

## 1. PRODUCT VISION

**Tablz POS** is a fully configurable, cloud-based restaurant management system designed for any restaurant size — from a 5-table café to a 100-table fine dining establishment. Unlike legacy POS systems that require expensive hardware and IT setup, Tablz is plug-and-play: a restaurant owner creates an account, configures their space, uploads their menu, and is live within 30 minutes.

Every variable in the system — tables, categories, menu items, tax rates, discounts, staff roles, printer settings — is editable by the owner through an Admin Panel without needing a developer.

**The one-line pitch:**
> *"The POS that fits your restaurant, not the other way around."*

---

## 2. PROBLEM STATEMENT

Restaurant owners — especially small and mid-size operators — are stuck between two bad options:

- **Legacy POS systems** (Toast, Lightspeed, Square for Restaurants): expensive hardware, monthly fees of $100–$300+, complex setup, rigid configurations, require IT support to change anything.
- **Basic billing apps**: no table management, no kitchen coordination, no analytics, no self-ordering, feel like they were built in 2010.

The result: owners manually track orders, lose revenue to errors, can't see real-time analytics, and spend hours at closing reconciling cash. Small restaurants in emerging markets (Algeria, MENA, South Asia) have almost zero access to affordable, modern POS software in their language and payment context.

**Cost of not solving this:** revenue leakage from missed orders, wrong bills, slow table turnover, and zero business intelligence.

---

## 3. TARGET MARKET & PERSONAS

### Market Segments (Priority Order)

| # | Segment | Size | Willingness to Pay | Notes |
|---|---------|------|--------------------|-------|
| 1 | Small restaurants / cafés (5–20 tables) | Very large | Medium | Core market. Need simplicity above all. |
| 2 | Mid-size restaurants (20–60 tables) | Large | High | Need analytics, KOT, multi-staff. |
| 3 | Fast food / takeaway | Large | Medium | Need speed, self-order kiosks. |
| 4 | Fine dining (60+ tables) | Smaller | Very high | Need reservation, course management. |

### User Personas

**Persona 1 — The Restaurant Owner (Primary)**
- Name archetype: "Hassan" (Algeria) / "Ravi" (India) / "Carlos" (Latin America)
- Tech level: Low to medium. Uses WhatsApp, maybe Facebook.
- Goal: Run the restaurant smoothly, see if it's profitable, trust the system.
- Pain: Doesn't know what's selling, loses money on unbilled items, can't track staff.
- Access: Full Admin Panel — every setting editable.

**Persona 2 — The Cashier / Waiter**
- Tech level: Low. Needs zero training time.
- Goal: Take orders fast, close bills, not make mistakes.
- Access: POS screen only. Can't edit menu or settings.

**Persona 3 — The Kitchen Staff**
- Tech level: Very low. Just needs to see what to cook.
- Goal: Know what orders are incoming, mark them done.
- Access: Kitchen Display System (KDS) screen only.

**Persona 4 — The Customer**
- Tech level: Varies. Scans QR code, views menu, places order.
- Goal: Order without waiting for a waiter, see the menu clearly.
- Access: Public self-order menu page (no login required).

---

## 4. PRODUCT GOALS & NON-GOALS

### Goals

1. **A restaurant is fully operational on Tablz within 30 minutes** of signup — tables configured, menu uploaded, QR codes generated, first order taken.
2. **Zero developer dependency for the owner** — every variable (tables, items, tax, discounts, staff) is editable from the admin panel without touching code.
3. **Real-time synchronization** — when a waiter adds an item on the POS, the kitchen sees it instantly on KDS, and the bill updates automatically.
4. **Works on any device** — tablet, phone, laptop, desktop. No app download required. Runs in the browser.
5. **Owner has daily/monthly business intelligence** — revenue, top items, table turnover, peak hours — without needing an accountant.

### Non-Goals (V1)

| Non-Goal | Reason |
|----------|--------|
| Reservation/booking system | Separate module — V2 |
| Accounting software integration (QuickBooks, Xero) | V2 — too complex for V1 |
| Delivery platform integration (Uber Eats, Talabat) | V2 |
| Loyalty / points system | V2 |
| Multi-branch management | V2 — single restaurant first |
| Native iOS / Android app | V1 is PWA (browser-based). App in V2. |
| AI-powered demand forecasting | V3 |

---

## 5. CORE FEATURE MODULES

### MODULE 1 — Admin Panel (Owner Control Center)

The nerve center. The owner configures everything here. No code. No developer.

**Sub-features:**
- **Restaurant Profile Setup** — Name, logo, address, currency, timezone, tax rate (configurable %)
- **Table Manager** — Add/edit/delete tables. Set table name/number, capacity, section (e.g., Indoor, Outdoor, Terrace). Drag-and-drop layout (V1: list view; V2: floor plan visual editor)
- **Menu Manager** — Add/edit/delete categories and items. Per item: name, description, image (upload), price, tax applicability, available/unavailable toggle, dietary tags (Veg / Non-Veg / Vegan)
- **Staff Manager** — Add staff accounts. Assign roles: Owner, Manager, Cashier, Waiter, Kitchen. Each role sees only what they need.
- **Discount & Offer Manager** — Create named discounts (flat amount or %). Apply per-bill or per-item. Set validity dates.
- **Tax Configuration** — Set tax name (GST/VAT/TVA) and rate. Can split into multiple taxes (e.g., CGST 2.5% + SGST 2.5%).
- **Printer Setup** — Configure thermal printer (via browser print). Set receipt header/footer text.
- **QR Code Generator** — Auto-generates a unique QR code per table. Owner downloads and prints them. No manual work.
- **Payment Methods** — Enable/disable: Cash, Card, UPI/mobile payment, Split bill.

---

### MODULE 2 — POS Billing Interface (Cashier/Waiter Screen)

The main operational screen. Fast, touch-friendly, works on tablet.

**Sub-features:**
- **Table Overview Grid** — Visual grid of all tables. Color-coded: Free (grey), Occupied (amber), On Hold (blue), Bill Requested (red pulse).
- **Active Bill Panel** — When a table is selected: shows running order, quantities, subtotal, tax, total. Live updates.
- **Menu Browser** — All categories and items. Search bar. Add to bill with one tap. Quantity adjustment inline.
- **Order Notes** — Per-item notes (e.g., "no onions", "extra spicy"). Free text field.
- **Customer Info** — Optional: capture customer name and phone number per bill. Useful for delivery or loyalty tracking later.
- **KOT Printing** — "Send to Kitchen" button fires a Kitchen Order Ticket to the KDS / thermal printer. Separate from billing.
- **Bill Modifications** — Add item, remove item, change quantity, apply discount (by amount or %), apply complimentary (100% discount with reason).
- **Hold Order** — Park an order without closing the table. Resume anytime.
- **Split Bill** — Split total equally by number of people, or manually assign items to splits.
- **Payment Processing** — Select payment mode. Cash: show change calculator (enter amount received → shows change due). Card/UPI: confirmation tap. Multi-mode: split payment (e.g., part cash, part UPI).
- **Receipt Modal** — Preview before confirming. Shows all line items, discounts, taxes, total, payment mode.
- **Close Table** — After payment, table resets to Free. All stats update.

---

### MODULE 3 — Kitchen Display System (KDS)

A dedicated screen in the kitchen. No login needed beyond a kitchen-role access.

**Sub-features:**
- **Live Order Queue** — New KOTs appear in real time. Shows: table number, items ordered, order notes, time elapsed.
- **Item Status** — Kitchen staff taps an item to mark it "In Progress" → "Ready". Color changes visually.
- **Order Bump** — Mark entire order as completed ("Bumped"). Disappears from queue. Bill panel updates waiter that food is ready.
- **Priority Flag** — Waiter can mark an order as urgent (shows red badge on KDS).
- **Audio Alert** — Optional sound when a new KOT arrives.

---

### MODULE 4 — QR Self-Order System (Customer-Facing)

Customer scans QR code at table → lands on a branded menu page → places order directly.

**Sub-features:**
- **Branded Menu Page** — Restaurant name, logo, theme colors. No Tablz branding visible on customer-facing page (white-label).
- **Browse Menu** — All categories and items. Photos. Descriptions. Dietary tags.
- **Add to Cart** — Standard cart flow. Adjust quantities. Add item notes.
- **Place Order** — Customer submits order. Order goes directly to KDS and appears on POS for the table.
- **Order Status** — Customer sees "Order received → Being prepared → Ready" status after placing.
- **Call Waiter Button** — Customer can send a "waiter needed" ping to POS.
- **QR Code is Table-Specific** — Each table's QR code links to the menu with that table pre-selected. No confusion, no wrong table billing.

---

### MODULE 5 — Analytics & Reports Dashboard

Owner-only. Shows business intelligence.

**Sub-features:**
- **Live Dashboard** — Today's revenue, active tables, orders closed, avg bill value, items sold.
- **Sales Report** — Filter by: Today / This Week / This Month / Custom Range. Total revenue, total orders, avg order value.
- **Item Performance** — Top-selling items. Least-selling items. Revenue per item. Useful for menu optimization.
- **Table Performance** — Which tables generate most revenue. Average sitting time.
- **Peak Hours Chart** — Hourly order volume. Helps staff scheduling.
- **Payment Mode Breakdown** — Cash vs Card vs UPI split by day/week.
- **Discount Report** — Total discounts given. By type, by staff member who applied it.
- **Export** — Download reports as CSV or PDF.

---

### MODULE 6 — Customer Management (CRM Light)

**Sub-features:**
- **Customer Directory** — All customers who provided name/phone during billing. Auto-builds over time.
- **Visit History** — Per customer: how many visits, total spend, last visit date.
- **Notes** — Staff can add notes to a customer profile (e.g., "Allergic to peanuts", "Regular — prefers window seat").
- **Search** — Search by name or phone number. Pull up a returning customer quickly at billing.

---

## 6. USER STORIES BY PERSONA

### Owner Stories
- As an owner, I want to add/remove tables with custom names and sections so my POS exactly matches my physical restaurant layout.
- As an owner, I want to upload my full menu with photos, prices, and categories so my waiters and customers see accurate information.
- As an owner, I want to set my tax rate once so every bill calculates it automatically without manual input.
- As an owner, I want to create discount codes (e.g., "10% Friday Happy Hour") so my staff can apply them without miscalculating.
- As an owner, I want to see today's revenue and top-selling items from my phone so I can monitor the business remotely.
- As an owner, I want each table to have a unique QR code that I can print and place on the table so customers can self-order.
- As an owner, I want to create staff accounts with restricted access so my cashier can't change menu prices.

### Cashier / Waiter Stories
- As a cashier, I want to see all tables at a glance with their status so I know which are free, occupied, or need attention.
- As a waiter, I want to add items to a table's bill with one tap and adjust quantities quickly so I don't keep customers waiting.
- As a waiter, I want to add a note to an item (e.g., "no onions") so the kitchen gets the correct instruction.
- As a cashier, I want to apply a discount to a bill and have the total recalculate instantly so the transaction is accurate.
- As a cashier, I want to accept split payments (part cash, part card) so I can handle any situation.
- As a cashier, I want to preview the receipt before finalizing so I can catch errors before the customer pays.
- As a waiter, I want to hold a table's order and return to it later so I can handle interruptions gracefully.

### Kitchen Staff Stories
- As a kitchen staff member, I want to see new orders appear on the KDS screen automatically so I don't miss anything.
- As a kitchen staff member, I want to mark items as ready so the waiter knows when to serve.
- As a kitchen staff member, I want to see special notes per item so I cook it correctly.

### Customer Stories
- As a customer, I want to scan a QR code at my table and see the full menu with photos so I can order without waiting for a waiter.
- As a customer, I want to place my order directly from my phone so I'm in control of what I want.
- As a customer, I want to see my order status after placing so I know it was received.
- As a customer, I want to call a waiter from the QR page so I can get help without waving my hands.

---

## 7. FULL REQUIREMENTS (P0 / P1 / P2)

### P0 — Must Have (Cannot Launch Without These)

| # | Feature | Acceptance Criteria |
|---|---------|---------------------|
| P0-1 | Owner signup + restaurant setup | Owner creates account → sets restaurant name, currency, tax rate → done in < 5 steps |
| P0-2 | Table Manager (add/edit/delete) | Owner can add unlimited tables with custom name, section. Changes reflect instantly on POS. |
| P0-3 | Menu Manager (add/edit/delete) | Owner can add categories and items (name, price, description, photo, dietary tag). Toggling "unavailable" hides item from POS and QR menu. |
| P0-4 | POS billing screen | Waiter selects table → adds items → sees live subtotal + tax → confirms payment → table resets |
| P0-5 | KOT generation | "Send to Kitchen" fires order to KDS screen and/or thermal printer. Contains: table #, items, notes, timestamp. |
| P0-6 | KDS screen | New orders appear in real time. Staff can mark items/orders complete. |
| P0-7 | Tax calculation | Tax rate set in admin applies automatically to every bill. Displayed as line item on receipt. |
| P0-8 | Discount field | Cashier can apply flat (₹/DZD) or percentage (%) discount on any bill. |
| P0-9 | Receipt preview + print | Modal shows full itemized bill before confirming. Print triggers browser print dialog → thermal printer. |
| P0-10 | Payment modes | Cash, Card, UPI selectable per bill. Cash mode shows change calculator. |
| P0-11 | Hold order | Table can be put on hold. Resumes from same state. |
| P0-12 | Today's stats dashboard | Owner/manager sees: revenue, active tables, orders, avg bill. Live updates. |
| P0-13 | Staff roles + access control | Owner, Manager, Cashier, Kitchen each see only their relevant screen. |
| P0-14 | QR code generator | Admin generates QR per table. One-click download as PNG. Table number pre-embedded in QR URL. |

### P1 — Should Have (Strongly Recommended for V1)

| # | Feature |
|---|---------|
| P1-1 | Customer self-order via QR (full flow: browse → cart → place order → status) |
| P1-2 | Customer name + phone capture at billing |
| P1-3 | Customer directory (CRM light) |
| P1-4 | Item performance report (top/bottom sellers) |
| P1-5 | Sales report with date filters + CSV export |
| P1-6 | Per-item order notes |
| P1-7 | Split bill (by people or by items) |
| P1-8 | Multi-payment mode on one bill (e.g., half cash, half UPI) |
| P1-9 | Menu item photos |
| P1-10 | Peak hours chart |
| P1-11 | "Call Waiter" button on QR menu |
| P1-12 | Audio alert on KDS for new order |

### P2 — Future Versions (Design for, Don't Build Yet)

| # | Feature | Target Version |
|---|---------|----------------|
| P2-1 | Visual floor plan editor (drag-drop tables on a map) | V2 |
| P2-2 | Reservation system | V2 |
| P2-3 | Multi-branch management | V2 |
| P2-4 | Inventory / stock management | V2 |
| P2-5 | Loyalty / points program | V2 |
| P2-6 | WhatsApp receipt (send bill to customer's WhatsApp) | V2 |
| P2-7 | Delivery integration (Talabat, Uber Eats) | V3 |
| P2-8 | Native iOS / Android app | V3 |
| P2-9 | AI demand forecasting | V3 |
| P2-10 | Accounting export (QuickBooks, Xero) | V3 |

---

## 8. SYSTEM ARCHITECTURE OVERVIEW

```
┌────────────────────────────────────────────────────────────┐
│                        FRONTEND                            │
│                                                            │
│  Admin Panel      POS Screen    KDS Screen    QR Menu      │
│  (Owner)          (Cashier)     (Kitchen)     (Customer)   │
│                                                            │
│  All built in React / Next.js — runs in browser            │
└───────────────────────────┬────────────────────────────────┘
                            │ HTTPS API + WebSockets (real-time)
┌───────────────────────────▼────────────────────────────────┐
│                        BACKEND                             │
│                                                            │
│  Next.js API Routes or Supabase Edge Functions             │
│  Authentication: Supabase Auth (email/password)            │
│  Real-time: Supabase Realtime (WebSockets)                 │
│  File Storage: Supabase Storage (menu images, logos)       │
│  QR Generation: qrcode.js library (client-side)            │
└───────────────────────────┬────────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────────┐
│                       DATABASE                             │
│                                                            │
│  Supabase (PostgreSQL)                                     │
│                                                            │
│  Tables: restaurants, users, tables, menu_categories,      │
│  menu_items, orders, order_items, customers, discounts,    │
│  kot_tickets, payments, sessions                           │
└────────────────────────────────────────────────────────────┘
```

### Real-Time Flow (How Live Sync Works)

```
Waiter taps "Send to Kitchen"
        │
        ▼
Order saved to DB (order_items table)
        │
        ├──→ Supabase Realtime pushes to KDS screen instantly
        │
        └──→ POS bill panel refreshes
```

---

## 9. TECH STACK RECOMMENDATION (VIBE-CODING FRIENDLY)

These are the tools you'll use to build this with Lovable, Claude, and Codex. All are free-tier friendly or low-cost.

| Layer | Tool | Why |
|-------|------|-----|
| **Frontend Framework** | Next.js (via Lovable or Antigravity) | Best for full-stack. SEO-ready. |
| **Styling** | Tailwind CSS | Fast UI, utility classes. Works with Lovable. |
| **Database + Auth + Realtime** | Supabase | Free tier. PostgreSQL. Built-in auth. Real-time. File storage. All in one. |
| **QR Code Generation** | `qrcode` npm package or `react-qr-code` | Client-side QR generation. No external service needed. Owner downloads PNG directly. |
| **Receipt / Print** | Browser `window.print()` + print CSS | No special library needed. Thermal printers accept standard browser print. |
| **File Uploads (menu images)** | Supabase Storage | Free. CDN-backed. Simple upload API. |
| **Charts (analytics)** | Recharts or Chart.js | Free. Works in React. |
| **Deployment** | Vercel (free tier) | One-click deploy from GitHub. Auto-HTTPS. Custom domain. |
| **Domain** | Namecheap or Porkbun | ~$10/year. Point to Vercel. |

### Recommended Build Sequence in Lovable
1. Set up Supabase project first (5 min) — creates your DB
2. Connect Supabase to Lovable project
3. Build Admin Panel first (configure before operating)
4. Build POS screen
5. Build KDS screen
6. Build QR self-order menu
7. Build Analytics dashboard

---

## 10. GO-LIVE CHECKLIST

These are everything you need before selling this to a real restaurant.

### Technical Requirements

- [ ] **HTTPS** — Mandatory. Supabase/Vercel provides this automatically.
- [ ] **Custom Domain** — `app.tablzpos.com` or white-label per client. (~$10/year)
- [ ] **Auth & Session Security** — Supabase Auth handles this. Ensure row-level security (RLS) is enabled so each restaurant only sees their own data.
- [ ] **Multi-Tenant Architecture** — Each restaurant is isolated. No restaurant can see another's data. Critical.
- [ ] **Database Backups** — Supabase daily backups on Pro plan ($25/month). Enable for production.
- [ ] **Error Handling** — Every form has validation. Every API call has error fallback. No crashes on bad input.
- [ ] **Mobile Responsiveness** — Test on iPad (main device for POS), Android tablet, phone.
- [ ] **Offline Handling** — Show a clear message if internet drops. V2: offline mode queue.
- [ ] **Print Testing** — Test receipt print on an actual thermal printer (Epson TM-T20 is the standard). Test KOT print.
- [ ] **Load Testing** — Simulate 10 concurrent users (waiters) on one restaurant. Check for race conditions on orders.

### QR Code System — Specific Checklist

- [ ] Each table gets a unique URL: `yourdomain.com/menu/[restaurant-slug]/[table-id]`
- [ ] QR code generates from that URL (client-side, no external service)
- [ ] Owner can download QR as PNG from admin panel
- [ ] Printing QR on a 6×6cm card recommended (tell the owner)
- [ ] If QR is scanned before table is created in system — show a "table not found" page, not a crash.

### Business / Legal Requirements

- [ ] **Privacy Policy page** — Required. Even basic one. Customers' phone numbers are being collected.
- [ ] **Terms of Service** — Required before charging restaurants.
- [ ] **Cookie notice** — If you use analytics (Google Analytics etc.)
- [ ] **Payment for your SaaS** — You need a way to charge restaurants. Options: Stripe (global), Paddle (simpler for solo founders), or manual invoice + crypto/PayPal for Algeria-based clients.

### Before Onboarding First Restaurant

- [ ] Test complete flow end-to-end: signup → configure → take order → send to kitchen → checkout → view report
- [ ] Test QR self-order flow on a real phone
- [ ] Test on iPad (most restaurants will use tablets for POS)
- [ ] Write a 1-page "Getting Started" guide for the owner
- [ ] Set up a WhatsApp number or email for support

---

## 11. QR CODE SYSTEM — HOW IT WORKS

This is one of the most important features. Here's the full breakdown.

### How QR Codes Are Generated

**You do NOT create QR codes manually.** The system generates them automatically.

**Flow:**
1. Owner adds Table 7 in the Admin Panel
2. System assigns Table 7 a unique ID (e.g., `tbl_abc123`)
3. System constructs a URL: `https://yourdomain.com/menu/spice-garden/tbl_abc123`
4. QR code is generated from that URL using `react-qr-code` library (in the browser, no API needed)
5. Owner clicks "Download QR" → gets a PNG file
6. Owner prints it, puts it in a table stand on Table 7
7. Customer scans → lands on the menu page → table is pre-identified automatically

### What the Customer Sees

- Branded menu page (restaurant name, logo, colors)
- Full menu with photos, prices, dietary tags
- Cart and order flow
- Order confirmation with status

### What Happens When Customer Orders

```
Customer taps "Place Order"
       │
       ▼
Order created in DB linked to tbl_abc123 (= Table 7)
       │
       ├──→ KDS screen shows new order: "Table 7 — Chicken Biryani x2, Lassi x1"
       │
       └──→ POS screen shows Table 7 is now occupied with a pending order
```

### If QR Code Is Compromised or Needs Replacing

Owner goes to Admin → Tables → Table 7 → "Regenerate QR". New QR, same table. Old QR stops working if you rotate the table ID (optional security feature — V2).

---

## 12. MONETIZATION & PRICING STRATEGY

### Pricing Model: Monthly SaaS Subscription

| Plan | Price (USD) | Target | Limits |
|------|------------|--------|--------|
| **Starter** | $19/mo | Cafés, small restaurants | Up to 10 tables, 1 staff account |
| **Growth** | $49/mo | Mid-size restaurants | Up to 40 tables, 5 staff accounts, analytics |
| **Pro** | $99/mo | Large restaurants | Unlimited tables, unlimited staff, all features, priority support |
| **Algeria pricing** | ~5,000–15,000 DZD/mo | Local market | Same tiers, DZD pricing at black market rate |

### Revenue Projection (Conservative)

| Clients | Plan | Monthly Revenue |
|---------|------|----------------|
| 5 restaurants | Growth $49 | $245/mo |
| 10 restaurants | Growth $49 | $490/mo |
| 5 restaurants | Pro $99 | $495/mo |
| **20 clients mixed** | | **~$900–1,200/mo** |

### How to Collect Payment

- **Foreign clients (UK, US, Canada):** Stripe Checkout (Stripe supports Algeria-registered businesses via intermediary — research this) or Paddle.com (easier for international).
- **Algeria clients:** Manual invoice → payment via CIB, BaridiPay, or cash in person. Convert to USD equivalent.
- **Global fallback:** PayPal invoicing or crypto (USDT).

### White-Label Option (Premium Upsell)

Charge restaurants an extra $30–50/month to have their own subdomain (`pos.spicegarden.com`) and zero Tablz branding visible.

---

## 13. OPEN QUESTIONS

| # | Question | Who Answers | Blocking? |
|---|----------|-------------|-----------|
| Q1 | What currency and tax system to use as default for first restaurant client? | You (based on first client's country) | No |
| Q2 | Will you support thermal printer integration via hardware bridge (e.g., PrintNode) or just browser print? | Research PrintNode vs browser print compatibility | Yes — affects P0-9 |
| Q3 | Do you need an offline mode (works without internet)? Service workers + local queue? | Business decision | No (V2) |
| Q4 | Will Tablz be a white-label product (sold as "custom POS" to each client) or a branded SaaS? | You | No — affects marketing |
| Q5 | What happens to a restaurant's data if they cancel? Exportable? Deleted after X days? | Legal/ToS decision | No |
| Q6 | Will you use Lovable, Antigravity, or another builder for the frontend? | You | Yes — affects build speed |
| Q7 | Multi-language support needed for V1? (Arabic, French for Algeria) | Market decision | No (V1 English only) |
| Q8 | Who handles customer support — you directly, or a ticketing system? | Ops decision | No |

---

## 14. BUILD PHASES (EXECUTION ROADMAP)

### Phase 1 — Foundation (Weeks 1–3)
**Goal: Admin Panel + POS working for one restaurant**

- [ ] Supabase project setup (DB schema, auth, RLS policies)
- [ ] Restaurant onboarding flow (signup → setup wizard)
- [ ] Table Manager (CRUD)
- [ ] Menu Manager (CRUD — categories + items + photo upload)
- [ ] Basic POS screen (select table → add items → checkout)
- [ ] Tax + discount calculation
- [ ] Receipt preview + print

**Deliverable:** One real restaurant can take orders and print bills.

---

### Phase 2 — Kitchen + Real-Time (Weeks 4–5)
**Goal: KOT system + live sync**

- [ ] KOT generation ("Send to Kitchen" button)
- [ ] KDS screen (real-time order queue)
- [ ] Supabase Realtime integration
- [ ] Order notes per item
- [ ] Hold order feature
- [ ] Staff accounts + role-based access

**Deliverable:** Waiter sends to kitchen, kitchen sees it live.

---

### Phase 3 — QR Self-Order (Weeks 6–7)
**Goal: Customer-facing self-order menu**

- [ ] QR code generator in admin panel (download PNG)
- [ ] Public menu page (branded, no login)
- [ ] Customer cart + order placement
- [ ] Order status page
- [ ] "Call Waiter" button
- [ ] Customer name + phone capture at billing

**Deliverable:** Customer scans QR, orders without waiter.

---

### Phase 4 — Analytics + CRM (Weeks 8–9)
**Goal: Business intelligence for the owner**

- [ ] Live stats dashboard (today)
- [ ] Sales report (date range filter)
- [ ] Item performance report
- [ ] Peak hours chart
- [ ] Payment mode breakdown
- [ ] Customer directory (CRM light)
- [ ] CSV export

**Deliverable:** Owner opens dashboard and sees how business is performing.

---

### Phase 5 — Polish + Go Live (Week 10)
**Goal: Production-ready**

- [ ] Mobile/tablet responsiveness audit
- [ ] Error handling + empty states
- [ ] Loading states
- [ ] Onboarding wizard for new restaurants
- [ ] Privacy policy + ToS pages
- [ ] Custom domain setup
- [ ] Payment integration for SaaS billing (Stripe/Paddle)
- [ ] First real client onboarded
- [ ] Support channel set up (WhatsApp or email)

**Deliverable:** Tablz POS is live and generating revenue.

---

## 15. SUCCESS METRICS

### Leading Indicators (Days 1–30 Post Launch)

| Metric | Target |
|--------|--------|
| Time to complete setup (signup → first order) | < 30 minutes |
| Orders processed per day per restaurant | 20+ |
| Staff onboarding time (cashier starts using it) | < 10 minutes |
| QR self-order completion rate | > 60% of scans result in an order |
| Crash/error rate | < 1% of sessions |

### Lagging Indicators (Month 2–6)

| Metric | Target |
|--------|--------|
| Restaurant monthly churn rate | < 5% |
| MRR at 3 months | $500+ |
| MRR at 6 months | $1,500+ |
| NPS from restaurant owners | > 50 |
| Average revenue per restaurant per month | $50+ |

---

## APPENDIX A — DATABASE SCHEMA SKETCH

```sql
-- Core entities
restaurants     (id, name, slug, logo_url, currency, tax_rate, created_at)
users           (id, restaurant_id, email, role, name, created_at)
tables          (id, restaurant_id, name, section, capacity, status, created_at)
menu_categories (id, restaurant_id, name, sort_order, created_at)
menu_items      (id, category_id, restaurant_id, name, description, price,
                 image_url, dietary_tag, is_available, created_at)

-- Operations
orders          (id, restaurant_id, table_id, customer_name, customer_phone,
                 status, payment_mode, discount_amount, tax_amount, total,
                 created_at, closed_at)
order_items     (id, order_id, menu_item_id, quantity, unit_price, notes)
kot_tickets     (id, order_id, table_id, status, created_at, completed_at)
payments        (id, order_id, mode, amount, created_at)

-- CRM
customers       (id, restaurant_id, name, phone, total_visits, total_spend,
                 notes, created_at)

-- Config
discounts       (id, restaurant_id, name, type, value, valid_from, valid_to,
                 is_active)
```

---

## APPENDIX B — RECOMMENDED NEXT STEP

**Your next action (when you're ready to execute):**

1. Open Lovable (or Antigravity)
2. Start with this prompt:
   > *"Build a Supabase-connected Next.js admin panel for a restaurant POS system. Start with: restaurant setup form (name, logo upload, currency, tax rate), then a Table Manager page where the owner can add/edit/delete tables with name and section fields, and a Menu Manager with categories and items (name, price, description, photo upload, dietary tag, available toggle). Use Tailwind CSS. Dark theme with amber accent color."*
3. Connect your Supabase project credentials
4. Follow Phase 1 of the build roadmap above

---

*Document prepared by: Claude (Visible24 Planning Session)*
*Date: June 2026*
*Version: 1.0 — Ready for execution*