# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Customers:** Consumers in India discovering local experiences, D2C products, and curated guides, claiming promo offers, and redeeming bookings via instant QR passes.
- **Creators / Influencers:** Content creators browsing open brand campaigns, enrolling to receive trackable promo codes (e.g., `GLOW-ANANYA`, `BREW-KABIR`), sharing them across Reels/Stories/YouTube, and withdrawing verified wallet earnings via UPI or bank transfer.
- **Businesses:** Independent brands, roasteries, studios, and local venues listing products/services, setting fixed ₹ or percentage (%) commissions, approving creator enrollments, logging promo-code sales, and managing KYC/integrations.
- **Admins:** Platform operators moderating content, verifying business KYC, and settling influencer payout requests with UTR references.

## Product Purpose

VALUEOUS is a balanced three-sided discovery-to-commerce platform connecting Customers, Creators, and Businesses through trackable promo codes, curated local experiences, and automated commission wallets.

## Positioning

Outcome-based commerce where every recommendation is backed by a trackable promo code, transparent per-sale ₹/% payout math, and instant QR pass redemption—without upfront ad spend for businesses or opaque affiliate links for creators.

## Operating Context

- Indian commerce context (`₹` INR pricing, UPI/Bank payouts, UTR settlement references, local city edits such as Bengaluru).
- Used across desktop and mobile web: public discovery/marketplace on `/`, `/popular`, `/categories`, `/how-it-works`, `/pricing`, `/pay-models`, `/brands/[slug]`, `/creators/[handle]`, `/products/[slug]`, `/services/[id]`, plus authenticated role workspaces (`/customer/*`, `/creator/*`, `/influencer/*`, `/business/*`, `/admin/*`, `/login`, `/register`, `/settings/security`).

## Capabilities and Constraints

- Existing Next.js 15 App Router, React 19, Tailwind CSS, Drizzle ORM, and API routes (`/api/*`) must remain intact and functional.
- All existing routes, role-based auth (`/login` 1-click demo accounts), and interactive flows (enrollment, sale logging, payouts, bookings, QR passport) must continue working.
- Marketing copy and headlines may be rewritten to be sharper while preserving product truth and real metrics/demo data.
- Local verification required before any push (`npm run typecheck`, `npm run build`, local browser verification).

## Brand Commitments

- Brand name: **VALUEOUS**
- Three-sided identity: **Customers × Creators × Businesses**
- Keep all existing routes and functional flows intact.

## Evidence on Hand

- Demo accounts and seeded data in `scripts/seed.ts` and `README.md` (VedaGlow Botanicals, Koraput Estate Coffee, Ananya `@ananya`, Kabir `@kabir`, Platform Admin).
- Local fonts installed: `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono` (additional fonts may be added if needed).

## Product Principles

1. **Balanced three-sided clarity:** Customers, Creators, and Businesses each see their immediate value and entry point without competing clutter.
2. **Transparent unit economics:** Commission math (`₹` fixed or `%` per sale), buyer discounts, and wallet balances are legible at a glance.
3. **Trust through verification:** Verified businesses, trackable promo codes, QR pass check-ins, and UTR-settled payouts ground every interaction.
4. **Sharp, grounded copy:** Direct, specific language over generic marketplace clichés.
