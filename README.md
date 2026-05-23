# AI-Driven — Personal Finance Analytics Platform

> AI-powered personal finance platform with bank/UPI transaction analysis, smart categorization, document parsing, and an AI financial advisor.

**Built by Ayush Jaiswal** · 23/CS/102 · Delhi Technological University (DTU)

---

## Features

- **Secure auth flow** — Login / signup with OTP verification (UI)
- **Guided onboarding** — Link bank accounts via RBI Account Aggregator flow, add UPI IDs, consent-based data access
- **Smart dashboard** — Net worth, income vs expense charts, monthly spending limit, quick transfer, money movement
- **Transaction analysis** — Filter by category and payment mode (UPI / NEFT / Card), search by merchant or UPI ID
- **Document upload & analysis** — Upload CSV bank statements; the app parses them, auto-detects columns, extracts every transaction, and AI-categorizes each one (also accepts PDF / Word / Excel)
- **AI chat advisor** — Natural-language Q&A over your financial data ("How much did I spend on food?", "Show my UPI breakdown")
- **Indian-first** — INR currency formatting (₹1,50,000), UPI transaction parsing, Indian banks

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| UI | React 18, inline-styled components |
| Charts | Recharts |
| Icons | Lucide React |
| CSV parsing | PapaParse |
| Persistence | Supabase (PostgreSQL) + localStorage fallback |
| Deployment | Vercel |

---

## Run locally

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Open http://localhost:3000
```

That's it for the demo. If you want database persistence, follow the Supabase setup below.

---

## Supabase setup (database)

1) Create a Supabase project and grab the **Project URL** + **Anon public key**.
2) Add `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

3) In Supabase SQL Editor, run `supabase/schema.sql`.

> Note: This demo disables RLS for simplicity. Enable policies before production use.

---

## Deploy to Vercel (free, ~5 minutes)

### Option A — via GitHub (recommended)

1. Create a new repository on GitHub (e.g. `finesse-ai-finance`).
2. Push this project:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: AI-Driven finance platform"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/finesse-ai-finance.git
   git push -u origin main
   ```
3. Go to [vercel.com](https://vercel.com), sign in with GitHub.
4. Click **Add New → Project**, import your repo.
5. Leave all settings as default (Vercel auto-detects Next.js).
6. Click **Deploy**.
7. In ~1 minute you get a live link like `https://finesse-ai-finance.vercel.app` — **put this on your resume.**

### Option B — via Vercel CLI

```bash
npm i -g vercel
vercel
```

Follow the prompts. Done.

---

## Testing the document analyzer

A sample bank statement is included at `public/sample-bank-statement.csv`.
On the **Documents** page, upload this file (or download it from `/sample-bank-statement.csv` on the live site) to see real CSV parsing, transaction extraction, and AI categorization in action.

---

## Important note on data

The dashboard balances and transactions are **demo data** generated for showcasing the UI — no real bank connection is made (that requires RBI Account Aggregator FIU licensing, which is a regulated company-level process).

The **document upload feature processes real CSV files** you provide — that's the part that analyzes actual data.

---

## Roadmap (to make it full-stack)

- [x] Add Supabase (PostgreSQL) backend so uploaded transactions persist
- [ ] Real PDF parsing with `pdf.js`, Word with `mammoth`, Excel with `SheetJS`
- [ ] Connect a real Account Aggregator sandbox (Setu / Finvu) for live bank data
- [ ] Integrate an LLM API for the AI advisor (currently rule-based)
- [ ] Add NextAuth.js for real authentication

---

## License

MIT — built as a portfolio project.
# finesse-ai-finance
