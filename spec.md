# SellerPilot AI

## Current State
New project with no existing implementation.

## Requested Changes (Diff)

### Add
- User authentication (login/signup with role-based access)
- Dashboard with key seller metrics (revenue, orders, profit summary)
- AI Product Listing Generator: input product details, generate optimized titles/descriptions for Meesho, Amazon, Flipkart
- Seller Profit Calculator: calculate selling price, platform fees, shipping, net profit
- Saved Products Library: save and manage generated listings
- Freemium system: Free plan (limited generations) and Pro plan (unlimited)
- Navigation sidebar with all major sections

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: User auth, product listings CRUD, profit calculation logic, usage tracking (free vs pro), plan management
2. Frontend: Auth pages, dashboard, AI listing generator form, profit calculator, saved library, pricing/upgrade page
3. Freemium gating: track usage count per user, block free users beyond limit, show upgrade prompt
