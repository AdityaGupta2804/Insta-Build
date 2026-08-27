# InstaBuild

## What is InstaBuild?

InstaBuild is a tool that helps software developers deploy their code automatically.

Think of it like this: when a developer writes code, they need to test it, build it, and put it on the internet for users to access. Normally this involves many manual steps — downloading code, running commands, checking for errors, uploading files to servers. It's tedious and error-prone.

InstaBuild does all of this automatically. You give it your code, and it:

1. Downloads your code
2. Runs it inside a safe, isolated environment
3. Tests it to make sure nothing is broken
4. Puts it live on the internet
5. If something goes wrong, **AI reads the error logs and tells you exactly what broke and how to fix it**

That last part is what makes InstaBuild special. Instead of reading hundreds of lines of confusing error messages, developers get a simple explanation like: *"Your build failed because the database connection timed out. Try checking your connection string."*

---



## Technical Architecture

```mermaid
flowchart TB
    subgraph User["👤 Developer"]
        A[Browser]
    end

    subgraph Frontend["Frontend (React + Vite)"]
        B[Landing Page]
        C[Dashboard]
        D[Trigger Build]
        E[Build Detail + Logs]
        F[AI Analysis Panel]
    end

    subgraph Backend["Backend (Node.js + Express)"]
        G[Auth Service]
        H[Build API]
        I[SSE Stream]
        J[AI Analysis Endpoint]
    end

    subgraph Database["Database"]
        K[(MongoDB)]
    end

    subgraph CIEngine["CI Engine (Python)"]
        L[Git Clone]
        M[YAML Parser]
        N[Docker Executor]
        O[Status Tracker]
        P[Log Writer]
    end

    subgraph AIEngine["AI Engine (Python)"]
        Q[Log Preprocessor]
        R[LLM Analyzer]
    end

    subgraph External["External Services"]
        S[Docker Engine]
        T[Gemini / OpenAI / Ollama]
        U[Vercel]
        V[Render]
        W[Discord]
    end

    A --> B & C & D & E & F
    C & D --> H
    E --> I
    F --> J
    A --> G
    G --> K
    H --> K
    H --> L
    L --> M --> N
    N --> S
    N --> O & P
    P --> I
    J --> Q --> R --> T
    J --> K
    H --> U & V
    H --> W
```





## Full Workflow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant UI as React Dashboard
    participant API as Express Backend
    participant DB as MongoDB
    participant CI as Python CI Engine
    participant Docker as Docker Container
    participant AI as AI Analyzer
    participant LLM as Gemini/OpenAI

    Dev->>UI: Enter repo URL + click "Trigger Build"
    UI->>API: POST /api/trigger (with JWT token)
    API->>DB: Save build (status: running)
    API->>CI: Spawn Python process
    API-->>UI: Return buildId
    UI->>API: Connect to SSE stream

    CI->>CI: git clone repository
    CI->>CI: Parse .mini-ci.yml
    CI->>Docker: Run build steps in container
    Docker-->>CI: Step output + logs
    CI->>CI: Write logs to file
    API-->>UI: Stream logs in real-time (SSE)

    alt Build Succeeds
        CI->>DB: Update status → success
        API-->>UI: Stream complete event
    else Build Fails
        CI->>DB: Update status → failed
        API-->>UI: Stream complete event
        Dev->>UI: Click "Analyze with AI"
        UI->>API: POST /api/builds/:id/analyze
        API->>AI: Read logs + preprocess
        AI->>AI: Extract errors, remove noise
        AI->>LLM: Send structured prompt
        LLM-->>AI: Return JSON analysis
        AI-->>API: Root cause + severity + fix
        API->>DB: Store analysis
        API-->>UI: Display AI diagnosis
    end
