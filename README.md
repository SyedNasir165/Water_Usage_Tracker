# WaterFlow - Water Usage Tracker Dashboard

A modern, full-stack application to track, analyze, and manage personal water consumption.

## 🚀 Features

- **Personalized Dashboard**: Real-time stats for daily, weekly, and monthly usage.

- **Interactive Visualization**: Line, Bar, and Pie charts using Recharts.

- **Water Entry System**: Full CRUD (Create, Read, Update, Delete) for usage records.

- **Smart Alerts**: Visual warnings when daily limits are exceeded.

- **Insightful Reports**: Sustainability scores and AI-powered usage predictions.

- **Modern UI**: Dark mode support, glassmorphism design, and mobile-friendly layout.

- **Data Export**: Export your consumption records as CSV.

## 🛠️ Tech Stack

- **Frontend**: React.js, Tailwind CSS, Framer Motion, Lucide Icons

- **Backend**: Node.js, Express.js

- **Database**: SQLite (No external setup required)

- **Authentication**: JSON Web Token (JWT) + Bcrypt

## ⚙️ Setup Instructions

### Prerequisites

- Node.js installed on your machine.

- NPM or Yarn.

### 1. Backend Setup

1. Open a terminal and navigate to the `server` folder:

   ```bash
   cd server
   ```

1. Install dependencies:

   ```bash
   npm install
   ```

1. Create a `.env` file with your `JWT_SECRET`.

1. Start the server:

   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Open a new terminal and navigate to the `client` folder:

   ```bash
   cd client
   ```

1. Install dependencies:

   ```bash
   npm install
   ```

1. Start the Vite development server:

   ```bash
   npm run dev
   ```

### 3. Usage

- Open your browser and go to `http://localhost:5173` or the port shown in the Vite terminal.

- Create an account to start tracking your water consumption.

## 📂 Project Structure

```
├── client/                # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # Auth state management
│   │   ├── pages/         # Dashboard, Entries, Reports
│   │   └── App.jsx        # Routing logic
├── server/                # Node.js Backend
│   ├── routes/            # API endpoints
│   ├── middleware/        # Auth protection
│   ├── db.js              # SQLite configuration
│   └── index.js           # Server entry point
└── database.sqlite        # Local database file (generated )
```

## 👤 Author

This project was designed and developed by **Syed Nasir**.

- **GitHub**: [SyedNasir165](https://github.com/SyedNasir165)

- **Portfolio**: [My Portfolio](https://github.com/SyedNasir165/My_Portfolio)

If you find WaterFlow useful, feel free to explore the project, suggest improvements, or connect with me on GitHub.
