# AI-Powered Content Summarizer — Test Checklist

## Prerequisites
- [ ] Copy `backend/.env.example` to `backend/.env` and fill in `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`
- [ ] Optional: set `LANGCHAIN_TRACING_V2=true` and `LANGCHAIN_API_KEY` for LangSmith
- [ ] MongoDB Atlas cluster reachable from your network
- [ ] Backend: `cd backend && npm install && npm run dev` (port 5000)
- [ ] Frontend: `cd frontend && npm install && npm run dev` (port 5173)

---

## Authentication
- [ ] Register with name, email, password (min 6 chars)
- [ ] Register validation: invalid email shows error message
- [ ] Register validation: duplicate email returns error
- [ ] Login with valid credentials → redirects to Dashboard
- [ ] Login with wrong password → error toast
- [ ] Access `/` without token → redirects to `/login`
- [ ] Access `/login` while logged in → redirects to `/`
- [ ] Logout clears token and redirects to login
- [ ] Expired/invalid token → 401 redirects to login
- [ ] Profile page loads user from `GET /api/auth/me`

---

## Text Summarization
- [ ] Paste text &lt; 50 chars → validation error
- [ ] Paste text ≥ 50 chars → summary generated
- [ ] All 6 summary formats (Short, Detailed, Highlights, Executive, Academic, Notes) generate
- [ ] Switch format on result → updates without re-calling AI
- [ ] Keywords, topics, sentiment, reading time display correctly
- [ ] "New Document" clears result and shows input again

---

## URL Summarization
- [ ] Invalid URL (no http/https) → client validation error
- [ ] Valid article URL → scrapes and summarizes
- [ ] JS-only SPA URL → graceful error message

---

## File Upload
- [ ] Upload PDF → extracts text and summarizes
- [ ] Upload TXT → summarizes
- [ ] Reject .docx / other types → error
- [ ] File over `MAX_FILE_SIZE_MB` (if set in `.env`) → size error
- [ ] Remove file before submit works

---

## Chat (Q&A)
- [ ] Chat disabled when no active summary
- [ ] Ask question → AI answer appears
- [ ] Quick prompts work when summary is active
- [ ] Chat history persists on reload (same summary)
- [ ] Open summary from History → chat history loads

---

## History
- [ ] List shows all user summaries (newest first)
- [ ] Search by keyword finds matches
- [ ] Filter by summary type works
- [ ] Delete summary → removed from list
- [ ] Open summary → navigates to Dashboard with document loaded

---

## Analytics
- [ ] Empty state when no summaries
- [ ] Stats cards: total, time saved, avg reduction
- [ ] Activity timeline chart renders
- [ ] Sentiment pie chart renders
- [ ] Summary type bar chart renders

---

## API / Integration
- [ ] `POST /api/auth/register` ↔ frontend register
- [ ] `POST /api/auth/login` ↔ frontend login
- [ ] `GET /api/auth/me` ↔ profile refresh
- [ ] `POST /api/summaries` ↔ text, url, file upload
- [ ] `GET /api/summaries` ↔ history list
- [ ] `GET /api/summaries/:id` ↔ open from history
- [ ] `PUT /api/summaries/:id/type` ↔ format switcher
- [ ] `DELETE /api/summaries/:id` ↔ delete card
- [ ] `GET /api/summaries/analytics/dashboard` ↔ analytics page
- [ ] `POST /api/chats` ↔ ask question
- [ ] `GET /api/chats/:summaryId` ↔ chat history
- [ ] CORS allows `FRONTEND_URL` origin with credentials

---

## Production Readiness
- [ ] `NODE_ENV=production` hides error stacks
- [ ] `FRONTEND_URL` set to deployed frontend domain
- [ ] `VITE_API_URL` set to production API for frontend build
- [ ] MongoDB IP whitelist / VPC configured
- [ ] JWT_SECRET is strong and unique
- [ ] Groq API key has quota and billing enabled
- [ ] `npm run build` succeeds in frontend
