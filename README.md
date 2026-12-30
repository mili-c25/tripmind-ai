# ✈️ TripMind AI

### Your Personal AI-Powered Travel Planner

TripMind AI is a travel-planning web application designed to simplify the process of organising personalised trips.

Users can enter their destination, departure city, travel dates, number of travellers, budget, travel style and preferences to generate a structured travel plan.

The project is built using Next.js, TypeScript and a modular architecture, combining real-world geographic data, deterministic scheduling algorithms and an activity cost estimation system.

**Project Status:** Active development — frontend, itinerary API, destination geocoding, OpenStreetMap place discovery, itinerary scheduling, activity cost estimation and provider error handling implemented.

---

## 📸 Project Preview

### Homepage

![TripMind AI Homepage](screenshots/homepage.png)

### Trip Planner

![TripMind AI Planner](screenshots/planner.png)

### Generated Trip Results

![TripMind AI Results](screenshots/results.png)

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
- Session-based storage of trip details and itinerary.
- Trip overview and itinerary presentation.
- Activity cost ranges and planning estimates.
- Budget overview.

### Backend and API

- Backend request validation using Next.js API routes.
- Required-field validation.
- Date-format and calendar-date validation.
- Return-date and trip-duration validation.
- Traveller-count validation.
- Optional budget validation.
- Structured itinerary response schema.
- Validation-only development mode.
- Integration of destination geocoding and place discovery.
- Provider-specific error handling for external API requests.

### Itinerary Engine

Implemented in `src/app/lib/itinerary-engine.ts`.

**1. Group activity cost calculation**

- Calculates known activity costs for multiple travellers.
- Tracks places with unknown cost information.
- Indicates whether the overall cost information is complete.

**2. Place-candidate validation**

- Checks required place information.
- Validates place categories.
- Validates latitude and longitude.
- Validates visit durations and activity costs.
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

### Activity Cost Estimation

Implemented in `src/app/lib/activity-cost-estimator.ts`.

- Estimates activity costs using activity categories.
- Supports multiple destination currencies.
- Applies budget-level adjustments for budget, standard and premium trips.
- Provides estimated minimum and maximum activity costs.
- Uses available provider-supplied prices when present.
- Distinguishes provider-supplied prices from category-based estimates.
- Calculates estimated group activity costs using the number of travellers.

**Important:** These are indicative planning estimates, not verified live ticket prices. Actual prices may vary by destination, attraction, season and provider.

The complete accommodation, food and local transportation cost estimator is still under development.

### Destination Currency Resolution

Implemented across:

- `src/app/lib/currency-utils.ts`
- `src/app/lib/destination-currency.ts`

- Maps supported destination countries to their currencies.
- Uses geographic information obtained through destination geocoding.
- Resolves destination currency for activity cost estimation.
- Handles ambiguous and unresolved destination information.

### Destination Geocoding

Implemented in `src/app/lib/geocoding-provider.ts`.

- Uses the Photon geocoding service.
- Resolves destination names into geographic candidates.
- Extracts geographic context such as city, district, state and country.
- Preserves OpenStreetMap object type and ID.
- Validates supported settlement types and geographic coordinates.
- Detects ambiguous destination names instead of automatically selecting arbitrary results.
- Supports geographic qualifiers such as country and state.
- Removes duplicate OpenStreetMap candidates.

### OpenStreetMap Place Discovery

Implemented across:

- `src/app/lib/place-provider.ts`
- `src/app/lib/overpass-provider.ts`

**Place normalization**

- Converts OpenStreetMap elements into the itinerary engine's `PlaceCandidate` format.
- Supports node coordinates and way/relation centre coordinates.
- Maps supported tourism, natural, leisure and historic tags into itinerary categories.
- Assigns default estimated visit durations.
- Preserves OpenStreetMap IDs.
- Excludes unsupported or invalid records.
- Preserves unknown activity costs as `null`.

**Overpass provider**

- Builds Overpass QL queries using supported OpenStreetMap relation IDs.
- Uses `map_to_area` to retrieve places within destination areas.
- Retrieves named museums, attractions, viewpoints, beaches, parks and historic features.
- Parses and validates API response structures.
- Handles HTTP errors, malformed responses and request timeouts.
- Supports mocked fetch implementations for independent testing.

**Data limitations:** OpenStreetMap records do not guarantee that a place is currently open, accessible, operational or suitable for visiting. Estimated visit durations are defaults, not verified visit times.

OpenStreetMap data attribution: © OpenStreetMap contributors.

### Provider Error Handling

Implemented in `src/app/lib/provider-http.ts`.

- Provides a shared provider error structure.
- Handles provider timeouts and unavailable services.
- Detects invalid provider responses.
- Supports elapsed-time and provider-host information.
- Provides sanitized error responses and logging utilities.

### AI Generation Status

The itinerary API includes an OpenAI integration foundation and structured itinerary schema.

It supports development and generation modes, allowing itinerary generation to be developed and tested without requiring a paid AI request in validation-only mode.

Real AI generation depends on the configured environment and API credentials. Rule-based itinerary functionality and deterministic scheduling provide an alternative to AI-generated output.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React | User interface development |
| TypeScript | Type-safe application development |
| Tailwind CSS | Styling and responsive UI |
| Next.js API Routes | Backend API and request handling |
| Photon | Destination geocoding |
| OpenStreetMap | Geographic and place data |
| Overpass API | OpenStreetMap place retrieval |
| OpenAI SDK | AI integration |
| JSON Schema | Structured itinerary response format |
| tsx | Running TypeScript test scripts |
| Node.js | JavaScript runtime |
| Git & GitHub | Version control |

---

## 🏗️ Application Architecture

