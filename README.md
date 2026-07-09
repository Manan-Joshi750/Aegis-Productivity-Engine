# 🛡️ Aegis: Autonomous Remediation & Productivity Engine

> *"Most productivity tools offer passive reminders. Aegis offers active intervention."*

Built for the **Coding Ninjas Vibe2Ship Hackathon**, Aegis is an AI-powered, multi-agent productivity companion engineered specifically to combat executive dysfunction, task paralysis, and missed deadlines. 

Instead of overwhelming users with endless lists, Aegis mathematically calculates urgency, autonomously routes tasks to specialized AI agents, and seamlessly forces focus through dynamic UI interventions. 

The system is elevated to a true production-ready SaaS, introducing enterprise-grade user data isolation, secure session boundaries, and container-optimized deployment.

---

## 📸 System Interface

![Dashboard](image.png)
![Triage Grid](image-1.png)
> **Triage Grid:** The main dashboard featuring De-Clutter toggles, dynamic Urgency Scores, and Agent routing.

![Mail Sniper](image-2.png)
> **The Mail Sniper:** Autonomous extraction of unstructured email data into structured, prioritized tasks.

![Focus View](image-3.png)
![Focus View Further](image-4.png)
![Aegis Coach - Sidebar Functionality](image-5.png)
![Inside The Tunnel](image-6.png)
![Last step of the Tunnel](image-7.png)
![Celebration after the task completion](image-8.png)
> **The Focus Tunnel:** A distraction-free micro-step environment designed to break task paralysis.

---

## 🚀 Core Features

### 1. Enterprise-Grade Authentication & Data Isolation
Aegis supports full user signup, login, and session persistence. Powered by secure JSON Web Tokens (JWT) and robust password hashing (`bcryptjs`), every operational prompt, task card, and streak parameter is strictly isolated. The underlying AI models inject unique user identifiers into the system instructions, ensuring completely private, personalized agent contexts.

### 2. Mathematical Urgency Engine
Tasks are not prioritized by simple "High/Medium/Low" tags. Aegis uses a custom Node.js backend algorithm to calculate a dynamic **U-Score** based on the ratio of *Time Remaining* to *Time Required*. If a 2-hour task is due in 3 hours, the U-Score spikes, triggering automated escalation.

### 3. Multi-Agent AI Routing (Gemini 2.5 Flash)
Tasks are autonomously assigned to specialized AI agents based on their U-Score:
* **Chronos (U < 1.5):** Handles stable scheduling and generates 1-Click Google Calendar syncs.
* **Stratum (Complex/Overwhelming):** Autonomously decomposes massive tasks into 3 highly actionable micro-steps.
* **Aegis (U > 5.0):** Triggers a red-alert UI lockdown for critical emergencies (e.g., imminent financial deadlines).

### 4. The Anti-Paralysis "Focus Tunnel"
When a user is overwhelmed, standard lists fail. Aegis hides the entire application and traps the user in a visually calming "Micro-Step Tunnel," serving only one tiny, AI-generated step at a time until the sequence is complete.

### 5. The Mail Sniper (Unstructured Data Pipeline)
Users can paste raw, unstructured emails into the app. Gemini instantly extracts the core directive, deduces absolute deadlines, formats the data into JSON, and injects it directly into the Urgency Engine.

### 6. Bi-Directional Accessibility
* **Voice Input:** Users can dictate complex tasks directly into the Command Bar using the Web Speech API.
* **Voice Synthesis:** When paralyzed by a task, the "Accountability Buddy" uses native browser APIs to audibly guide the user back to a state of calm execution.

### 7. Gamification & Dopamine Loops
Completing task sequences fires a `canvas-confetti` celebration and increments a persistent streak counter, actively rewiring the user's brain for positive execution habits.

---

## 🛠️ Tech Stack & Architecture

**Frontend:**
* **React + Vite:** Lightning-fast rendering.
* **Tailwind CSS:** Sleek, custom dark-mode UI with conditional glowing states.
* **Zustand:** Global state management for seamless cross-component communication.
* **Framer Motion:** Fluid, professional-grade animations and layout transitions.

**Backend:**
* **Node.js & Express.js (v5 Syntax):** Robust API routing, mathematical calculations, and static file serving.
* **MongoDB (Mongoose ODM):** NoSQL database handling secure relational user profiles and hierarchical parent-child task schemas.
* **JWT & BcryptJS:** Secure, token-based session verification middleware and password encryption layer.
* **Google Gemini SDK:** Utilizing `gemini-2.5-flash` via Google AI Studio with forced JSON MIME typing for rapid, structured AI reasoning. Features a built-in `while`-loop retry architecture to face-tank API rate limits (503s) gracefully.

**Deployment Strategy:**
* Optimized for a unified single-container cloud architecture serving optimized static React production bundles from the Express `public` root directory. Leverages an **Asynchronous Background Connection Sequence** to satisfy strict container health checks on **Google Cloud Run**.

---

## ⚙️ Installation & Local Setup

Want to run Aegis locally? Follow these steps:

### 1. Clone the repository
```bash
git clone [https://github.com/Manan-Joshi750/Aegis-Productivity-Engine.git](https://github.com/Manan-Joshi750/Aegis-Productivity-Engine.git)
cd Aegis-Productivity-Engine
```

### 2. Setup the Backend
```bash
cd aegis-backend
npm install
```
Create a .env file in the aegis-backend directory and add your keys:

```bash
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_google_gemini_api_key
JWT_SECRET=your_secure_jwt_signing_key
```
Start the server:

```bash
npm run dev
```

### 3. Setup the Frontend
Open a new terminal window:

```bash
cd aegis-frontend
npm install
npm run dev
```
Navigate to http://localhost:5173 in your browser.

---

## 👨‍💻 Engineered By
*Manan Joshi*

Dr. B.R. Ambedkar National Institute of Technology, Jalandhar (IT '27)

Combining a deep passion for mathematics and logic with full-stack MERN development, Aegis was engineered to bridge the gap between algorithmic precision (The Urgency Engine) and human psychology (The Focus Tunnel).