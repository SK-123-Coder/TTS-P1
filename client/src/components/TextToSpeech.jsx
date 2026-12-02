
import { useState, useRef, useEffect } from "react";

const LANGUAGES = [
  "English",
  "Hindi",
  "Gujarati",
  "Marathi",
  "Spanish",
];

const STYLES = [
  "Natural",
  "Professional",
  "Friendly",
  "Storytelling",
];

export default function TextToSpeech() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("English");
  const [voice, setVoice] = useState("Female");
  const [style, setStyle] = useState("Natural");

  const [audioUrl, setAudioUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [downloadingFormat, setDownloadingFormat] = useState("");

  // ===============================================================================================================

  // For health checkup
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        setBackendStatus("checking");

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}`
        );

        if (!response.ok) {
          throw new Error("Backend not responding");
        }

        const data = await response.json();

        if (data.status === "live") {
          setBackendStatus("online");
        } else {
          setBackendStatus("offline");
        }

      } catch (error) {
        console.error("Backend connection error:", error);
        setBackendStatus("offline");
      }
    };

    checkBackend();
  }, []);

  // ===============================================================================================================

  const audioRef = useRef(null);

  // Connect your backend API here
  const generateAudio = async () => {
    if (!text.trim()) return;

    // Language script validation
    const languagePatterns = {
      hindi: /^[\u0900-\u097F\s.,!?'"()-]+$/,
      marathi: /^[\u0900-\u097F\s.,!?'"()-]+$/,
      gujarati: /^[\u0A80-\u0AFF\s.,!?'"()-]+$/,
      english: /^[a-zA-Z\s.,!?'"()-]+$/,
      spanish: /^[a-zA-ZÀ-ÿ\s.,!?'"()-]+$/,
    };

    const selectedLanguage = language.toLowerCase();
    const pattern = languagePatterns[selectedLanguage];

    if (pattern && !pattern.test(text.trim())) {
      alert(`Please enter text in ${language}.`);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text,
            language,
            voice,
            style,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Backend error:", errorData);

        throw new Error(
          errorData.error || "Audio generation failed"
        );
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      setAudioUrl(url);
      setProgress(0);
      setIsPlaying(false);

    } catch (error) {
      console.error(error);
      alert("Unable to generate audio.");
    } finally {
      setLoading(false);
    }
  };

  // Handle play/pause
  const togglePlay = () => {
    if (!audioRef.current) return;

    if (audioRef.current.paused) {
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
  };

  // Handle reverse/forward
  const handleSeek = (e) => {
    if (!audioRef.current) return;

    const value = Number(e.target.value);
    audioRef.current.currentTime =
      (value / 100) * duration;
    setProgress(value);
  };

  // Handle volume adjustment
  const handleVolume = (e) => {
    const value = Number(e.target.value);
    setVolume(value);

    if (audioRef.current) {
      audioRef.current.volume = value;
    }
  };

  // Handle download event
  const downloadAudio = async (format) => {
    if (!text.trim()) return;

    try {
      setDownloadingFormat(format);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text,
            language,
            voice,
            style,
            format,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `speech.${format}`;
      link.click();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Download failed.");
    } finally {
      setDownloadingFormat("");
    }
  };

  // Audio time line
  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "0:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${String(secs).padStart(2, "0")}`;
  };

  // Handle the text lenght
  const handleTextChange = (e) => {
    const value = e.target.value;

    if (value.length > 500) {
      alert("Maximum 500 characters allowed!");
      setText("");
      return;
    }

    setText(value);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">

      <div className="fixed top-3 right-3 flex items-center justify-between bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 mb-6 z-10">

        {backendStatus === "checking" && (
          <div className="flex items-center gap-2 text-yellow-400">
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
            <span className="text-sm">Checking...</span>
          </div>
        )}

        {backendStatus === "online" && (
          <div className="flex items-center gap-2 text-green-400">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-sm">Backend Live</span>
          </div>
        )}

        {backendStatus === "offline" && (
          <div className="flex items-center gap-2 text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            <span className="text-sm">Backend Offline</span>
          </div>
        )}

      </div>

      <div className="w-full max-w-2xl mx-auto relative mt-20 md:mt-0">

        {/* Background glow */}
        <div className="absolute -inset-1 bg-indigo-600/10 blur-2xl rounded-3xl pointer-events-none" />

        <div className="relative bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium text-emerald-400 tracking-wider uppercase">
                  AI Voice Studio
                </span>
              </div>

              <h1 className="text-3xl font-bold text-white tracking-tight">
                Text to Speech
              </h1>

              <p className="text-slate-400 text-sm mt-2">
                Transform your words into natural sounding speech.
              </p>
            </div>

            <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 items-center justify-center text-2xl">
              🎙️
            </div>
          </div>

          {/* Text Input */}
          <div className="mb-7">
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-semibold text-slate-200">
                Your Script
              </label>

              <span className={`text-xs tabular-nums ${
                text.length >= 500 ? "text-amber-400" : "text-slate-500"
              }`}>
                {text.length}/500 characters
              </span>
            </div>

            <div className="relative group">
              <textarea
                value={text}
                onChange={handleTextChange}
                rows={6}
                maxLength={1000}
                placeholder="Type or paste your text here..."
                className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-5 text-white placeholder-slate-600 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none transition-all duration-300"
              />

              <div className="absolute bottom-4 right-4 text-xs text-slate-600 pointer-events-none">
                ✨ Ready for AI
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="mb-7">
            <h2 className="text-sm font-semibold text-slate-200 mb-4">
              Voice Configuration
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              {/* Language */}
              <div className="group">
                <label className="block text-xs text-slate-400 mb-2">
                  🌐 Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-slate-950 text-white border border-slate-700 rounded-xl p-3 text-sm outline-none cursor-pointer hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                >
                  {LANGUAGES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              {/* Voice */}
              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  🎤 Voice
                </label>
                <select
                  value={voice}
                  onChange={(e) => setVoice(e.target.value)}
                  className="w-full bg-slate-950 text-white border border-slate-700 rounded-xl p-3 text-sm outline-none cursor-pointer hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              {/* Style */}
              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  🎭 Speaking Style
                </label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-slate-950 text-white border border-slate-700 rounded-xl p-3 text-sm outline-none cursor-pointer hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                >
                  {STYLES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateAudio}
            disabled={!text.trim() || loading}
            className="group relative w-full overflow-hidden bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-4 transition-all duration-300 shadow-lg shadow-indigo-950/40 hover:shadow-indigo-500/20 cursor-pointer"
          >
            <span className="relative flex items-center justify-center gap-3">
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating your speech...
                </>
              ) : (
                <>
                  <span className="text-lg group-hover:scale-110 transition-transform">
                    ✨
                  </span>
                  Generate Audio
                </>
              )}
            </span>
          </button>

          {/* Audio Player */}
          {audioUrl && (
            <div className="mt-8 border border-indigo-500/20 bg-slate-950 rounded-2xl p-5 sm:p-6 animate-in fade-in slide-in-from-bottom-3 duration-500">

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-white font-semibold">
                    Your Generated Audio
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Your speech is ready to play.
                  </p>
                </div>

                <span className="text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-3 py-1">
                  ● Ready
                </span>
              </div>

              <audio
                ref={audioRef}
                src={audioUrl}
                onTimeUpdate={() => {
                  const audio = audioRef.current;
                  if (audio && audio.duration) {
                    setProgress((audio.currentTime / audio.duration) * 100);
                  }
                }}
                onLoadedMetadata={() => setDuration(audioRef.current.duration)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              />

              {/* Player */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={togglePlay}
                  className="w-14 h-14 shrink-0 rounded-full bg-indigo-600 hover:bg-indigo-500 hover:scale-105 active:scale-95 text-white shadow-lg shadow-indigo-950/50 transition-all duration-200 cursor-pointer"
                  aria-label={isPlaying ? "Pause audio" : "Play audio"}
                >
                  <span className="text-xl">
                    {isPlaying ? "Ⅱ" : "▶"}
                  </span>
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={handleSeek}
                    className="w-full accent-indigo-500 cursor-pointer"
                    aria-label="Seek audio"
                  />

                  <div className="flex justify-between text-xs text-slate-500 mt-2 tabular-nums">
                    <span>{formatTime((progress / 100) * duration)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-3 mb-7 p-3 bg-slate-900 rounded-xl">
                <span className="text-sm text-slate-400">🔊</span>
                <span className="text-xs text-slate-400">Volume</span>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={handleVolume}
                  className="flex-1 accent-indigo-500 cursor-pointer"
                  aria-label="Volume"
                />

                <span className="text-xs text-slate-400 w-10 text-right tabular-nums">
                  {Math.round(volume * 100)}%
                </span>
              </div>

              {/* Downloads */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-slate-200">
                    Download Audio
                  </p>
                  <span className="text-xs text-slate-500">
                    Choose format
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {["mp3", "wav", "ogg"].map((format) => {
                    const isDownloading = downloadingFormat === format;

                    return (
                      <button
                        key={format}
                        onClick={() => downloadAudio(format)}
                        disabled={!!downloadingFormat}
                        className="flex items-center justify-center gap-2 border border-slate-700 bg-slate-900 hover:bg-indigo-500/10 hover:border-indigo-500 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl py-3 uppercase text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
                      >
                        {isDownloading ? (
                          <span className="w-4 h-4 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                        ) : (
                          <span>↓</span>
                        )}
                        {isDownloading ? "Saving..." : format}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

{/* Footer Notice */}
<div className="mt-7 pt-5 border-t border-slate-800">
  <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
    <span className="text-lg mt-0.5">⚠️</span>

    <div className="space-y-1">
      <p className="text-sm font-semibold text-amber-400">
        Backend Startup Notice
      </p>

      <p className="text-sm leading-relaxed text-slate-300">
        Please wait for the backend to become live before generating.
        Our backend is hosted on Render, which may take a little time
        to spin up after inactivity. If the service doesn't respond,
        please refresh the page and try again.
      </p>
    </div>
  </div>
</div>

        </div>
      </div>

    </div>
  );
}