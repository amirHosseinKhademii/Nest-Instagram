# Claude AI Integration Guide - Instagram Clone

This document outlines the current architecture and setup for integrating advanced AI capabilities, specifically using Anthropic's Claude model, into this NestJS application.

## 🚀 Project Overview

This project appears to be a clone or replica of an Instagram-like social media platform built with **NestJS**. It follows a standard modular structure typical of modern backend applications.

### Current Structure:
The core logic resides in the `src/` directory, which includes modules for controllers, services, and main application bootstrapping.

*   **`src/main.ts`**: Application entry point.
*   **`src/app.module.ts`**: Defines the root module structure.
*   **`src/app.controller.ts` / `src/app.service.ts`**: Handles core application logic and API endpoints.

## 🛠️ Setup & Dependencies

The project uses **pnpm** as its package manager, indicating a modern Node.js setup.

### Key Dependencies (from `package.json`):
*(A summary of key dependencies would be inserted here after reading the file)*

### Running the Application:
To run the application locally, you typically use commands like:
```bash
pnpm run start:dev
# or
npm run start:dev
```

## 🧠 AI Integration Strategy (Claude)

The goal of this document is to guide the integration of Claude's capabilities. This usually involves:

1.  **API Key Management**: Storing and accessing your Anthropic API key securely (e.g., via environment variables).
2.  **Service Layer Implementation**: Creating a dedicated service (e.g., `ClaudeService`) within the `src/` directory to handle all communication with the Claude API. This keeps business logic clean and testable.
3.  **Controller Integration**: Calling this new service from relevant controllers (e.g., when generating captions, summarizing posts, or moderating content).

### Next Steps:
1.  Install the Anthropic SDK: `pnpm install @anthropic-ai/sdk`
2.  Create a `.env` file and set `ANTHROPIC_API_KEY=your_key`.
3.  Implement the `ClaudeService` to wrap API calls.

---
*Last updated on May 21, 2026.*