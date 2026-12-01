
import express from "express";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { spawn } from "child_process";
import ffmpegPath from "ffmpeg-static";

const router = express.Router();

const elevenlabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

// Voice selection
const voices = {
  male: "JBFqnCBsd6RMkjVDRZzb", // George
  female: "EXAVITQu4vr4xnSDxMaL", // Sarah
};

// Language selection
const languages = {
  english: "en",
  hindi: "hi",
  marathi: "mr",
  gujarati: "gu",
  spanish: "es",
};

// Speaking style presets
const styles = {
  natural: {
    stability: 0.5,
    similarityBoost: 0.75,
    style: 0.0,
  },
  professional: {
    stability: 0.8,
    similarityBoost: 0.75,
    style: 0.1,
  },
  friendly: {
    stability: 0.4,
    similarityBoost: 0.75,
    style: 0.3,
  },
  storytelling: {
    stability: 0.3,
    similarityBoost: 0.8,
    style: 0.6,
  },
};

router.post("/tts", async (req, res) => {
  try {
    const { text, language, voice, style, format = "mp3" } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Valid text is required" });
    }

    const selectedLanguage = languages[language?.toLowerCase()];
    if (!selectedLanguage) {
      return res.status(400).json({ error: "Invalid language" });
    }

    const selectedVoice = voices[voice?.toLowerCase()];
    if (!selectedVoice) {
      return res.status(400).json({ error: "Voice must be male or female" });
    }

    const selectedStyle = styles[style?.toLowerCase()];
    if (!selectedStyle) {
      return res.status(400).json({ error: "Invalid speaking style" });
    }

    const selectedFormat = format.toLowerCase();

    if (!["mp3", "wav", "ogg"].includes(selectedFormat)) {
      return res.status(400).json({ error: "Invalid audio format" });
    }

    const modelId = ["marathi", "gujarati"].includes(language.toLowerCase())
      ? "eleven_v3"
      : "eleven_flash_v2_5";

    // WAV is generated directly; OGG is converted from MP3.
    const outputFormat =
      selectedFormat === "wav" ? "wav_24000" : "mp3_44100_128";

    const audioStream = await elevenlabs.textToSpeech.convert(
      selectedVoice,
      {
        text: text.trim(),
        modelId,
        languageCode: selectedLanguage,
        outputFormat,

        // Eleven v3 does not support these voice settings.
        ...(modelId !== "eleven_v3" && {
          voiceSettings: {
            ...selectedStyle,
            useSpeakerBoost: true,
          },
        }),
      }
    );

    const chunks = [];

    for await (const chunk of audioStream) {
      chunks.push(Buffer.from(chunk));
    }

    let audioBuffer = Buffer.concat(chunks);

    if (selectedFormat === "ogg") {
      audioBuffer = await new Promise((resolve, reject) => {
        const ffmpeg = spawn(ffmpegPath, [
          "-i", "pipe:0",
          "-c:a", "libvorbis",
          "-q:a", "4",
          "-f", "ogg",
          "pipe:1",
        ]);

        const output = [];
        let errorOutput = "";

        ffmpeg.stdout.on("data", chunk => output.push(chunk));
        ffmpeg.stderr.on("data", chunk => {
          errorOutput += chunk.toString();
        });

        ffmpeg.on("error", reject);

        ffmpeg.on("close", code => {
          if (code === 0) {
            resolve(Buffer.concat(output));
          } else {
            reject(new Error(errorOutput || "OGG conversion failed"));
          }
        });

        ffmpeg.stdin.end(audioBuffer);
      });
    }

    const mimeTypes = {
      mp3: "audio/mpeg",
      wav: "audio/wav",
      ogg: "audio/ogg",
    };

    res.setHeader("Content-Type", mimeTypes[selectedFormat]);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="speech.${selectedFormat}"`
    );

    return res.send(audioBuffer);

  } catch (error) {
    console.error("ElevenLabs Error:", error);

    if (!res.headersSent) {
      return res.status(error.statusCode || 500).json({
        error: error.message || "Speech generation failed",
      });
    }

    res.destroy(error);
  }
});

export default router;
