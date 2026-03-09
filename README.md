# Palma Progress Shipyard Checklist App

A Role-Based Access Control Progressive Web App (PWA) for managing ship inspections, findings, and Notice of Readiness (NOR) document generation.

## 🚀 Overview

This application streamlines the inspection process at Palma Progress Shipyard. It provides dedicated dashboards for different roles involved in the ship docking and inspection lifecycle, replacing physical paperwork with a digital, real-time tracking system.

## 🏗️ Technology Stack

*   **Frontend:** [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
*   **State Management:** [Zustand](https://zustand-demo.pmnd.rs/) (with `persist` middleware for Local Storage simulation)
*   **Backend & Auth:** [Supabase](https://supabase.com/) (Integration in progress)
*   **Routing:** [React Router v7](https://reactrouter.com/)
*   **PWA:** `vite-plugin-pwa` for offline capabilities and home-screen installation
*   **PDF Generation:** `jsPDF` for generating Notice of Readiness documents

## 👥 Role-Based Access Control (RBAC)

The system features three distinct user roles, each with specific permissions and views:

1.  **Admin (The Orchestrator)**
    *   Creates and manages projects (docking ships).
    *   Creates standardized Checklist Templates.
    *   Assigns internal and external team members to projects.
    *   Monitors high-level progress, open issues, and findings across all projects.
2.  **Internal (The Executor - Shipyard Team)**
    *   Executes inspection checklists assigned to them.
    *   Submits checklist items with photo evidence and notes.
    *   Follows up on issues rejected by auditors or new findings reported during inspections.
3.  **External (The Auditor - Surveyor/Owner)**
    *   Reviews submitted checklists (Accept or Flag Issue).
    *   Reports new standalone findings/defects discovered during surveys (with photo evidence).
    *   Monitors the resolution of all issues and findings.

## ✨ Key Features

*   **Progressive Web App (PWA):** Installable on mobile devices and tablets for easy field access.
*   **Mobile-First Responsive Design:** Optimized UI for small screens with an intuitive slide-out sidebar and touch-friendly targets.
*   **Photo Evidence Upload:** Integrated camera capture and gallery selection for documenting checklist items and findings.
*   **Real-time Notifications:** In-app notification center tracking new findings, checklist rejections, and follow-ups.
*   **Project Detail Dashboard:** Comprehensive view of a project's timeline, checklist completion status, and active findings.
*   **Automated NOR Document Generation:** System state-machine automatically validates if a project is ready `(Open Issues == 0 && Open Findings == 0)`. If valid, users can generate a customized, multi-page PDF Notice of Readiness document.
*   **Activity Logging / Audit Trail:** Chronological timeline tracking all critical actions within a project.
*   **Template System:** Admins can save standard inspection lists as templates to rapidly deploy new projects.

## 🛠️ Getting Started

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/alzithetrivialmind/shipyard-nor-checklist.git
    cd nor-checklist
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Configure environment variables (if testing Supabase features):
    *   Create a `.env` file in the root directory.
    *   Add your Supabase URL and Anon Key.

4.  Start the development server:
    ```bash
    npm run dev
    ```

5.  Open your browser and navigate to `http://localhost:5173`.

## 🧪 Testing the MVP (Local Storage Mode)

While Supabase integration is ongoing, the app currently defaults to a Local Storage simulation mode to allow testing all roles instantly without a backend server. Use the following mock credentials (or browse the user list on the Login Page):

*   **Admin:** `rizal@palma-shipyard.com`
*   **Internal:** `andi@palma-shipyard.com`
*   **External:** `james@oceanic-marine.com`

*Note: Data will persist across page reloads until you clear your browser's Local Storage. Password for all default users is `password`.*
