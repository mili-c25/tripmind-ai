# ✈️ TripMind AI

### Your Personal AI-Powered Travel Planner

TripMind AI is a travel-planning web application designed to simplify the process of organising personalised trips. Users can enter their destination, departure city, travel dates, number of travellers, budget, travel style and preferences to prepare a structured travel plan.

The project is being developed with Next.js, TypeScript and a modular API architecture, with the goal of integrating intelligent itinerary generation, destination information and route planning.

**Project Status:** Active development — frontend, trip validation API and itinerary integration foundation implemented.

---

## 📸 Project Preview

### Homepage
![TripMind AI Homepage](screenshots/homepage.png)

### Trip Planner
![TripMind AI Planner](screenshots/planner.png)

---

## ✨ Features Implemented

- Travel-focused homepage.
- Interactive navigation bar.
- Dedicated trip-planning interface.
- Destination and departure city inputs.
- Departure and return date selection.
- Traveller count and budget inputs.
- Travel-style and preference selection.
- Client-side form validation.
- Backend request validation using Next.js API routes.
- Date validation and trip-duration limits.
- Structured itinerary response schema.
- Planner-to-results page integration.
- Session-based storage of trip details and itinerary metadata.
- Trip overview and illustrative budget breakdown.
- Conditional results rendering for itinerary-generation status.

### Current itinerary generation status

The itinerary API currently supports a **validation-only development mode**. In this mode, trip details are validated and returned without making a paid OpenAI API request.

The OpenAI integration foundation and structured output schema have been added, but real AI generation is not currently enabled.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React | User interface development |
| TypeScript | Type-safe application development |
| Tailwind CSS | Styling and responsive UI |
| Next.js API Routes | Backend API and request handling |
| OpenAI SDK | Foundation for future AI integration |
| JSON Schema | Structured itinerary response format |
| Node.js | JavaScript runtime |
| Git & GitHub | Version control |

---

## 🏗️ Application Architecture

TripMind AI currently follows a Next.js full-stack architecture.

1. **Frontend:** Users enter their trip details through the planner.
2. **Client-side validation:** Required fields, dates and budget are checked.
3. **Backend API:** The itinerary endpoint validates incoming requests.
4. **Itinerary schema:** Defines the expected structure of a generated travel plan.
5. **Results page:** Displays trip details, budget information and itinerary-generation status.

---

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/trips` | Validates submitted trip details |
| POST | `/api/itinerary` | Validates trip details and handles itinerary generation |

### Itinerary API

The `/api/itinerary` endpoint currently supports:

- Required-field validation.
- Date-format and calendar-date validation.
- Return-date validation.
- Traveller-count validation.
- Optional budget validation.
- Maximum trip-duration validation.
- Validation-only response mode.
- Structured itinerary generation integration foundation.

---

## 📂 Project Structure

```text
tripmind-ai/
│
├── public/
│
├── screenshots/
│   ├── homepage.png
│   └── planner.png
│
├── src/
│   └── app/
│       ├── api/
│       │   ├── itinerary/
│       │   │   └── route.ts
│       │   └── trips/
│       │       └── route.ts
│       │
│       ├── components/
│       │   └── Navbar.tsx
│       │
│       ├── lib/
│       │   └── itinerary-schema.ts
│       │
│       ├── plan/
│       │   └── page.tsx
│       │
│       ├── results/
│       │   └── page.tsx
│       │
│       ├── page.tsx
│       ├── layout.tsx
│       └── globals.css
│
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js and npm.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/mili-c25/tripmind-ai.git
```

### 2. Navigate to the project

```bash
cd tripmind-ai
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
TRIPMIND_VALIDATION_ONLY=true
```

This enables validation-only development mode and skips paid OpenAI API requests.

An OpenAI API key is not required for this mode.

**Security:** Never commit `.env.local` or expose API keys in your source code or GitHub repository.

### 5. Start the development server

```bash
npm run dev
```

### 6. Open the application

Visit:

```text
http://localhost:3000
```

---

## 🗺️ Development Roadmap

- [x] Homepage and navigation interface.
- [x] Trip-planning form.
- [x] Client-side form validation.
- [x] Backend trip validation API.
- [x] Structured itinerary schema.
- [x] Planner and results page integration.
- [x] Validation-only itinerary API mode.
- [ ] Free itinerary-generation engine.
- [ ] Destination information integration.
- [ ] Database integration for saving trips.
- [ ] Interactive map and route planning.
- [ ] Improved budget estimation.
- [ ] My Trips dashboard.
- [ ] Automated testing and error handling.
- [ ] Deployment and performance optimisation.

---

## 🎯 Project Goal

The goal of TripMind AI is to build a practical and intelligent travel-planning platform that reduces the effort involved in organising trips.

The project focuses on combining full-stack web development, structured data handling, validation, algorithms and travel-related information into one application.

---

### 💡 Built with curiosity, creativity and a passion for technology.
