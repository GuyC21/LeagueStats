# ⚡ LeagueStats - Frontend

The modern, responsive user interface for **LeagueStats.gg**, built with **React** and **Vite**.

## ✨ Features

### 📊 Live Dashboard
- **Real-time Stats**: View Win Rates, Ban Rates, and Pick Rates at a glance.
- **Filtering**: Sort champions by Role (Top, Jungle, Mid, ADC, Support).
- **Responsive Grid**: Adapts from a detailed table on desktop to a card-based layout on mobile.

### 🎨 Premium "Cosmic" UI
- **Dynamic Backgrounds**: The application adapts its background to the champion you are viewing (e.g., Aatrox splash art when viewing Aatrox).
- **Glassmorphism**: Translucent panels with backdrop blur for a modern, high-end feel.
- **Aurelion Sol Theme**: The default view features a cosmic "Star Forger" aesthetic.

### 🤖 Floating Chat Widget
- **AI Integration**: Chat with champions (mocked or AI-powered) via a floating messenger widget.
- **Accessibility**: Collapsible "pill" design that sits unobtrusively in the bottom-left.
- **Typing Indicators**: Smooth animations for a realistic chat experience.

### 📱 Full Mobile Responsiveness
- **Adaptive layouts** for Phones, Tablets, and Desktops.
- **Touch-friendly** navigation and inputs.
- **Smart stacking** of navbar and hero elements on smaller screens.

### 🛠️ Champion Management
- **Admin Access**: Secure Login system to manage the database.
- **CRUD Operations**: Add, Edit, and Delete champions directly from the UI.
- **Skin Gallery**: Scrollable gallery of champion skins fetched from Riot's DataDragon.

## 🚀 Tech Stack

- **Framework**: [React 18](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: CSS3 (Variables, Flexbox, Grid, Glassmorphism)
- **HTTP Client**: Axios
- **Routing**: React Router DOM

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- Backend API running on port 8000

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📂 Project Structure

```text
src/
├── api/            # API connectors (Backend & Riot DataDragon)
├── assets/         # Static images/icons
├── components/     # Reusable UI components
│   ├── ChatSection.jsx    # Floating chat widget
│   ├── ChampionTable.jsx  # Main stats grid
│   ├── DashboardStats.jsx # Top-level aggregated stats
│   └── ...
├── pages/          # Full page views
│   ├── HomePage.jsx       # Dashboard view
│   ├── ChampionDetail.jsx # Specific champion details
│   └── LoginPage.jsx      # Admin authentication
└── App.css         # Global styles & Responsive Media Queries
```

## 🎨 Design System

- **Colors**: Dark theme with high-contrast accents (Win Rate Green, Ban Rate Orange).
- **Typography**: `Roboto` / `Inter` for clean readability.
- **Components**: Rounded corners (`border-radius: 8px`), subtle shadows, and frosted glass backgrounds.
