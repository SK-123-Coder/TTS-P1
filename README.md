# AI Text to Speech

A modern AI-powered Text-to-Speech application that converts written text into natural-sounding speech using the **ElevenLabs API**.

## Features

- Convert text into natural-sounding audio.
- Support for English, Hindi, Marathi, Gujarati, and Spanish.
- Choose male or female voices.
- Select different speaking styles.
- Play, pause, and control generated audio.
- Download audio in MP3, WAV, and OGG formats.
- Responsive and user-friendly interface.

## Tech Stack

**Frontend**
- React
- Tailwind CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- ElevenLabs API

## Project Structure

```text
AI-Text-to-Speech/
├── frontend/    # React application
└── backend/     # Express.js API server
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd AI-Text-to-Speech
```

### 2. Setup Frontend

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 3. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
ELEVENLABS_API_KEY=your_api_key
```

Start the backend:

```bash
npm start
```

## API Integration

The frontend communicates with the Express.js backend, which uses the ElevenLabs API to generate speech and return audio.

## Deployment

- **Frontend:** Vercel
- **Backend:** Render

Configure the production backend URL in the frontend environment variables.

## Security

- Keep API keys in backend environment variables.
- Never commit `.env` files.
- Add `.env` to `.gitignore`.

## License

This project is intended for learning and personal use.