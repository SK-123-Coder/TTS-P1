import express from 'express'
import cors from 'cors'
import "dotenv/config";

// Routes
import ttsRoutes from "./src/routes/tts.js";

const app = express()
const PORT = 3000

app.use(cors());
app.use(express.json());

// Health check API
app.get("/", (req, res) => {
  res.status(200).json({
    status: "live",
    message: "Backend is running successfully"
  });
});

// For audio generation
app.use("/api", ttsRoutes);

app.listen(PORT, ()=> {
    console.log(`Server is running on http://localhost:${PORT}`)
})