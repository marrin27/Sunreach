# Plan: Integrated Architecture Diagram

## Goal
Create a single cohesive master diagram (`docs/integrated-architecture.drawio`) that merges the frontend and backend architectures, clearly showing interactions between both systems.

## Current State
- `docs/frontend-architecture.drawio` - Frontend only, ~40 boxes, 5 arrows
- `docs/sunreach-architecture.drawio` - Backend only, ~50 boxes, 6 arrows
- No connection between the two diagrams

## Architecture Decisions

### 1. Layout Structure
```
+-------------------------------------------------------------------+
|                         FRONTEND (React)                          |
|  [App Providers] → [Routing] → [State/Auth] → [Features] → [API] |
+-------------------------------------------------------------------+
                              |
                              | HTTP/REST + JWT
                              v
+-------------------------------------------------------------------+
|                         BACKEND (FastAPI)                         |
|  [Middleware] → [Routers] → [Services] → [Repositories] → [DB]   |
+-------------------------------------------------------------------+
```

### 2. Simplification Strategy

**Frontend groups (15 boxes):**
- App Providers (7 providers → 1 box)
- Routing Core (paths, viewPaths, clientNavigation, tabs → 1 box)
- State & Auth (uiStore, pageMemoryStore, ViewStateScope, authSession, authApi → 1 box)
- Domain Features (10 features → 4 groups: Content, Social, User, Media)
- Shared Components (feeds, modals, uiUtils, feedback → 1 box)
- API Client (httpClient, apiRepository → 1 box)
- App Shell (AppShellContext, BrowserRouteHost → 1 box)
- Pages (12 pages → 4 groups: Auth, Main, Content, User)
- Navigation Bridges (feed, profile, scope → 1 box)

**Backend groups (18 boxes):**
- Middleware Stack (CORS, AbuseGuard, Logging → 1 box)
- Error Handlers (HTTP, Validation, SlowAPI → 1 box)
- API Routers (7 routers → 1 box)
- DI Container (mongodb, services, auth → 1 box)
- Domain Services (8 services → 4 groups: Auth, Content, Media, Social)
- Infrastructure Services (MediaStorage, rate_limit, firebase → 1 box)
- Data Repositories (8 repos → 1 box)
- Infrastructure (JWT, slowapi, structlog, Uvicorn/Gunicorn → 1 box)
- Error Handlers (HTTP, Validation, 429 → 1 box)

### 3. Connection Types

| Connection Type | Style | Meaning |
|----------------|-------|---------|
| Solid arrow | → | Direct call/data flow |
| Dashed arrow | → | Optional/mock mode |
| Dotted arrow | → | Authentication flow |
| Bidirectional | ↔ | Request/response pattern |

### 4. Cross-Boundary Connections

**Primary:** Frontend API Client ↔ Backend Presentation (HTTP/REST)
**Auth:** Frontend Auth Module ↔ Backend Auth Components (JWT flow)
**Data:** Frontend Features ↔ Backend Domain Services (via API)

## Implementation Steps

### Step 1: Create Base Structure
1. Open draw.io
2. Create two large containers: "Frontend" and "Backend"
3. Add central "API Contract Bridge" zone

### Step 2: Build Frontend Layer
1. Add 5 horizontal layers (Providers → Routing → State → Features → API)
2. Add App Shell container wrapping all layers
3. Add Layout component connected to Pages
4. Add Utils component connected to Components

### Step 3: Build Backend Layer
1. Add 5 horizontal layers (Middleware → Routers → DI → Services → Repositories)
2. Add Infrastructure components (JWT, Rate Limiting, Logging)
3. Add Error Handlers connected to Services
4. Add External Services (MinIO, Firebase) connected to MediaService

### Step 4: Add Internal Connections
**Frontend:**
- AppProviders ↔ AppRouter (bidirectional)
- AppRouter → Pages
- Pages → Domain Features
- Domain Features → Shared Components
- Domain Features ↔ State Management
- Shared Components → API Client
- Layout → Pages
- Utils → Shared Components

**Backend:**
- Middleware → JWT Validation
- Routers → DI Container
- DI Container → Repositories
- Domain Services → Repositories
- Domain Services → External Services
- Error Handlers ← Domain Services
- Rate Limiting → Routers

### Step 5: Add Cross-Boundary Connections
1. Frontend API Client → Backend Presentation (HTTP/REST, solid)
2. Frontend Auth → Backend Auth (JWT, dotted)
3. Backend Domain Services → Frontend Features (via API, dashed for mock)

### Step 6: Add Legend and Annotations
1. Color legend for each layer
2. Arrow style legend
3. Technology stack notes
4. Mock mode indication

## Validation Checklist
- [ ] All frontend layers connected
- [ ] All backend layers connected
- [ ] Cross-boundary connections clear
- [ ] Authentication flow visible
- [ ] Mock mode path indicated
- [ ] Legend complete
- [ ] No orphaned components

## Output
- File: `docs/integrated-architecture.drawio`
- Format: draw.io XML
- Dimensions: ~1600x1200px