```



---



## What Makes InstaBuild Different?


| Feature                          | GitHub Actions | Jenkins  | Drone/Crow CI | **InstaBuild**  |
| -------------------------------- | -------------- | -------- | ------------- | --------------- |
| Simple local setup               | No             | Complex  | Moderate      | **One command** |
| AI failure analysis              | Limited        | No       | No            | **Built-in**    |
| Real-time log streaming          | Yes            | Plugin   | Yes           | **Yes (SSE)**   |
| Works without cloud accounts     | No             | Yes      | Yes           | **Yes**         |
| Docker-isolated builds           | Yes            | Plugin   | Yes           | **Yes**         |
| Clean modern dashboard           | No (YAML only) | Outdated | Basic         | **Yes**         |
| Explains errors in plain English | No             | No       | No            | **Yes**         |


**Our core differentiator:** InstaBuild is the only lightweight, self-hosted CI/CD tool that combines Docker-based builds with AI-powered failure diagnosis. When your build breaks, you don't read logs — you read a diagnosis.

### Key Advantages Over Alternatives

1. **No vendor lock-in** — runs entirely on your machine
2. **AI-first debugging** — uses Gemini, OpenAI, or local LLMs to explain failures
3. **Zero-config streaming** — watch builds happen in real-time
4. **Lightweight** — no Java, no plugins, no Kubernetes required
5. **Multi-language** — the right tool for each job (React for UI, Express for API, Python for CI/AI)

---



## Benefits & Use Cases



### Benefits

- **Save hours of debugging** — AI identifies root causes in seconds instead of manually reading through hundreds of log lines
- **Reduce deployment failures** — catch issues in isolated Docker environments before they reach production
- **Learn from failures** — AI categorizes errors and suggests fixes, helping junior developers learn faster
- **Stay in control** — everything runs locally, no data leaves your machine (with Ollama)
- **Deploy anywhere** — built-in support for Vercel and Render with extensible architecture



### Use Cases


| Who                    | Use Case                                                |
| ---------------------- | ------------------------------------------------------- |
| Solo developer         | CI/CD for personal projects without paying for cloud CI |
| Student                | Learning DevOps concepts with a real, working pipeline  |
| Small team             | Shared build dashboard with AI-assisted debugging       |
| Open source maintainer | Verify PRs build successfully before merging            |
| Educator               | Teaching CI/CD, Docker, and AI integration              |


---



## Future Scope

We are actively working on expanding InstaBuild's capabilities:

### Development Roadmap



#### Current (v1.0) - Complete

- Docker builds & YAML pipelines
- AI log analysis & Real-time streaming  
- Vercel + Render deploy & JWT auth



#### Next (v1.5) - In Progress

- GitHub OAuth & Webhook triggers
- Build caching & Parallel steps
- Custom notifications (Slack + Email)



#### Future (v2.0) - Planned

- Multi-project dashboard
- RAG over build history
- Auto-fix suggestions
- Pipeline templates



#### Vision (v3.0) - Long-term

- AI pipeline generation
- Cost optimization
- Plugin marketplace



### Upcoming Features

1. **GitHub Webhook Integration** — Automatically trigger builds on push/PR events
2. **Build Caching** — Cache `node_modules` and other dependencies between builds for faster execution
3. **Parallel Pipeline Steps** — Run independent steps concurrently to reduce build time
4. **RAG over Build History** — AI learns from your past failures to give increasingly accurate diagnostics
5. **Auto-Fix Mode** — AI not only identifies the problem but can open a PR with the fix
6. **Framework Auto-Detection** — Automatically generate `.mini-ci.yml` by analyzing your project structure
7. **Pipeline Templates** — One-click setup for React, Next.js, Express, Python, and more
8. **Multi-Cloud Deployment** — Add support for AWS, Railway, Netlify, and DigitalOcean
9. **Team Collaboration** — Shared dashboards, build notifications, and role-based access
10. **Cost & Performance Analytics** — Track build times, resource usage, and optimization opportunities

---



## Tech Stack


| Layer           | Technology                                   | Why                                              |
| --------------- | -------------------------------------------- | ------------------------------------------------ |
| Frontend        | React, Vite, TypeScript, Tailwind, shadcn/ui | Modern, fast, beautiful UI                       |
| Backend API     | Node.js, Express                             | Lightweight, event-driven, perfect for streaming |
| Database        | MongoDB                                      | Flexible schema for build metadata               |
| CI Engine       | Python                                       | Excellent subprocess/Docker control              |
| AI Engine       | Python + Gemini/OpenAI/Ollama                | Best LLM ecosystem                               |
| Build Isolation | Docker                                       | Industry-standard containerization               |
| Real-time       | Server-Sent Events (SSE)                     | Simple, native browser support                   |
| Auth            | JWT + bcrypt                                 | Secure, stateless authentication                 |


---



## Quick Start

```bash
# 1. Start MongoDB
docker run -d -p 27017:27017 mongo:7

# 2. Backend
cd backend/server
cp .env.example .env  # Add your Gemini API key
npm install && npm run dev

# 3. Frontend
cd frontend
cp .env.example .env
npm install && npm run dev

# 4. Open http://localhost:8080
# 5. Sign up → Trigger a build → Watch it run → See AI analysis
```

---



## License

MIT — Built by Aditya Gupta