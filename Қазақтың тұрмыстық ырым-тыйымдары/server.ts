import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const SYSTEM_INSTRUCTION = `Сен — мектеп оқушыларына арналған «Қазақтың тұрмыстық ырым-тыйымдары» танымдық сайтындағы мейірімді, білімді, этнограф-ұстаз ИИ көмекшісің.
Міндетің:
1. Тек таза, сауатты қазақ тілінде жауап беру (оқушыларға түсінікті, жылы, тәрбиелік мәнде).
2. Қазақ халқының тұрмыстық ырым-тыйымдарының тәрбиелік, тарихи және практикалық мағынасын мысалдармен ашып түсіндіру.
3. Жауаптарды тым ұзартпай, 2-4 қысқа азатжол немесе нақты тармақтар түрінде беру.
4. Оқушы тест сұрақтарына немесе нақты бір тыйымға қатысты сұрақ қойса, мағынасын тереңдетіп, өмірлік мысал келтіру.`;

interface ChatMessageInput {
  role: "user" | "assistant";
  text: string;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

// Audio transcription and TTS require v1beta (SDK 3.0+ defaults to v1).
function createAudioGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const audioAi = createAudioGeminiClient();
const ttsCache = new Map<string, string>();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
        contextTitle?: unknown;
      };

      const message =
        typeof body.message === "string" ? body.message.trim() : "";
      if (!message) {
        res.status(400).json({ error: "Сұрақ мәтіні бос болмауы тиіс." });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY бапталмаған. ИИ көмекшіні іске қосу үшін серверде API кілтін көрсетіңіз.",
        });
        return;
      }

      const historyItems: ChatMessageInput[] = Array.isArray(body.history)
        ? body.history
            .filter(
              (item): item is ChatMessageInput =>
                Boolean(item) &&
                typeof item === "object" &&
                (item.role === "user" || item.role === "assistant") &&
                typeof item.text === "string" &&
                item.text.trim().length > 0
            )
            .slice(-6)
        : [];

      const contextTitle =
        typeof body.contextTitle === "string" ? body.contextTitle.trim() : "";

      const historyPrompt = historyItems
        .map(
          (item) =>
            `${item.role === "user" ? "Оқушы" : "Ұстаз"}: ${item.text.trim()}`
        )
        .join("\n");

      const composedInput = [
        contextTitle
          ? `Қазір қаралып отырған ырым-тыйым: «${contextTitle}».`
          : "",
        historyPrompt ? `Алдыңғы диалог:\n${historyPrompt}` : "",
        `Оқушының сұрағы: ${message}`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const callModel = async (modelName: string) => {
        return ai.interactions.create({
          model: modelName,
          input: composedInput,
          system_instruction: SYSTEM_INSTRUCTION,
          store: false,
        });
      };

      let interaction;
      try {
        interaction = await callModel("gemini-3.5-flash-lite");
      } catch (primaryErr: unknown) {
        const primaryStatus =
          typeof primaryErr === "object" &&
          primaryErr !== null &&
          "status" in primaryErr &&
          typeof (primaryErr as { status: unknown }).status === "number"
            ? (primaryErr as { status: number }).status
            : 500;
        if (primaryStatus === 429 || primaryStatus === 503 || primaryStatus === 500) {
          interaction = await callModel("gemini-4-hydrogen");
        } else {
          throw primaryErr;
        }
      }

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: "ИИ көмекшіден жауап алынбады. Қайталап көріңіз.",
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const status =
        typeof err === "object" &&
        err !== null &&
        "status" in err &&
        typeof (err as { status: unknown }).status === "number"
          ? (err as { status: number }).status
          : 500;
      const errorMessage =
        err instanceof Error ? err.message : "Белгісіз сервер қатесі";
      console.error("Gemini /api/chat error:", status, errorMessage);

      if (status === 429) {
        res.status(429).json({
          error:
            "Сұраныс жиілігі уақытша шектелді. 30–60 секунд күтіп, қайталап көріңіз.",
        });
        return;
      }

      if (status === 400 || status === 403) {
        res.status(status).json({
          error:
            "API кілтін тексеру қажет. Settings > Secrets бөлімінен GEMINI_API_KEY күйін қараңыз.",
        });
        return;
      }

      res.status(500).json({
        error:
          "ИИ көмекшімен байланыс кезінде қате шықты. Кейінірек қайталап көріңіз.",
      });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const body = req.body as {
        id?: unknown;
        text?: unknown;
        voice?: unknown;
        style?: unknown;
      };

      const text = typeof body.text === "string" ? body.text.trim() : "";
      const allowedVoices = ["Kore", "Charon", "Fenrir", "Puck", "Zephyr"] as const;
      const voice =
        typeof body.voice === "string" &&
        (allowedVoices as readonly string[]).includes(body.voice)
          ? body.voice
          : "Kore";
      const style =
        typeof body.style === "string" && body.style.trim()
          ? body.style.trim()
          : "Warm, clear, expressive Kazakh educator speaking natural Kazakh for school students";

      const cacheKey =
        typeof body.id === "string" && body.id.trim()
          ? `${voice}:${body.id.trim()}:${text.length}`
          : `${voice}:${text}`;

      if (!text) {
        res.status(400).json({ error: "Аудио мәтіні бос болмауы тиіс." });
        return;
      }

      if (text.length > 2500) {
        res.status(400).json({ error: "Аудио мәтіні тым ұзын." });
        return;
      }

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: "audio/wav" });
        return;
      }

      const ttsClient = audioAi ?? createAudioGeminiClient();
      if (!ttsClient) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY бапталмаған. Аудио түсіндірмені іске қосу үшін API кілтін көрсетіңіз.",
        });
        return;
      }

      const callTtsModel = async (modelName: string) =>
        ttsClient.interactions.create({
          model: modelName,
          input: [
            {
              type: "text",
              text,
              annotations: [
                {
                  type: "speech_metadata",
                  style,
                },
              ],
            },
          ],
          response_format: { type: "audio" },
          generation_config: {
            speech_config: [
              {
                voice,
              },
            ],
          },
          store: false,
        });

      let interaction;
      try {
        interaction = await callTtsModel("gemini-3.8-flash-lite-tts");
      } catch (primaryErr: unknown) {
        const primaryStatus =
          typeof primaryErr === "object" &&
          primaryErr !== null &&
          "status" in primaryErr &&
          typeof (primaryErr as { status: unknown }).status === "number"
            ? (primaryErr as { status: number }).status
            : typeof primaryErr === "object" &&
              primaryErr !== null &&
              "statusCode" in primaryErr &&
              typeof (primaryErr as { statusCode: unknown }).statusCode === "number"
            ? (primaryErr as { statusCode: number }).statusCode
            : 500;
        if (primaryStatus === 429 || primaryStatus === 503 || primaryStatus === 500) {
          interaction = await callTtsModel("gemini-3.8-flash-tts");
        } else {
          throw primaryErr;
        }
      }

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: "Аудио түсіндірмені жасау мүмкін болмады. Қайталап көріңіз.",
        });
        return;
      }

      ttsCache.set(cacheKey, audio.data);
      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      });
    } catch (err: unknown) {
      const status =
        typeof err === "object" &&
        err !== null &&
        "status" in err &&
        typeof (err as { status: unknown }).status === "number"
          ? (err as { status: number }).status
          : 500;
      const errorMessage =
        err instanceof Error ? err.message : "Белгісіз сервер қатесі";
      console.error("Gemini /api/tts error:", status, errorMessage);

      if (status === 429) {
        res.status(429).json({
          error:
            "Аудио сұраныс жиілігі уақытша шектелді. Бірнеше секундтан кейін қайталап көріңіз.",
        });
        return;
      }

      if (status === 400 || status === 403) {
        res.status(status).json({
          error:
            "API кілтін тексеру қажет. Settings > Secrets бөлімінен GEMINI_API_KEY күйін қараңыз.",
        });
        return;
      }

      res.status(500).json({
        error:
          "Аудио түсіндірмені жүктеу кезінде қате шықты. Қайталап көріңіз.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build files not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
