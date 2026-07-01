<div align="center">

<img src="assets/app-icon.png" alt="Biznesator" width="120" />

# Biznesator

### ИИ-платформа для стратегирования и инвестиционного инжиниринга

[English](README.md) · **Русский**

<br/>

[![Live](https://img.shields.io/badge/Сайт-biznesator.io-0A66FF?style=for-the-badge&logo=safari&logoColor=white)](https://biznesator.io)
&nbsp;
![Status](https://img.shields.io/badge/Статус-Production-16A34A?style=for-the-badge)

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

> **Этот репозиторий — витрина (case study).**
> Он показывает архитектуру, набор возможностей и отобранные инженерные решения
> продакшн-платформы. Полный исходный код остаётся приватным, чтобы защитить продукт.
> Живая версия доступна на **[biznesator.io](https://biznesator.io)**.

---

## Обзор

**Biznesator** — SaaS-платформа с доступом по приглашениям, дающая основателям и
инвесторам набор ИИ-инструментов, чтобы превратить сырую идею в структурированную
стратегию. В центре — **Саманта**, ИИ-ассистент, который помогает собирать контекст,
генерировать документы и дорабатывать планы во всём рабочем пространстве.

Платформа объединяет пять инструментов в единую «Strategy OS»:

| Инструмент | Что делает |
|------------|------------|
| **Onepage-студия** | Генерирует структурированный бизнес-план на одну страницу из короткого запроса, позволяет редактировать и экспортировать (PNG / PDF / DOCX). |
| **Стратегические пространства** | Рабочие зоны, где Саманта проводит онбординг-интервью и затем генерирует дерево папок со стратегическими документами. |
| **Документы** | Полноценный текстовый редактор с **совместным редактированием в реальном времени** и встроенным ИИ-ассистентом. |
| **ИИ-чаты** | Диалоговый ассистент, способный использовать ваши документы как контекст. |
| **Шэринг** | Гранулярный контроль доступа: приглашения по email и ссылки, для всех типов ресурсов. |

---

## Скриншоты

<div align="center">

<img src="assets/screenshot-landing.png" width="840" alt="Biznesator — лендинг" />

<br/><br/>

|  |  |
|:---:|:---:|
| **Launchpad — «Strategy OS»** | **ИИ-чат (Gemini / GigaChat)** |
| <img src="assets/screenshot-launchpad.png" width="420" /> | <img src="assets/screenshot-chat.png" width="420" /> |
| **Onepage-студия — план от ИИ** | **Стратегическое пространство** |
| <img src="assets/screenshot-onepage.png" width="420" /> | <img src="assets/screenshot-strategy-space.png" width="420" /> |
| **Совместный редактор документов** | **Шэринг и контроль доступа** |
| <img src="assets/screenshot-document-editor.png" width="420" /> | <img src="assets/screenshot-sharing.png" width="420" /> |

</div>

---

## Технологический стек

**Frontend**
- React 18 · TypeScript · Vite · React Router 6 (SPA)
- TailwindCSS 3 · Radix UI · Framer Motion · Lucide
- Zustand (клиентский стейт) · TanStack Query (серверный стейт)
- Редактор TipTap 3 · PWA (устанавливаемое, iOS splash-экраны)

**Backend**
- Node.js 20 · Express 5 · TypeScript
- Prisma ORM · PostgreSQL 15
- JWT-аутентификация (access + refresh) · Helmet · rate limiting · валидация Zod

**Real-time и ИИ**
- Hocuspocus + Yjs (CRDT) для совместного редактирования по WebSocket
- Подключаемый слой LLM: Google **Gemini** и Sber **GigaChat** за единым интерфейсом
- Поддержка исходящего прокси (SOCKS5 / HTTPS) для регион-ограниченного доступа к моделям

**Инфраструктура**
- Docker + Docker Compose (приложение + PostgreSQL)
- Nginx (HTTP/2, проксирование WebSocket) · TLS Let's Encrypt
- Транзакционная почта по SMTP · документация Swagger/OpenAPI

---

## Архитектура

Концептуальный взгляд на две половины продукта — **App** (в чём работает пользователь)
и **ИИ-движок** (как сырой контекст превращается в проверенную стратегию).

```mermaid
flowchart TB
    User([Пользователь]) --> UI["Единый интерфейс"]

    subgraph APP["Biznesator App"]
        UI --> Space["Пространство стратегирования"]
        Space <--> Knowledge["Знания и данные"]
        Space --> Orchestrator["ИИ-оркестратор"]
        Orchestrator --> Integrations["Интеграции"]
    end

    Orchestrator ==> Context

    subgraph ENGINE["Biznesator AI"]
        Context["Входной контекст"] --> Extract["Извлечение"]
        Extract --> Plan["Планирование"]
        Plan --> Generate["Генерация"]
        Generate --> Validate["Валидация"]
        Validate --> Result([Результаты])
        Frame["Каркас проекта:<br/>память + граф стратегии"] -.-> Extract
        Evidence["Источники доказательств"] -.-> Validate
    end

    Result ==> Space
```

> **Качество валидации** (внутреннее тестирование пайплайна генерации):
> Precision **0.81** · Recall **0.75** · F1 **0.78**

### Под капотом

- **Один слой авторизации — много точек входа.** REST-обработчики *и* сервер
  коллаборации по WebSocket используют одну функцию `checkResourceAccess`, которая
  разрешает *владелец → прямой шэр → наследуемый шэр* для любого типа ресурса.
- **Бесконфликтная коллаборация.** Документы — это CRDT на Yjs, хранимые в бинарном
  виде; старый rich-text JSON прозрачно мигрирует в CRDT при первом совместном открытии.
- **Vendor-agnostic ИИ.** Код фич зависит только от интерфейса `ModelProvider`, поэтому
  переключение между Gemini и GigaChat (или добавление нового провайдера) не требует
  изменений в логике фич.
- **Рантайм.** React SPA за Nginx (HTTP/2, TLS); Node.js + Express API, PostgreSQL
  через Prisma, деплой в Docker.

---

## Инженерные решения (фрагменты)

Три самодостаточных фрагмента иллюстрируют паттерны выше (реализации
storage-хелперов намеренно опущены):

| Фрагмент | Паттерн |
|----------|---------|
| [`access-control.ts`](code-highlights/access-control.ts) | Иерархическое разрешение прав с наследованием, переиспользуемое в REST + WebSocket. |
| [`model-provider.ts`](code-highlights/model-provider.ts) | Мультивендорная абстракция LLM за единым интерфейсом + фабрика. |
| [`realtime-collaboration.ts`](code-highlights/realtime-collaboration.ts) | Hocuspocus/Yjs-сервер с JWT-аутентификацией и миграцией без даунтайма. |

---

## Модель данных (верхнеуровнево)

Схема описывает мультиарендное, расшариваемое рабочее пространство из ~20 связанных
сущностей. Ключевые модели:

- **User / Session** — аутентификация, роли (`ADMIN` / `USER` / `GUEST`), регистрация по инвайтам.
- **StrategySpace** → секции → папки → документы (вложенная иерархия).
- **Document** — rich-text `blocks`, папки, сообщения ИИ-ассистента.
- **Chat** ↔ **Document** — many-to-many; документы прикрепляются к чату как контекст.
- **SharedResource** — полиморфный шэринг (по email или по публичному токену) для любого ресурса.
- **CollaborationState** — бинарное CRDT-состояние Yjs, одна строка на совместный ресурс.

---

## Об авторе

Спроектировано, разработано и развёрнуто end-to-end: продуктовая архитектура,
full-stack реализация, движок совместного редактирования, интеграция нескольких
ИИ-провайдеров и продакшн-инфраструктура (Docker, Nginx, TLS, деплой без даунтайма).

Для детального разбора или доступа к приватному репозиторию — свяжитесь со мной.

<div align="center">

**[🌐 biznesator.io](https://biznesator.io)**

</div>
