# ✨ SummAIry: AI-Powered Content Summarizer

SummAIry is a production-ready, full-stack web application designed to optimize reading efficiency. By parsing and scraping raw texts, web articles, PDFs, and TXT files, SummAIry generates multi-format summaries, sentiment telemetry, primary topic breakdowns, and key actionable insights using **Groq API** with **LangChain**. It features a real-time interactive QA chat interface where users can query their documents directly, paired with an analytics dashboard tracking reading metrics.

---

## 🏗️ System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client [React Frontend - Vite + Tailwind]
        UI[User Dashboard & Analytics]
        Chat[Interactive QA Chat Sidebar]
        Token[JWT Token Store]
    end

    subgraph Server [Express Backend Node.js]
        Auth[Auth Middleware]
        Parser[PDF & TXT Parser - pdf-parse]
        Scraper[Cheerio Web Scraper]
        Router[API Route Controllers]
        
        subgraph AIService [AI Summarization Engine]
            LC[LangChain JS]
            Groq[ChatGroq Client]
        end
    end

    subgraph Database [MongoDB Atlas]
        Users[(Users Collection)]
        Summaries[(Summaries Collection)]
        Chats[(Chats Collection)]
    end

    subgraph Monitoring [LangSmith Console]
        LS[Prompt Telemetry & Tracing]
    end

    UI -->|Ingests text / URLs / files| Router
    Token -->|Bearer JWT Header| Auth
    Auth --> Router
    Router -->|PDF upload stream| Parser
    Router -->|Web scraper trigger| Scraper
    Parser --> AIService
    Scraper --> AIService
    AIService -->|Invoke llama3 LLM| Groq
    Groq -->|Trace & Log Latency/Tokens| LS
    AIService -->|Structured JSON Response| Router
    Router -->|Insert analytics & summaries| Database
    Chat -->|Send QA prompt| Router
    Router -->|Fetch history context & answer| Database
```

---

## 🛠️ Technology Stack

* **Frontend**: React.js (Vite), Tailwind CSS, Framer Motion (micro-animations), Recharts (graphs), Axios, React Router DOM, React Hot Toast (toasts), Lucide React (icons).
* **Backend**: Node.js, Express.js (MVC structure), MongoDB Atlas, Mongoose, Multer (file uploads), Cheerio & Axios (web scraping), pdf-parse (PDF extraction), express-validator (validations).
* **AI & Telemetry**: Groq SDK (`llama3-8b-8192` model), LangChain JS Core, LangSmith Tracing (telemetry metrics).

---

## 📂 Project Structure

```text
AI-powered content summarizer/
├── API_DOCUMENTATION.md
├── README.md
│
├── backend/
│   ├── config/             # DB, Groq and LangSmith initializations
│   ├── controllers/        # Register/Login, Summary handling, Chat QA logics
│   ├── middleware/         # JWT validation & file upload guards
│   ├── models/             # Mongoose Schemas (User, Summary, Chat)
│   ├── routes/             # Express routing mapping
│   ├── services/           # PDF parsing, web scraping, LangChain Groq bindings
│   ├── .env.example
│   ├── server.js           # Server bootstrap
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/     # Navbar, Loader, TextInput tabs, UploadBox, ChatPanel
    │   ├── pages/          # Login, Register, Dashboard, History lists, Recharts Analytics, Profile
    │   ├── services/       # Axios API client interceptor
    │   ├── App.jsx         # Routes coordinator
    │   ├── index.css       # Tailwind rules & glassmorphic utilities
    │   └── main.jsx
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    ├── index.html
    └── package.json
```

---

## 🚀 Getting Started Locally

### Prerequisites
* **Node.js**: `v18.x` or higher
* **MongoDB**: A local instance or MongoDB Atlas cluster connection string
* **Groq API Key**: Obtain from [Groq Console](https://console.groq.com/)
* **LangSmith API Key**: (Optional, for tracing) Obtain from [LangSmith Console](https://smith.langchain.com/)

---

### Step 1: Configure the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Create your local environment file:
   ```bash
   cp .env.example .env
   ```
4. Update the `.env` variables with your credentials:
   * Define `MONGO_URI` connection.
   * Add your `GROQ_API_KEY`.
   * Add `JWT_SECRET`.
   * (Optional) Configure `LANGCHAIN_API_KEY` for LangSmith tracing logs.
   * (Optional) Set `MAX_FILE_SIZE_MB` to cap PDF/TXT uploads — if omitted, there is no fixed megabyte limit in docs or UI.

5. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *(Backend server boots by default on `http://localhost:5000`)*

---

### Step 2: Configure the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Launch the Vite dev server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser:
   * **URL**: `http://localhost:5173`

---

## 🌐 Production Deployment Guide

### Backend Deployment (Render)

1. Sign up on [Render](https://render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your Git repository containing the codebase.
4. Set the following fields in the Render dashboard:
   * **Root Directory**: `backend`
   * **Build Command**: `npm install`
   * **Start Command**: `node server.js`
5. Navigate to **Environment** tab and add the Environment Variables:
   * `MONGO_URI`: `your_mongodb_atlas_connection_string`
   * `JWT_SECRET`: `your_jwt_signing_secret`
   * `GROQ_API_KEY`: `your_groq_api_key`
   * `NODE_ENV`: `production`
   * `PORT`: `5000`
   * `FRONTEND_URL`: `https://your-frontend-domain.vercel.app` (Add after deploying frontend)
   * (Optional) LangSmith telemetry keys.
6. Click **Deploy Web Service**. Render will build and start your API.

---

### Frontend Deployment (Vercel)

1. Sign up on [Vercel](https://vercel.com/).
2. Click **Add New** and choose **Project**.
3. Import your Git repository.
4. Configure the Vercel build settings:
   * **Root Directory**: `frontend`
   * **Framework Preset**: `Vite`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
5. Configure the Vercel rewrite configuration for routing. Create a `vercel.json` file in the `frontend/` folder:
   ```json
   {
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://your-backend-render-url.onrender.com/api/$1" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
   *(This automatically proxies frontend `/api/*` traffic directly to your backend Render URL in production)*
6. Click **Deploy**. Vercel will build and host your static SPA.
7. Grab your Vercel URL and update the `FRONTEND_URL` variable in your Render backend settings so CORS allows requests.
