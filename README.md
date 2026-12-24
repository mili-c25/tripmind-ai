# ✈️ TripMind AI

### Your Personal AI-Powered Travel Planner

TripMind AI is a travel-planning web application designed to simplify the process of organising personalised trips. Users can enter their destination, departure city, travel dates, number of travellers, budget, travel style and preferences to prepare a structured travel plan.

The project is being developed with Next.js, TypeScript and a modular architecture, with a focus on intelligent itinerary generation, place validation, budget awareness and route planning.

**Project Status:** Active development — frontend, trip validation API, structured itinerary schema and a standalone, tested itinerary-engine foundation implemented.

---

## 📸 Project Preview

### Homepage
![TripMind AI Homepage](screenshots/homepage.png)

### Trip Planner
![TripMind AI Planner](screenshots/planner.png)

---

## ✨ Features Implemented

### Frontend
- Travel-focused homepage.
- Interactive navigation bar.
- Dedicated trip-planning interface.
- Destination and departure city inputs.
- Departure and return date selection.
- Traveller count and budget inputs.
- Travel-style and preference selection.
- Client-side form validation.
- Planner-to-results page integration.
- Session-based storage of trip details and itinerary metadata.
- Trip overview and illustrative budget breakdown.

### Backend and API
- Backend request validation using Next.js API routes.
- Required-field validation.
- Date-format and calendar-date validation.
- Return-date and trip-duration validation.
- Traveller-count validation.
- Optional budget validation.
- Structured itinerary response schema.
- Validation-only development mode.

### Itinerary Engine (Standalone Module)
The itinerary engine is implemented in `src/app/lib/itinerary-engine.ts`.

**1. Group activity cost calculation**
- Calculates known activity costs for multiple travellers.
- Tracks places with unknown cost information.
- Indicates whether the overall cost estimate is complete.

**2. Place-candidate validation**
- Checks required place information.
- Validates place categories.
- Validates latitude and longitude.
- Rejects invalid visit durations and negative costs.
- Detects duplicate place IDs.
- Allows unknown costs without treating them as invalid places.

**3. Daily activity scheduling**
- Supports relaxed, balanced and packed scheduling presets.
- Uses different sightseeing capacities for arrival, middle and departure days.
- Supports custom daily capacity overrides.
- Assigns activities according to estimated visit duration.
- Prevents duplicate place IDs from being scheduled twice.
- Reports activities that cannot fit into the available schedule.

The current scheduler uses a deterministic first-fit approach. It does not yet optimise geographical routes or account for verified opening hours and travel times.

### Current AI Generation Status

The itinerary API currently supports a **validation-only development mode**. In this mode, trip details are validated without making a paid OpenAI API request.

The OpenAI integration foundation and structured output schema have been added, but real AI generation is not currently enabled.

The standalone itinerary engine has been implemented and tested, but it has not yet been integrated into the live itinerary API.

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
| tsx | Running TypeScript test scripts |
| Node.js | JavaScript runtime |
| Git & GitHub | Version control |

---

## 🏗️ Application Architecture

TripMind AI follows a modular Next.js full-stack architecture.

1. **Frontend:** Users enter their trip details through the planner.
2. **Client-side validation:** Required fields, dates and budget are checked.
3. **Backend API:** The itinerary endpoint validates incoming requests.
4. **Itinerary schema:** Defines the expected structure of a generated travel plan.
5. **Itinerary engine:** Provides standalone cost calculation, place validation and daily scheduling functionality.
6. **Results page:** Displays trip details, budget information and itinerary-generation status.

The long-term architecture aims to combine AI-generated suggestions, verified real-world place information and deterministic algorithms for better itinerary planning.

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

### Itinerary Engine Module

The standalone engine currently exposes:

- `generateTripDays()`
- `calculateGroupActivityCost()`
- `validatePlaceCandidates()`
- `schedulePlacesAcrossDays()`

These functions are independently testable and are not yet connected to the live itinerary API.

---

## 🧪 Testing

The itinerary engine currently has a TypeScript test script:

`test-itinerary-engine.ts`

The tests cover:

- Group activity cost calculation.
- Unknown activity costs.
- Valid and invalid place candidates.
- Duplicate place IDs.
- Daily sightseeing capacities.
- Activity assignment across trip days.
- Unscheduled activities.
- Custom daily capacity overrides.

### Run the tests

```bash
npx tsx test-itinerary-engine.ts
```

### Run TypeScript verification

```bash
npx tsc --noEmit
```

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
│       │   ├── itinerary-schema.ts
│       │   └── itinerary-engine.ts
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
├── test-itinerary-engine.ts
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
- [x] Standalone itinerary-engine foundation.
- [x] Group activity cost calculation.
- [x] Place-candidate validation.
- [x] Daily activity scheduling.
- [x] Initial itinerary-engine test coverage.
- [ ] Integrate itinerary engine with the itinerary API.
- [ ] Implement free rule-based itinerary generation.
- [ ] Destination and real-world place information integration.
- [ ] Geographical clustering and route optimisation.
- [ ] Opening-hours and travel-time handling.
- [ ] Improved budget estimation.
- [ ] Interactive map and route planning.
- [ ] Database integration for saving trips.
- [ ] My Trips dashboard.
- [ ] Further automated testing and error handling.
- [ ] Deployment and performance optimisation.

---

## 🎯 Project Goal

The goal of TripMind AI is to build a practical and intelligent travel-planning platform that reduces the effort involved in organising trips.

The project focuses on combining full-stack web development, structured data handling, validation, algorithms and travel-related information into one application.

Its core design principle is:

**AI can suggest. Real-world data can verify. Algorithms can optimise.**

---

### 💡 Built with curiosity, creativity and a passion for technology.
