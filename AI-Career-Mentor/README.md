# AI Career Mentor

This repository contains the AI Career Mentor final year project. It includes a backend API for a communication assessment module and a React frontend that lets users read a passage, submit a written response, and receive a communication score.

## What was added

- `CommunicationAssessment` component in the React frontend.
- `/api/communication/assess` backend route.
- Local passage-response scoring logic for overlap, clarity, and fluency.
- Feedback generated to help users improve communication.

## Backend structure

- `backend/package.json` - backend dependencies and startup scripts.
- `backend/src/index.js` - Express app and route registration.
- `backend/src/routes/communication.js` - validation and assessment endpoint.
- `backend/src/utils/communicationScorer.js` - scoring algorithm and feedback builder.

## Frontend structure

- `frontend/package.json` - frontend dependencies and Vite scripts.
- `frontend/vite.config.js` - Vite configuration.
- `frontend/src/App.jsx` - main application shell.
- `frontend/src/components/CommunicationAssessment.jsx` - UI for submission and results.
- `frontend/src/index.css` - Tailwind styling.

## Run locally

### Backend

1. `cd AI-Career-Mentor/backend`
2. `npm install`
3. `npm run dev`

### Frontend

1. `cd AI-Career-Mentor/frontend`
2. `npm install`
3. `npm run dev`

## Notes

- This implementation currently supports text response assessment.
- Audio or speech-to-text can be integrated later using Whisper or equivalent.
- The current project is focused on career mentoring plus communication scoring.
