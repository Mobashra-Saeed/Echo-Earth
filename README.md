# EchoEarth AI

**Explore how decisions could shape the future.** EchoEarth AI turns a decision into several plausible scenarios, then lets you examine them through citizen, government, business, and scientific perspectives.

- **Live app:** [echo-earth.netlify.app](https://echo-earth.netlify.app)
- **Source:** [github.com/Mobashra-Saeed/Echo-Earth](https://github.com/Mobashra-Saeed/Echo-Earth)

## Features

- Generate three distinct future scenarios from a decision.
- Review each scenario's narrative, assumptions, and confidence label.
- Compare scenarios side by side.
- Chat with four AI personas, with responses streamed into the conversation.
- Edit or replace a scenario assumption and regenerate its narrative.
- Export a decision report as formatted PDF or copyable text.
- Switch between dark and light themes.

## User flow

```mermaid
flowchart LR
    A["Describe a decision"] --> B["Generate scenarios"]
    B --> C["Review scenario cards"]
    C --> D["Compare futures"]
    C --> E["Choose a scenario"]
    D --> E
    E --> F["Chat with a persona"]
    F --> G["Edit or replace assumptions"]
    G --> F
    F --> H["Export a decision report"]
```

## Architecture

The client is a React single-page app. Supabase Edge Functions provide the AI backend and call the AI/ML API; provider credentials remain in the function environment rather than the browser.

```mermaid
flowchart TB
    Visitor --> Router["React Router"]
    Router --> Home["Home screen"]
    Router --> Scenarios["Scenario selection"]
    Router --> Compare["Scenario comparison"]
    Router --> Chat["Persona chat"]

    Home --> State["AppProvider and useReducer"]
    Scenarios --> State
    Compare --> State
    Chat --> State

    Home --> Client["src/lib/api.ts"]
    Chat --> Client
    Client --> SDK["Supabase JS client"]

    SDK --> Generate["generate-scenarios"]
    SDK --> Regenerate["regenerate-scenario"]
    SDK --> PersonaChat["chat-persona"]
    SDK --> Models["list-models"]

    Generate --> AI["AI/ML API"]
    Regenerate --> AI
    PersonaChat --> AI
    Models --> AI

    AI --> Generate
    AI --> Regenerate
    AI --> PersonaChat
    AI --> Models
    Generate --> State
    Regenerate --> State
    PersonaChat -->|"Server-sent events"| State
```

### Request flow

```mermaid
sequenceDiagram
    actor User
    participant UI as React screen
    participant API as src/lib/api.ts
    participant SB as Supabase client
    participant EF as Supabase Edge Function
    participant AI as AI/ML API

    User->>UI: Submit decision or chat message
    UI->>API: Call the relevant API helper
    API->>SB: Invoke Edge Function
    SB->>EF: Send request
    EF->>AI: Request model response
    AI-->>EF: Return generated content
    alt Persona chat
        EF-->>SB: Stream response events
        SB-->>API: Read streamed response
        API-->>UI: Append text deltas
    else Scenario generation or regeneration
        EF-->>SB: Return JSON
        SB-->>API: Return scenario data
        API-->>UI: Update application state
    end
```

## Technology

- **Frontend:** React 18, TypeScript, React Router
- **Build tooling:** Vite 7
- **Styling:** Tailwind CSS 4 and project CSS
- **Icons:** Lucide React and React Icons
- **Backend:** Supabase Edge Functions (Deno)
- **AI provider:** AI/ML API, using `openai/gpt-4o-mini`
- **Report export:** jsPDF and html2canvas
- **Hosting:** Netlify

## Routes

| Route | Screen |
| --- | --- |
| `/` | Enter a decision and generate scenarios |
| `/select` | Review and select a generated scenario |
| `/compare` | Compare generated scenarios |
| `/chat` | Explore a scenario with an AI persona |
| `*` | Custom not-found screen |

## Project structure

```text
.
├── public/                    # Static assets and SPA fallback
├── src/
│   ├── components/            # Shared UI and interaction components
│   ├── lib/
│   │   ├── api.ts             # Supabase function calls and chat streaming
│   │   ├── export.ts          # Text and PDF report generation
│   │   └── supabase.ts        # Supabase client initialization
│   ├── screens/               # Route-level screens
│   ├── App.tsx                # Routes and shared application layout
│   ├── main.tsx               # React and router entry point
│   ├── store.tsx              # Application context and reducer
│   └── types.ts               # Shared domain and state types
├── supabase/
│   └── functions/             # Deno Edge Functions
├── netlify.toml               # Netlify build and publish settings
├── package.json
└── vite.config.ts
```

## Local development

### Requirements

- Node.js 20.19+ or 22.12+
- npm
- Access to a Supabase project configured for the app

### Install and run

```bash
npm ci
npm run dev
```

Vite prints the local development URL in the terminal.

### Production build

```bash
npm run build
npm run preview
```

The production bundle is generated in `dist/`.

## Supabase backend

The Supabase Edge Functions are located in `supabase/functions/`:

| Function | Purpose |
| --- | --- |
| `generate-scenarios` | Generates three scenario narratives and their assumptions from a decision. |
| `regenerate-scenario` | Updates a scenario after an assumption is edited or replaced. |
| `chat-persona` | Streams a persona-based response for the selected scenario. |
| `list-models` | Returns the models available through the configured AI provider. |

The frontend Supabase URL and publishable key are configured in `src/lib/supabase.ts`. The functions read `AIMLAPI_API_KEY` from their server-side environment. Keep provider secrets out of frontend code and public repositories.

To deploy the Edge Functions with the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase login
supabase link --project-ref <project-ref>
supabase secrets set AIMLAPI_API_KEY=<your-api-key>
supabase functions deploy generate-scenarios
supabase functions deploy regenerate-scenario
supabase functions deploy chat-persona
supabase functions deploy list-models
```

Set the provider key in the Supabase project that hosts the functions. Do not commit the key or add it to a `VITE_` frontend variable.

## Netlify deployment

The repository is connected to Netlify for continuous deployment from `main`. The build settings in `netlify.toml` are:

- **Build command:** `npm run build`
- **Publish directory:** `dist`

The `public/_redirects` fallback serves the SPA entry point for client-side routes.
