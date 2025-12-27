# Frontend Application

This is the frontend of our application, built with **React** and **Vite**. It is optimized for performance and developer productivity.

## 🚀 Tech Stack

- **Framework:** [React](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Compiler:** [React Compiler](https://react.dev/learn/react-compiler) (Enabled for automatic performance optimizations)
- **Linting:** [ESLint](https://eslint.org/)

## 🛠️ Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed.

### Installation

```bash
cd frontend
npm install
```

### Development

To start the development server with Hot Module Replacement (HMR):

```bash
npm run dev
```

### Build

To create a production-ready build in the `dist` folder:

```bash
npm run build
```

## 📁 Project Overview

- **React Compiler:** This project uses the experimental React Compiler to automatically optimize re-renders. Note that this may slightly impact build and dev server performance in exchange for better runtime efficiency.
- **Fast Refresh:** Powered by Vite, providing near-instant updates in the browser when you save changes.
- **Linting:** ESLint is configured to maintain code quality. For production applications, we recommend extending this with TypeScript and type-aware rules.

## 📖 Learn More

- [Vite Documentation](https://vitejs.dev/guide/)
- [React Documentation](https://react.dev/)
- [React Compiler Guide](https://react.dev/learn/react-compiler)
