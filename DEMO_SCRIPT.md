# InstaBuild — 10-Minute Demo Video Script

## INTRO (0:00 – 1:00)

> "Hey everyone, I'm Aditya, and today I'm going to walk you through InstaBuild — a local-first CI/CD platform that I built, which uses AI to automatically diagnose build failures."
>
> "So here's the problem. As developers, every time we push code, we need to build it, test it, and deploy it. And when something breaks — which happens all the time — we're stuck reading through hundreds of lines of confusing error logs trying to figure out what went wrong."
>
> "InstaBuild solves this. You give it a Git repository, it clones your code, runs your build pipeline inside Docker containers, deploys it to platforms like Vercel and Render, and here's the key part — if anything fails, AI reads the logs and tells you exactly what broke and how to fix it. In plain English."
>
> "Let me show you how it works."

---



## ARCHITECTURE OVERVIEW (1:00 – 2:30)

> "Before jumping into the demo, let me quickly explain how the system is designed."
>
> "InstaBuild has three main layers:"
>
> "First, there's the **frontend** — a React dashboard built with Vite, TypeScript, and Tailwind. This is where you trigger builds, watch logs stream in real-time, and see AI analysis results."
>
> "Second, the **backend** — a Node.js Express API that handles authentication, manages builds, and serves real-time log streams using Server-Sent Events."
>
> "Third, the **CI engine** — written in Python. This is the brain that actually clones repositories, parses YAML pipeline configs, and executes build steps inside isolated Docker containers."
>
> "And then there's the **AI engine** — also Python — which preprocesses build logs, strips out noise, extracts error signals, and sends them to an LLM — in our case, Google's Gemini — to get a structured diagnosis."
>
> "The database is MongoDB, storing users, builds, and AI analysis results."
>
> "Everything runs locally. No cloud dependency required."

---



## DEMO: SIGN UP & DASHBOARD (2:30 – 3:30)

> "Alright, let me show you the app. I'll open the browser — here's the landing page."
>
> "Let me sign up. I'll enter my name, email, and password. And I'm in."
>
> "This is the dashboard. Right now it shows zero builds because I just created this account. You can see the stats up top — total builds, successful, failed, and average duration. These are calculated from real data, not mock numbers."
>
> "On the right, you'll see a card explaining the AI-powered analysis feature."
>
> "Let's trigger our first build."

---



## DEMO: TRIGGER A BUILD (3:30 – 5:00)

> "I'll click 'Trigger New Build'. Here's the form."
>
> "The only required field is the repository URL. I have a test repository on GitHub that I created specifically for this — it has a simple Express backend, a static frontend, and a `.mini-ci.yml` file that defines the pipeline."
>
> "Let me paste the URL. The Vercel token and Render webhook are optional — without them, it'll just run the CI steps without deploying."
>
> "On the right, you can see an example of what the YAML config looks like. It specifies the Docker image, the build steps — install dependencies, run tests, validate frontend — and optionally, deployment targets."
>
> "Let me hit 'Trigger Build'."
>
> "It says 'Build triggered' and redirected me to the build detail page."

---



## DEMO: REAL-TIME LOG STREAMING (5:00 – 6:00)

> "Now look at this — the logs are streaming in real-time. This is using Server-Sent Events from the backend."
>
> "You can see each step executing: it's installing backend dependencies inside a Docker container, running the tests... and the tests passed — two out of two."
>
> "Now it's validating the frontend... and done. Build succeeded."
>
> "On the right panel, you can see the build info — status is 'Success', the duration, when it started and completed."
>
> "The AI analysis panel says 'Build succeeded. No analysis needed.' — because AI analysis only triggers when something fails."
>
> "Let me now show you what happens when a build FAILS."

---



## DEMO: INTENTIONAL FAILURE + AI ANALYSIS (6:00 – 8:30)

> "I'm going to go to my test repository and uncomment a step that intentionally throws an error. This simulates a database connection timeout — a realistic failure that developers encounter all the time."
>
> "Let me push this change... done."
>
> "Now back in InstaBuild, I'll trigger another build with the same URL."
>
> "Watch the logs stream in... install dependencies — that passes. Now it's running the test step... and there it is — the build failed."
>
> "You can see the error in the logs: 'Intentional InstaBuild test failure — simulated database connection timeout.' In real life, this would be buried inside 200 lines of other output."
>
> "Now here's the magic. I'll click 'Analyze with AI'."
>
> "It's sending the logs to Gemini... processing... and here's the result:"
>
> "**Severity: High**"
> "**Category: Runtime Error**"
> "**Root Cause:** 'The build failed due to a simulated database connection timeout to mongodb://prod-db:27017/app. The application threw an unhandled error during initialization.'"
> "**Suggested Fix:** 'Verify the database connection string is correct and the database server is reachable. Consider adding connection retry logic with exponential backoff.'"
>
> "That's it. In seconds, the AI read through the logs, identified the exact problem, classified it, and gave me an actionable fix. No more manually parsing error messages."

---



## WHAT MAKES IT DIFFERENT (8:30 – 9:15)

> "So why did I build this instead of just using GitHub Actions or Jenkins?"
>
> "Three reasons:"
>
> "One — **it's local-first**. Everything runs on your machine. No cloud accounts, no billing, no vendor lock-in. Great for personal projects and learning."
>
> "Two — **AI-powered debugging**. No other lightweight CI tool does this. GitHub Actions recently added some AI features, but they're cloud-only and limited. InstaBuild gives you full AI analysis with any LLM — Gemini, OpenAI, or even a local model through Ollama."
>
> "Three — **it's genuinely simple**. MongoDB, Docker, and Node.js. That's it. No Java, no plugins, no Kubernetes. You can understand the entire system in an afternoon."
>
> "From a software engineering perspective, this project demonstrates full-stack architecture, LLM integration with real utility, real-time streaming, Docker orchestration, async job processing, and security practices — all working together as one cohesive system."

---



## WRAP UP (9:15 – 10:00)

> "To summarize — InstaBuild is a local-first CI/CD platform with built-in AI failure analysis."
>
> "You give it a repo. It builds in Docker. It streams logs. And when things break, AI tells you why and how to fix it."
>
> "The tech stack is React, Express, Python, MongoDB, and Docker — with Gemini for AI analysis."
>
> "Future plans include GitHub webhook integration, build caching, parallel pipeline execution, and eventually RAG over your build history so the AI gets smarter over time."
>
> "All the code is on GitHub. If you found this interesting, feel free to star the repo or reach out."
>
> "Thanks for watching."

---



## DEMO CHECKLIST (Before Recording)

- [ ] MongoDB running (`docker run -d -p 27017:27017 mongo:7`)
- [ ] Backend running (`cd backend/server && npm run dev`)
- [ ] Frontend running (`cd frontend && npm run dev`)
- [ ] Docker running (for builds)
- [ ] Gemini API key configured in `.env`
- [ ] Test repo pushed to GitHub with `.mini-ci.yml`
- [ ] Test repo has the intentional failure step COMMENTED OUT initially
- [ ] Clear browser localStorage (fresh signup for demo)
- [ ] Terminal visible for showing backend logs (optional)



## RECORDING FLOW

1. Show landing page briefly
2. Sign up
3. Show empty dashboard
4. Trigger build with test repo → watch it succeed
5. Show build detail page + logs
6. Go to GitHub → uncomment failure step → push
7. Trigger build again → watch it fail
8. Click "Analyze with AI" → show the result
9. Explain architecture (can use slides or the Mermaid diagrams)
10. Wrap up with differentiator + future scope