TripMind AI follows a modular Next.js full-stack architecture.

1. **Frontend:** Users enter trip details through the planner.
2. **Client-side validation:** Required fields, dates and budget are checked.
3. **Backend API:** The itinerary endpoint validates incoming trip requests.
4. **Destination geocoding:** Resolves destination names and identifies ambiguous matches.
5. **Currency resolution:** Determines the supported destination currency.
6. **Place discovery:** Retrieves geographic place information through OpenStreetMap and Overpass.
7. **Place normalization:** Converts geographic records into itinerary-engine candidates.
8. **Activity cost estimation:** Estimates activity costs using category, currency and budget level.
9. **Itinerary engine:** Validates places and schedules activities across available trip days.
10. **Itinerary adapter:** Converts scheduled results into the application's itinerary response format.
11. **Results page:** Displays trip information, itinerary details and activity cost estimates.

The long-term architecture aims to combine AI-generated suggestions, real-world geographic data and deterministic algorithms for better itinerary planning.

---

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/trips` | Validates submitted trip details |
| POST | `/api/itinerary` | Validates trip details and handles itinerary generation |

### Itinerary API

The `/api/itinerary` endpoint supports:

- Required-field validation.
- Date-format and calendar-date validation.
- Return-date validation.
- Traveller-count validation.
- Optional budget validation.
- Maximum trip-duration validation.
- Validation-only response mode.
- Destination geocoding and currency resolution.
- Place discovery and itinerary processing.
- Activity cost estimation.
- Structured itinerary response handling.
- Provider error handling.

### Itinerary Engine Module

The standalone engine exposes:

- `generateTripDays()`
- `calculateGroupActivityCost()`
- `validatePlaceCandidates()`
- `schedulePlacesAcrossDays()`

### Geocoding and Place Provider Modules

The provider modules expose:

- `geocodeDestination()`
- `normalizeOverpassPlaces()`
- `buildOverpassQuery()`
- `fetchOverpassElements()`
- `fetchDestinationPlaces()`

---

## 🧪 Testing

The project uses independent TypeScript test scripts executed with `tsx`.

### Itinerary Engine Tests

File: `test-itinerary-engine.ts`

Tests cover:

- Group activity cost calculation.
- Unknown activity costs.
- Valid and invalid place candidates.
- Duplicate place IDs.
- Daily sightseeing capacities.
- Activity assignment across trip days.
- Unscheduled activities.
- Custom daily capacity overrides.

Run:

```bash
npx tsx test-itinerary-engine.ts
```

### Geocoding Provider Tests

File: `test-geocoding-provider-mock.ts`

Tests cover:

- Unique destination resolution.
- Ambiguous destination handling.
- Settlement-type ranking.
- Geographic qualifiers.
- Unsupported feature exclusion.
- Nonexistent destinations.
- Duplicate OSM object removal.
- Invalid coordinates.

Run:

```bash
npx tsx test-geocoding-provider-mock.ts
```

A separate `test-geocoding-provider.ts` script is available for live Photon geocoding checks.

### Place Provider Tests

File: `test-place-provider.ts`

Tests cover:

- Invalid record exclusion.
- Node and way coordinate mapping.
- OpenStreetMap ID preservation.
- Category mapping.
- Default visit durations.
- Destination labels.
- Itinerary engine validation.
- Day generation and scheduling.

Run:

```bash
npx tsx test-place-provider.ts
```

### Overpass Provider Tests

File: `test-overpass-provider.ts`

Tests cover:

- Query generation.
- Unsupported OSM object types.
- Invalid relation IDs.
- Successful mocked API responses.
- Invalid JSON and malformed responses.
- HTTP errors.
- Place normalization.
- Timeout handling.

Run:

```bash
npx tsx test-overpass-provider.ts
```

These tests use mocked fetch responses and do not independently guarantee live Overpass service availability.

### TypeScript Verification

Run:

```bash
npx tsc --noEmit
```

---

## 📂 Project Structure

```text
tripmind-ai/
│
├── screenshots/
│   ├── homepage.png
│   ├── planner.png
│   └── results.png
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
│       │   ├── activity-cost-estimator.ts
│       │   ├── currency-utils.ts
│       │   ├── destination-currency.ts
│       │   ├── geocoding-provider.ts
│       │   ├── itinerary-adapter.ts
│       │   ├── itinerary-engine.ts
│       │   ├── itinerary-schema.ts
│       │   ├── overpass-provider.ts
│       │   ├── place-provider.ts
│       │   └── provider-http.ts
│       │
│       ├── plan/
│       │   └── page.tsx
│       │
│       ├── results/
│       │   └── page.tsx
│       │
│       ├── globals.css
│       ├── layout.tsx
│       ├── page.tsx
│       └── favicon.ico
│
└── README.md
```

---

## 🚀 Running the Project Locally

### 1. Clone the repository

```bash
git clone https://github.com/mili-c25/tripmind-ai.git
```

### 2. Navigate to the project directory

```bash
cd tripmind-ai
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root and configure the required environment variables.

Never commit API keys or secret credentials to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔮 Future Improvements

- Complete trip cost estimation covering accommodation, food and local transportation.
- More destination-specific activity pricing.
- Improved geographical route optimisation.
- Verified attraction opening hours and travel-time integration.
- More comprehensive AI-powered itinerary generation.
- Improved destination coverage and provider reliability.
- Additional automated tests.
- Better handling of live provider failures and unavailable data.

---

## 👩‍💻 Author

**Soumili Chatterjee**

GitHub: [@mili-c25](https://github.com/mili-c25)

---

*TripMind AI is an ongoing project focused on combining AI, geographic data and algorithmic planning to make personalised travel planning simpler and smarter.*