# Health Partner

Health Partner is an AI-powered health assistant web app that combines a conversational health AI with an emergency SOS feature, so users can get quick health guidance and reach help fast when it matters.

## Features

### 🩺 AI Health Tools (Gemini-powered)
- **MedGuide (Symptom Checker)** — Describe your symptoms in plain language and get AI-generated disease information, possible drug interactions, and care recommendations.
- **Blood Test Analyzer** — Upload a blood test report (PDF) and get an AI breakdown of abnormal high/low values, possible underlying conditions, dietary recommendations, medication suggestions, and lifestyle changes.
- **Skin Health Monitor** — Upload a photo of a skin concern and receive an AI assessment (condition, confidence score, description) along with care recommendations and suggested products.
- **Health & Fitness Coach** — Enter your age, gender, height, weight, and fitness goals to get a personalized diet and fitness plan.
- **Mental Health Coach** — A guided, conversational coach that builds a personalized wellness plan based on your profile and goals.
- **Health Legal Agent** — Ask health-related legal/rights questions (e.g. patient rights, insurance, medical consent) and get AI-generated guidance.

### 📅 Appointments & Scheduling
- **Smart Scheduling Assistant** — A conversational, chat-based flow (rate-limited) that helps you find and book a doctor's appointment through natural conversation.
- **Interactive Assistant** — A chatbot that pulls the live list of doctors and specializations and helps guide patients to book a visit.
- **Manage Appointments** — View upcoming/past appointments, reschedule or cancel bookings, and check real-time slot availability per doctor to avoid double-booking.
- **Video Consultations** — Automatically generates a video meeting link (Jitsi Meet) for a booked appointment.
- **Voice Assistant** — Browser-based speech-to-text (Web Speech API) so users can interact hands-free instead of typing.

### 🚨 Emergency & Safety
- **SOS Button** — A one-tap emergency alert button (nav bar and card variants) that pings a backend `/api/sos` endpoint to trigger emergency assistance/alerts.

### 🔐 Accounts & Data
- **Authentication** — Email/password signup and login with hashed passwords (bcrypt) and JWT-based session tokens; protected routes for profile and appointment data.
- **Persistent Storage** — MongoDB (via Mongoose) stores users and appointments; doctor listings and chat logs are currently served from in-memory/mock data in `server.js`.
- **Responsive UI** — Built with React, TypeScript, Tailwind CSS, and Lucide icons for a clean, mobile-friendly experience.

## Tech Stack

**Frontend**
- React 18 + TypeScript
- Vite
- React Router DOM
- Tailwind CSS
- Lucide React (icons)

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JSON Web Tokens (JWT) for auth
- bcrypt.js for password hashing
- Twilio for SOS/SMS alerts
- Google Generative AI SDK
- Google APIs client

## Project Structure

```
Health-Partner/
├── models/                      # Mongoose schemas (User, Appointment)
├── src/
│   ├── components/
│   │   ├── Auth/                # Login, Signup
│   │   ├── BloodTestAnalyzer.tsx
│   │   ├── HealthFitnessCoach.tsx
│   │   ├── HealthLegalAgent.tsx
│   │   ├── MedGuide.tsx
│   │   ├── MentalHealthCoach.tsx
│   │   ├── SkinHealthMonitor.tsx
│   │   ├── SmartScheduling.tsx
│   │   ├── ManageAppointments.tsx
│   │   ├── InteractiveAssistant.tsx
│   │   ├── VoiceAssistant.tsx
│   │   ├── SOSButton.tsx
│   │   ├── Header.tsx
│   │   └── Hero.tsx
│   ├── utils/gemini.ts          # Gemini API helper (model calls, retries)
│   ├── api/config.ts            # API base URL config
│   └── App.tsx / main.tsx       # App entry
├── db.js                        # MongoDB connection setup
├── server.js                    # Express server & API routes
├── index.html                   # Frontend entry HTML
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm
- A MongoDB instance (local or hosted, e.g. MongoDB Atlas)
- API keys/credentials for:
  - Google Generative AI (Gemini)
  - Twilio (Account SID, Auth Token, phone number)
  - Google APIs (if using location/Google service features)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/santhoshkumaritla/Health-Partner.git
   cd Health-Partner
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Configure environment variables

   Create a `.env` file in the project root with the following (adjust as needed):
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_phone_number
   PORT=5000
   ```

### Running the App

Run both the backend and frontend together in development mode:

```bash
npm run dev
```

Or run them separately:

```bash
npm run server   # Starts the Express backend with nodemon
npm run client   # Starts the Vite dev server for the frontend
```

Build for production:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Runs backend and frontend concurrently |
| `npm run server` | Starts backend with nodemon (auto-reload) |
| `npm run client` | Starts Vite frontend dev server |
| `npm run build` | Builds the frontend and starts the server |
| `npm start` | Starts the Express server |

## Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

## License

No license specified yet.
