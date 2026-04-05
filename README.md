# 🚀 AI Startup Idea Validator

The **AI Startup Idea Validator** is a powerful tool designed to help entrepreneurs and founders quickly validate their startup concepts using high-performance AI. Built with **Gemini 2.5 Flash** and the **Vercel AI SDK**, it generates structured, real-time reports on market viability, technical feasibility, and potential profitability.

![Dashboard Preview](https://github.com/Harshwardhan-Kamble/AI-Startup-Idea-Validator/raw/main/repo-assets/dashboard.png) *(Placeholder if you add assets later)*

## ✨ Features

- **Real-Time AI Validation**: Leverage Gemini 2.5 Flash for rapid analysis of problem statements and solutions.
- **Structured JSON Reports**: Get consistent insights into Profitability, Risk Level, Market Overview, and Tech Recommendations.
- **Robust Persistence**: All validated ideas and reports are securely stored in a **PostgreSQL** database via **Prisma**.
- **Interactive Dashboard**: Track your validation history and manage previous reports with ease.
- **Export & Share**: Instantly export your validation reports to high-quality **PDFs** or share them via a unique link.
- **Modern UI/UX**: A sleek, dark-themed interface built with **Tailwind CSS** and **Lucide Icons**.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React + Vite
- **Styling**: Tailwind CSS
- **AI Integration**: Vercel AI SDK (@ai-sdk/react)
- **Icons**: Lucide React

### Backend
- **Server**: Hono (Node.js)
- **Database**: PostgreSQL (Hosted on Neon.tech)
- **ORM**: Prisma
- **AI Engine**: Google Generative AI (Gemini 2.5 Flash)

## 🚦 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/Harshwardhan-Kamble/AI-Startup-Idea-Validator.git
cd AI-Startup-Idea-Validator
```

### 2. Configure Environment Variables

#### Backend (`backend/.env`)
Create a `.env` file in the `backend/` directory:
```env
DATABASE_URL="your_postgresql_url"
GEMINI_API_KEY="your_google_ai_key"
PORT=9000
```

#### Frontend (`frontend/.env`)
Create a `.env` file in the `frontend/` directory:
```env
VITE_API_BASE_URL="http://localhost:9000"
VITE_USE_MOCK_DATA=false
```

### 3. Install Dependencies
```bash
# In the root directory (using pnpm/npm)
cd backend && npm install
cd ../frontend && npm install
```

### 4. Setup Database
```bash
cd backend
npx prisma migrate dev --name init
```

### 5. Run the Application
Start both the backend and frontend development servers:

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:5000`.

## 📈 Roadmap

- [x] Gemini 2.5 Migration
- [x] Robust JSON mapping for AI responses
- [x] PDF Export & Sharing
- [x] Persistent Database Integration
- [ ] Multi-user authentication
- [ ] Competitor pricing analysis

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
