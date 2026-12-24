# ✈️ TripMind AI

### Your Personal AI-Powered Travel Planner

TripMind AI is a travel-planning web application designed to simplify the process of organising personalised trips. Users can enter their destination, departure city, travel dates, number of travellers, budget, travel style and preferences to prepare a structured travel plan.

The project is being developed with Next.js, TypeScript and a modular architecture, with a focus on intelligent itinerary generation, real-world place discovery, budget awareness and geographical planning.

**Project Status:** Active development — frontend, trip validation API, structured itinerary schema, standalone itinerary engine, destination geocoding, OpenStreetMap place normalization and Overpass provider foundation implemented and tested independently.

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

### Destination Geocoding

Implemented in `src/app/lib/geocoding-provider.ts`.

- Uses the Photon geocoding service.
- Resolves destination names into geographic candidates.
- Extracts geographic context such as city, district, state and country.
- Preserves OpenStreetMap object type and ID.
- Validates supported settlement types and geographic coordinates.
- Detects ambiguous destination names instead of automatically selecting an arbitrary result.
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
- Leaves unknown activity costs as `null`.

**Overpass provider**
- Builds Overpass QL queries using supported OpenStreetMap relation IDs.
- Uses `map_to_area` to retrieve places within the destination area.
- Retrieves named museums, attractions, viewpoints, beaches, parks and historic features.
- Parses and validates API response structures.
- Handles HTTP errors, malformed responses and request timeouts.
- Supports mocked fetch implementations for independent testing.

The current Overpass provider supports relations only. Live Overpass integration has not yet been verified.

**Data limitations:** OpenStreetMap records do not guarantee that a place is currently open, accessible, operational or suitable for visiting. Estimated visit durations are defaults, not verified visit times. Unknown costs remain unknown rather than being invented.

OpenStreetMap data attribution: © OpenStreetMap contributors.

### Current AI Generation Status

The itinerary API currently supports a **validation-only development mode**. In this mode, trip details are validated without making a paid OpenAI API request.

The OpenAI integration foundation and structured output schema have been added, but real AI generation is not currently enabled.

The standalone itinerary engine and destination/place providers have been implemented and tested independently, but they have not yet been integrated into the live itinerary API.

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
4. **Geocoding provider:** Resolves destination names and identifies ambiguous matches.
5. **Place discovery provider:** Retrieves geographic place information through OpenStreetMap and Overpass.
6. **Place normalization:** Converts geographic records into validated itinerary-engine candidates.
7. **Itinerary engine:** Provides cost calculation, place validation and daily scheduling functionality.
8. **Results page:** Displays trip details, budget information and itinerary-generation status.

The long-term architecture aims to combine AI-generated suggestions, real-world geographic data and deterministic algorithms for better itinerary planning.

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

### Geocoding and Place Provider Modules

The standalone provider modules currently expose:

- `geocodeDestination()`
- `normalizeOverpassPlaces()`
- `buildOverpassQuery()`
- `fetchOverpassElements()`
- `fetchDestinationPlaces()`

These modules are independently testable and are not yet connected to the live itinerary API.

---

## 🧪 Testing

The project uses independent TypeScript test scripts executed with `tsx`.

### Itinerary engine tests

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

### Geocoding provider tests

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

### Place provider tests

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

### Overpass provider tests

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

These tests use mocked fetch responses and do not verify live Overpass availability.

### TypeScript verification

Run:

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
│       │   ├── geocoding-provider.ts
│       │   ├── itinerary-schema.ts
│       │   ├── itinerary-engine.ts
│       │   ├── overpass-provider.ts
│       │   └── place-provider.ts
│       │
│