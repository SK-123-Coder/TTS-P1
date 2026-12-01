# Text to Speech – Backend

A REST API built with **Node.js and Express.js** that generates natural-sounding speech using the ElevenLabs API.

## Features
- Generate speech from text.
- Support English, Hindi, Marathi, Gujarati, and Spanish.
- Male and female voice selection.
- Multiple speaking styles.
- Generate audio in MP3, WAV, and OGG formats.
- Input validation and error handling.

## Tech Stack
- Node.js – Runtime environment
- Express.js – Backend framework
- ElevenLabs API – Text-to-Speech generation
- dotenv – Environment variable management

## Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file:
   ```env
   ELEVENLABS_API_KEY=your_api_key
   ```
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoint

**POST** `/api/tts`

Accepts text, language, voice, and style to generate audio.

Example request:
```json
{
  "text": "Hello, how are you?",
  "language": "english",
  "voice": "male",
  "style": "natural",
  "format": "mp3"
}
```

Returns generated audio as a response.

## Environment Variables
- `ELEVENLABS_API_KEY` – Your ElevenLabs API key.

**Note:** Never commit your `.env` file or expose your API key publicly.