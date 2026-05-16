# Nandi Agro — Product Requirements Document

## Problem Statement
Modern, fully responsive agriculture e-commerce platform (MERN-style with FastAPI backend) called **Nandi Agro** focused on fertilizers and agricultural products. Clean green/white theme, AI chatbot, WhatsApp support, JWT auth, mock payments.

## User Personas
- **Farmer**: Browses by category, checks usage/ingredients, asks the AI chatbot, places COD orders.
- **Home gardener**: Buys seeds, tools, neem-oil; reads reviews; uses wishlist.
- **Admin** (P1): Manages catalog, stock, offers, orders, analytics.

## Architecture
- Backend: FastAPI + Motor (MongoDB), JWT (HS256) httpOnly cookies, bcrypt, GPT-5.2 via emergentintegrations
- Frontend: React 19 + React Router, Tailwind + Shadcn, Framer Motion, Sonner toasts
- Storage: Local cart/wishlist via localStorage; server wishlist sync for logged-in users

## What's Been Implemented (2026-02 — initial build)
- JWT auth: register, login, logout, /me, forgot/reset-password (admin & test user seeded)
- Products: list with q/category/brand/price/stock filters + sort + pagination, featured, detail with reviews & related
- Categories (6 seeded) & Offers (3 seeded)
- Cart (localStorage), Wishlist (local + server for users)
- Orders: mock payment (COD/UPI/Card), tax + shipping calc, order success page
- Reviews: rating, recompute avg rating on submission
- AI Chatbot floating widget powered by GPT-5.2 (Emergent LLM key)
- WhatsApp floating button
- Pages: Home (hero/categories/offers banner/recommended/testimonials), Products, Detail, Cart, Checkout, OrderSuccess, Offers, About, Contact (form + map), Login, Signup, Wishlist, Categories
- Responsive, mobile menu, search, sonner toasts, loading spinners, pagination
- Design: Outfit/Manrope fonts, green/earthy palette per design_guidelines.json

## Backlog (P0/P1/P2)
- **P0** — none blocking
- **P1** — Admin Dashboard: secure login, product CRUD, stock manager, offer manager, orders list, basic analytics (recharts)
- **P1** — Dark mode toggle (extra feature deferred)
- **P1** — Product comparison page (extra feature deferred)
- **P2** — Real payment gateway (Stripe/Razorpay)
- **P2** — Order tracking with status updates
- **P2** — Email notifications for orders (Resend / SendGrid)

## Test Accounts
See `/app/memory/test_credentials.md`.
