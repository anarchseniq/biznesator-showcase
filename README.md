<div align="center">

<img src="assets/app-icon.png" alt="Biznesator" width="120" />

# Biznesator

### AI platform for strategizing & investment engineering

**English** · [Русский](README.ru.md)

<br/>

[![Live](https://img.shields.io/badge/Live-biznesator.io-0A66FF?style=for-the-badge&logo=safari&logoColor=white)](https://biznesator.io)
&nbsp;
![Status](https://img.shields.io/badge/Status-Production-16A34A?style=for-the-badge)

<br/>

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node_20-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_15-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Yjs](https://img.shields.io/badge/Yjs_CRDT-8B5CF6?style=flat-square)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

</div>

---

> **This repository is a case study.**
> It presents the architecture, feature set and selected engineering highlights of a
> production SaaS platform. The full source code is kept private to protect the product.
> A live environment is available at **[biznesator.io](https://biznesator.io)**.

---

## Overview

**Biznesator** is an invite-only SaaS platform that gives founders and investors a
set of AI-native tools to turn a raw idea into a structured strategy. At its center is
**Samantha**, an AI assistant that helps collect context, generate documents, and refine
plans across the whole workspace.

The platform bundles five tools into a single "Strategy OS":

| Tool | What it does |
|------|--------------|
| **Onepage Studio** | Generates a structured one-page business plan from a short prompt, then lets you edit and export it (PNG / PDF / DOCX). |
| **Strategy Spaces** | Guided workspaces where Samantha runs an onboarding interview, then generates a folder tree of strategy documents. |
| **Documents** | A full rich-text editor with **real-time collaborative editing** and an inline AI assistant. |
| **AI Chats** | Conversational assistant that can use your own documents as context. |
| **Sharing** | Granular access control with email invites and shareable links, across every resource type. |

---

## Screenshots

<div align="center">

<img src="assets/screenshot-landing.png" width="840" alt="Biznesator — landing" />

<br/><br/>

|  |  |
|:---:|:---:|
| **Launchpad — the "Strategy OS"** | **AI Chat (Gemini / GigaChat)** |
| <img src="assets/screenshot-launchpad.png" width="420" /> | <img src="assets/screenshot-chat.png" width="420" /> |
| **Onepage Studio — AI-generated plan** | **Strategy Space — nested workspace** |
| <img src="assets/screenshot-onepage.png" width="420" /> | <img src="assets/screenshot-strategy-space.png" width="420" /> |
| **Collaborative document editor** | **Sharing & access control** |
| <img src="assets/screenshot-document-editor.png" width="420" /> | <img src="assets/screenshot-sharing.png" width="420" /> |

</div>

---

## Tech Stack

**Frontend**
- React 18 · TypeScript · Vite · React Router 6 (SPA)
- TailwindCSS 3 · Radix UI · Framer Motion · Lucide icons
- Zustand (client state) · TanStack Query (server state)
- TipTap 3 rich-text editor · PWA (installable, iOS splash screens)

**Backend**
- Node.js 20 · Express 5 · TypeScript
- Prisma ORM · PostgreSQL 15
- JWT auth (access + refresh) · Helmet · rate limiting · Zod validation

**Real-time & AI**
- Hocuspocus + Yjs (CRDT) for collaborative editing over WebSocket
- Pluggable LLM layer: Google **Gemini** and Sber **GigaChat** behind one interface
- Outbound proxy support (SOCKS5 / HTTPS) for region-restricted model access

**Infrastructure**
- Docker + Docker Compose (app + PostgreSQL)
- Nginx (HTTP/2, WebSocket proxying) · Let's Encrypt TLS
- SMTP transactional email · Swagger/OpenAPI docs

---

## Architecture

A conceptual view of the two halves of the product — the **App** (what the user works
in) and the **AI engine** (how raw context becomes a validated strategy).

```mermaid
flowchart TB
    User([User]) --> UI["Unified interface"]

    subgraph APP["Biznesator App"]
        UI --> Space["Strategizing space"]
        Space <--> Knowledge["Knowledge & data"]
        Space --> Orchestrator["AI orchestrator"]
        Orchestrator --> Integrations["Integrations"]
    end

    Orchestrator ==> Context

    subgraph ENGINE["Biznesator AI"]
        Context["Input context"] --> Extract["Extraction"]
        Extract --> Plan["Planning"]
        Plan --> Generate["Generation"]
        Generate --> Validate["Validation"]
        Validate --> Result([Results])
        Frame["Project frame:<br/>memory + strategy graph"] -.-> Extract
        Evidence["Evidence sources"] -.-> Validate
    end

    Result ==> Space
```

> **Validation quality** (internal testing of the generation pipeline):
> Precision **0.81** · Recall **0.75** · F1 **0.78**

### Under the hood

- **One authorization layer, many entry points.** REST handlers *and* the WebSocket
  collaboration server share a single `checkResourceAccess` function that resolves
  *owner → direct share → inherited share* for every resource type.
- **Conflict-free collaboration.** Documents are Yjs CRDTs persisted as binary state;
  legacy rich-text JSON is migrated to CRDT transparently on first collaborative open.
- **Vendor-agnostic AI.** Feature code depends on a `ModelProvider` interface, so
  switching between Gemini and GigaChat (or adding a new vendor) requires no changes
  to feature logic.
- **Runtime.** React SPA served behind Nginx (HTTP/2, TLS); Node.js + Express API,
  PostgreSQL via Prisma, Dockerized deployment.

---

## Engineering Highlights

Three self-contained excerpts illustrate the patterns above (implementations of
storage helpers are intentionally omitted):

| Excerpt | Pattern |
|---------|---------|
| [`access-control.ts`](code-highlights/access-control.ts) | Hierarchical, inheritance-aware permission resolution reused across REST + WebSocket. |
| [`model-provider.ts`](code-highlights/model-provider.ts) | Multi-vendor LLM abstraction behind a single interface + factory. |
| [`realtime-collaboration.ts`](code-highlights/realtime-collaboration.ts) | JWT-authenticated Hocuspocus/Yjs server with zero-migration onboarding. |

---

## Data Model (high level)

The schema models a multi-tenant, shareable workspace with ~20 related entities.
Selected core models:

- **User / Session** — auth, roles (`ADMIN` / `USER` / `GUEST`), invite-based sign-up.
- **StrategySpace** → sections → folders → documents (nested hierarchy).
- **Document** — rich-text `blocks`, folders, AI assistant messages.
- **Chat** ↔ **Document** — many-to-many; documents attach to chats as context.
- **SharedResource** — polymorphic sharing (by email or by public token) for any resource type.
- **CollaborationState** — binary Yjs CRDT state, one row per collaborative resource.

---

## About

Designed, built and deployed end-to-end: product architecture, full-stack
implementation, real-time collaboration engine, multi-vendor AI integration, and
production infrastructure (Docker, Nginx, TLS, CI-less zero-downtime deploys).

For a deeper walkthrough or access to the private repository, please get in touch.

<div align="center">

**[🌐 biznesator.io](https://biznesator.io)**

</div>
