# Text to Speech – Frontend

A modern, responsive Text-to-Speech application built with **React** and **Tailwind CSS**, powered by the ElevenLabs API.

## Features

- Convert text into natural-sounding speech.
- Support for English, Hindi, Marathi, Gujarati, and Spanish.
- Choose between male and female voices.
- Select speaking styles: Natural, Professional, Friendly, and Storytelling.
- Play, pause, seek, and control audio volume.
- Download generated audio in MP3, WAV, and OGG formats.
- Responsive UI with interactive controls and loading animations.

## Tech Stack

- React – Frontend UI
- Tailwind CSS – Styling
- JavaScript – Application logic
- ElevenLabs API – Text-to-Speech generation

## Installation

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the frontend root:

   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

## Backend

The frontend communicates with an Express.js backend for audio generation and format conversion.

**Note:** Make sure the backend server is running and `VITE_API_URL` points to its correct URL.

## API Configuration

The frontend uses the Express.js backend API to generate speech.

Create a `.env` file in the frontend root directory:

```env
VITE_API_URL=http://localhost:5000
```

## License

This project is open for learning and personal use.