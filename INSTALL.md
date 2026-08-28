# Installation Guide

## 1. Prerequisites

- **Node.js** 20 or later
- **npm** (bundled with Node.js)

## 2. Get the Code

Obtain the project source code (clone the repository or download the archive).

## 3. Install Dependencies

```bash
npm install
```

## 4. Environment Configuration (Optional)

An `.env.example` file is provided. Copy it to `.env` and modify as needed. No environment variables are mandatory for development.

## 5. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:4321` by default. To use a different port, set the `PORT` environment variable:

```bash
PORT=3000 npm run dev
```

## 6. Production Build

```bash
npm run build
```

## 7. Preview Production Build

```bash
npm run preview
```

## 8. Troubleshooting

- **Wrong Node.js version**: Ensure Node.js 20+ is installed. Check with `node --version`.
- **Port in use**: The default port is 4321. Change it with `PORT=<your_port> npm run dev`.
- **Installation errors**: Delete `node_modules` and `package-lock.json`, then run `npm install` again.