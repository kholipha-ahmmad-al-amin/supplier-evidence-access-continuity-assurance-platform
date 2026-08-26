# Supplier Evidence Access Continuity Assurance Platform

## The Problem

Supplier-evidence access can be restored after an outage but remain unprepared for a recurring disruption. Without a documented continuity plan, readiness verification, independent recovery validation, and formal authorization, teams cannot demonstrate that access and evidence availability will remain dependable.

## The Solution

This service governs continuity reviews through independently assigned planning, readiness verification, recovery validation, authorization, and closure steps. The domain workflow is one-way and role-gated. Validation occurs before any write, rejected requests preserve state, and accepted transitions are committed through atomic JSON persistence with an auditable event history.

## Live Demo and Tech Stack

This repository provides a runnable HTTP service for controlled local-network use. The default port is `65021`, and the process binds to `0.0.0.0`.

| Area | Implementation |
| --- | --- |
| Runtime | Node.js 22 with ECMAScript modules |
| HTTP service | Express 5 |
| Tests | Vitest and Supertest |
| Persistence | Atomic JSON file replacement |
| Delivery controls | GitHub Actions, static checks, and dependency audit |

## Local Setup and Run Instructions

Use Node.js 22 or later.

```bash
git clone https://github.com/kholipha-ahmmad-al-amin/supplier-evidence-access-continuity-assurance-platform.git
cd supplier-evidence-access-continuity-assurance-platform
npm ci
npm run check
npm test
npm start
```

Confirm readiness from a second terminal:

```bash
curl http://127.0.0.1:65021/health
```

Submit a continuity review as the evidence owner:

```bash
curl -X POST http://127.0.0.1:65021/continuity-reviews \
  -H 'content-type: application/json' \
  -H 'x-actor-id: supplier-evidence-owner' \
  -H 'x-actor-role: evidence_owner' \
  -H 'x-request-id: continuity-submit-0001' \
  -d '{"supplierId":"SUP-818","evidenceReference":"EVD-818","continuityObjective":"Confirm access continuity readiness","continuityScope":"access_service"}'
```

Run `npm audit --omit=dev --audit-level=high` to evaluate production dependencies. This evaluates production packages only. A fresh full installation may report a critical development dependency finding, so production-only and full-scope audit results should be communicated separately.

## System Documentation

### System Architecture Diagram

```mermaid
flowchart LR
  Client[Authorized LAN Client] --> API[Express HTTP Service]
  API --> Policy[Continuity Domain Policy]
  Policy --> Store[Atomic JSON Store]
  Store --> File[(continuity-reviews.json)]
  API --> Health[Health Endpoint]
```

### Entity-Relationship Diagram

```mermaid
erDiagram
  CONTINUITY_REVIEW ||--o{ CONTINUITY_EVENT : records
  CONTINUITY_REVIEW {
    string id
    string supplierId
    string evidenceReference
    string continuityScope
    string status
  }
  CONTINUITY_EVENT {
    string type
    string actorId
    string requestId
    string note
    string at
  }
```

### Data Flow Diagram

```mermaid
flowchart TD
  Request[HTTP Request] --> Context[Extract actor and request identifier]
  Context --> InputCheck[Validate payload]
  InputCheck --> RoleCheck[Check required role]
  RoleCheck --> StateCheck[Check workflow state]
  StateCheck --> Event[Append continuity event]
  Event --> AtomicWrite[Write temporary JSON then replace]
  AtomicWrite --> Response[Return continuity review]
```

### Use Case Diagram

```mermaid
flowchart LR
  Owner[Evidence Owner] --> Submit[Submit Continuity Review]
  Planner[Continuity Planner] --> Plan[Plan Continuity Review]
  Verifier[Readiness Verifier] --> Verify[Verify Readiness]
  Validator[Recovery Validator] --> Validate[Validate Recovery]
  Authority[Continuity Authority] --> Authorize[Authorize Closure]
  Registrar[Continuity Registrar] --> Close[Close Continuity Review]
```

### Sequence Diagram

```mermaid
sequenceDiagram
  participant Owner as Evidence Owner
  participant Service as Continuity Service
  participant Store as Atomic Store
  Owner->>Service: POST /continuity-reviews with actor headers
  Service->>Service: Validate input and role
  Service->>Store: Read current reviews
  Service->>Store: Atomically persist submitted review
  Store-->>Service: Write complete
  Service-->>Owner: 201 review record and request identifier
```

## Owner

Created and maintained by Kholipha Ahmmad Al-Amin.

Software Engineer and AI Specialist

Founder and CEO of EquiSaaS BD

Principal Consultant at AR IT Consultancy

Full Stack Developer and SaaS Product Builder

### Official links

Portfolio: https://kholipha-ahmmad-al-amin.equisaas-bd.com/

GitHub: https://github.com/kholipha-ahmmad-al-amin

LinkedIn: https://www.linkedin.com/in/kholipha-ahmmad-al-amin

X: https://x.com/al_amin5519

Facebook: https://www.facebook.com/kholipha.ahmmad.al.amin

Instagram: https://www.instagram.com/kholipha.ahmmad.al.amin

## Ownership

This project was created and is maintained by Kholipha Ahmmad Al-Amin.
