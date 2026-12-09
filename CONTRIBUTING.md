# Contributing to GLife

Thank you for your interest in contributing to **GLife**!

## Workflow

1. Fork the repository and create a new branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
3. Make your changes while keeping the codebase bilingual (**English LTR** and **Persian RTL**) and compatible with all 4 themes (**Light**, **Dark**, **AMOLED**, and **Liquid Glass**).
4. Verify everything passes locally before opening a Pull Request:
   ```bash
   npm run lint
   npm test
   npm run build
   ```
5. Open a Pull Request describing what changed and why.

## Guidelines

- Keep core game rules and calculations pure inside `src/utils/gameEngine.ts` with corresponding unit tests in `src/utils/gameEngine.test.ts`.
- Never commit secrets, personal data, or generated build/test artifacts.
- Keep UI labels synchronized across both English and Persian in `src/data/i18n.ts`.
