
import express from "express";
import Groq from "groq-sdk";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = 3000;

// Find the exact project folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve files from the public folder
const publicPath = path.join(__dirname, "public");

app.use(express.json());
app.use(express.static(publicPath));

if (!process.env.GROQ_API_KEY) {
    console.error("Groq API key is missing in .env");
    process.exit(1);
}

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.post("/chat", async (req, res) => {
    try {
        const messages = req.body.messages;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                reply: "Please enter a question."
            });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a helpful AI assistant. Answer clearly and simply."
                },
                ...messages
            ],
            model: "openai/gpt-oss-20b"
        });

        res.json({
            reply: completion.choices[0].message.content
        });

    } catch (error) {
        console.error("Groq error:", error.message);

        res.status(500).json({
            reply: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log("Server running at http://localhost:" + PORT);
    console.log("Serving frontend from: " + publicPath);
});
