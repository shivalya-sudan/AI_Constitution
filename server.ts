// import express from "express";
// import type { Request, Response } from "express";
// import cors from 'cors';
// import { MongoClient, Db } from 'mongodb';
// import dotenv from 'dotenv';
// import connectDB from "./config/db.ts";

// dotenv.config();
// connectDB();

// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(cors());
// app.use(express.json());

// let db: Db;

// interface ConstitutionalArticle {
//   article: string;
//   text: string;
//   relevance: string;
// }

// interface LegalQuery {
//   question: string;
//   ai_response: string;
//   constitutional_articles: ConstitutionalArticle[];
//   confidence_score: number;
//   created_at: Date;
//   user_consent_storage: boolean;
// }

// const connectToMongoDB = async () => {
//   try {
//     const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-constitution';
//     const client = new MongoClient(mongoUri);
//     await client.connect();
//     db = client.db('ai-constitution');
//     console.log('Connected to MongoDB');
//   } catch (error) {
//     console.error('MongoDB connection failed:', error);
//     process.exit(1);
//   }
// };

// const callOpenRouterGemini = async (question: string): Promise<any> => {
//   try {
//     const openRouterApiKey = process.env.OPENROUTER_API_KEY;

//     if (!openRouterApiKey) {
//       return generateDemoResponse(question);
//     }

//     const systemPrompt = `You are an AI legal assistant specializing in Constitutional law, specifically the Indian Constitution. Your role is to:
// 1. Explain legal rights in simple, easy-to-understand language
// 2. Reference relevant Constitutional articles and provisions
// 3. Provide practical advice while making it clear you're not replacing a licensed advocate
// 4. Be accurate, trustworthy, and empowering

// Format your response as JSON with the following structure:
// {
//   "summary": "Simple language explanation of the legal issue",
//   "constitutionalArticles": [
//     {
//       "article": "Article number and name",
//       "text": "Brief explanation of what this article means",
//       "relevance": "How this applies to the question"
//     }
//   ],
//   "practicalAdvice": "Step-by-step practical guidance",
//   "confidenceScore": 85,
//   "disclaimer": "Important legal disclaimer"
// }`;

//     const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
//       method: 'POST',
//       headers: {
//         'Authorization': `Bearer ${openRouterApiKey}`,
//         'Content-Type': 'application/json',
//         'HTTP-Referer': 'https://ai-constitution.com',
//       },
//       body: JSON.stringify({
//         model: 'google/gemini-2.0-flash-exp:free',
//         messages: [
//           {
//             role: 'system',
//             content: systemPrompt,
//           },
//           {
//             role: 'user',
//             content: question,
//           },
//         ],
//       }),
//     });

//     if (!response.ok) {
//       throw new Error(`OpenRouter API error: ${response.statusText}`);
//     }

//     const data = await response.json();
//     const aiResponse = data.choices[0]?.message?.content;

//     if (!aiResponse) {
//       throw new Error('No response from AI');
//     }

//     let parsedResponse;
//     try {
//       parsedResponse = JSON.parse(aiResponse);
//     } catch {
//       parsedResponse = {
//         summary: aiResponse,
//         constitutionalArticles: [],
//         practicalAdvice: 'Please consult with a licensed advocate for specific legal advice.',
//         confidenceScore: 70,
//         disclaimer: 'This is AI-generated information and not legal advice.',
//       };
//     }

//     return parsedResponse;
//   } catch (error) {
//     console.error('OpenRouter API error:', error);
//     return generateDemoResponse(question);
//   }
// };

// const generateDemoResponse = (question: string) => {
//   return {
//     summary: `This is a demo response for your question: "${question}". In production, you would receive detailed AI analysis from Gemini 2.5 Flash. The response would explain your legal rights based on the Indian Constitution.`,
//     constitutionalArticles: [
//       {
//         article: 'Article 21 - Right to Life and Personal Liberty',
//         text: 'No person shall be deprived of his life or personal liberty except according to procedure established by law.',
//         relevance: 'This fundamental right protects your personal freedom and ensures due process in legal matters.',
//       },
//       {
//         article: 'Article 19 - Freedom of Speech and Expression',
//         text: 'All citizens shall have the right to freedom of speech and expression.',
//         relevance: 'This ensures your right to express your views freely within reasonable restrictions.',
//       },
//     ],
//     practicalAdvice:
//       'Step 1: Understand your rights as outlined above.\nStep 2: Document any violations or concerns.\nStep 3: Seek guidance from a legal professional if needed.\nStep 4: Contact relevant authorities if your rights are violated.',
//     confidenceScore: 75,
//     disclaimer:
//       'This is a demo response. Configure OPENROUTER_API_KEY to enable full AI-powered analysis. This is not legal advice and should not replace consultation with a licensed advocate.',
//   };
// };

// app.post('/api/query', async (req: Request, res: Response) => {
//   try {
//     const { question, userConsent = false } = req.body;

//     if (!question || question.trim().length === 0) {
//       return res.status(400).json({ error: 'Question is required' });
//     }

//     const aiResponse = await callOpenRouterGemini(question.trim());

//     const query: LegalQuery = {
//       question: question.trim(),
//       ai_response: JSON.stringify(aiResponse),
//       constitutional_articles: aiResponse.constitutionalArticles || [],
//       confidence_score: aiResponse.confidenceScore || 75,
//       created_at: new Date(),
//       user_consent_storage: userConsent,
//     };

//     if (userConsent && db) {
//       try {
//         const collection = db.collection('legal_queries');
//         const result = await collection.insertOne(query);
//         return res.json({
//           success: true,
//           queryId: result.insertedId,
//           ...aiResponse,
//         });
//       } catch (dbError) {
//         console.error('Database error:', dbError);
//       }
//     }

//     res.json({
//       success: true,
//       ...aiResponse,
//     });
//   } catch (error) {
//     console.error('Error processing query:', error);
//     res.status(500).json({
//       error: 'Failed to process query',
//       message: error instanceof Error ? error.message : 'Unknown error',
//     });
//   }
// });

// app.get('/api/queries', async (req: Request, res: Response) => {
//   try {
//     if (!db) {
//       return res.status(500).json({ error: 'Database not available' });
//     }

//     const collection = db.collection('legal_queries');
//     const queries = await collection
//       .find({ user_consent_storage: true })
//       .sort({ created_at: -1 })
//       .limit(100)
//       .toArray();

//     res.json({ queries });
//   } catch (error) {
//     console.error('Error fetching queries:', error);
//     res.status(500).json({
//       error: 'Failed to fetch queries',
//       message: error instanceof Error ? error.message : 'Unknown error',
//     });
//   }
// });

// app.get('/api/health', (req: Request, res: Response) => {
//   res.json({ status: 'ok', message: 'AI Constitution API is running' });
// });

// connectToMongoDB().then(() => {
//   app.listen(PORT, () => {
//     console.log(`Server running on http://localhost:${PORT}`);
//     console.log('API Endpoints:');
//     console.log(`  POST ${PORT}/api/query - Process legal query`);
//     console.log(`  GET ${PORT}/api/queries - Fetch stored queries`);
//     console.log(`  GET ${PORT}/api/health - Health check`);
//   });
// });

// export default app;


import dotenv from "dotenv";
dotenv.config();

import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import mongoose from "mongoose";

import connectDB from "./config/db.ts";
import Article from "./models/Article.ts";
import { pipeline } from "@xenova/transformers";

let cachedArticles: any[] = [];
let embedder: any;

// -> Connect DB
connectDB();

// -> Load articles into memory
const loadArticles = async () => {
  console.log("⚡ Loading articles...");
  cachedArticles = await Article.find();
  console.log(`✅ Loaded ${cachedArticles.length} articles`);
};
await loadArticles();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/**
 * -> Schema
 */
const LegalQuerySchema = new mongoose.Schema({
  question: String,
  ai_response: String,
  constitutional_articles: Array,
  confidence_score: Number,
  created_at: { type: Date, default: Date.now },
  user_consent_storage: Boolean,
});

const LegalQuery = mongoose.model("LegalQuery", LegalQuerySchema);

/**
 * -> Embedding
 */
const getEmbedding = async (text: string) => {
  if (!embedder) {
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  const output = await embedder(text, { pooling: "mean", normalize: true });
  return Array.from(output.data);
};

/**
 * -> Cosine Similarity
 */
const cosineSimilarity = (a: number[], b: number[]) => {
  const dot = a.reduce((sum, val, i) => sum + val * (b[i] || 0), 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (magA * magB || 1);
};

/**
 * -> Hybrid Search (INTELLIGENT)
 */
const searchArticles = async (query: string) => {
  const cleanQuery = query.toLowerCase().trim();

  // -> Intent Mapping
  if (
    cleanQuery.includes("freedom") ||
    cleanQuery.includes("speech") ||
    cleanQuery.includes("expression")
  ) {
    const match = await Article.find({
      article_number: /Article\s*19/i,
    });
    if (match.length > 0) return match;
  }

  if (
    cleanQuery.includes("life") ||
    cleanQuery.includes("liberty")
  ) {
    const match = await Article.find({
      article_number: /Article\s*21/i,
    });
    if (match.length > 0) return match;
  }

  if (cleanQuery.includes("equality")) {
    const match = await Article.find({
      article_number: /Article\s*14/i,
    });
    if (match.length > 0) return match;
  }

  // -> Exact match
  const match = cleanQuery.match(/article\s*(\d+)/);
  if (match) {
    const num = match[1];
    const exact = await Article.find({
      article_number: new RegExp(`Article\\s*${num}`, "i"),
    });
    if (exact.length > 0) return exact;
  }

  // -> Semantic search
  const embedding = await getEmbedding(cleanQuery);

  const scored = cachedArticles.map((a) => ({
    article: a,
    score: cosineSimilarity(embedding, a.embedding || []),
  }));

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.article);
};

/**
 * -> AI (Gemini 2.5 Flash — FINAL)
 */
const callAI = async (question: string, articles: any[]) => {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return formatAnswer(articles);

    const context = articles
      .map(
        (a) =>
          `${a.article_number}: ${a.title}\n${a.content.slice(0, 300)}`
      )
      .join("\n\n");

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          max_tokens: 700,
          messages: [
            {
              role: "system",
              content: `You are an advanced legal AI assistant for Indian citizens.

Your job is to HELP users in real-life situations.

Follow:
1. Understand user's situation
2. Identify relevant constitutional rights
3. Explain simply
4. Give actionable steps
5. Mention misuse/loopholes if needed

Rules:
- Do NOT behave like textbook
- Be practical
- Focus on real-world help

Return JSON:
{
  "summary": "clear explanation",
  "constitutionalArticles": [],
  "practicalAdvice": "steps user should take",
  "confidenceScore": number
}`,
            },
            {
              role: "user",
              content: `User Query: ${question}

Legal Context:
${context}

Provide practical legal guidance.`,
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (data.error) {
      console.log("AI ERROR:", data.error);
      return formatAnswer(articles);
    }

    let content = data.choices?.[0]?.message?.content;

    if (typeof content === "string") {
      content = content.replace(/```json|```/g, "").trim();
    }

    try {
      return JSON.parse(content);
    } catch {
      return {
        summary: content,
        constitutionalArticles: articles.map((a) => ({
          article: a.article_number,
          text: a.title,
          relevance: "From DB",
        })),
        practicalAdvice:
          "This is general legal guidance. Consult a lawyer if needed.",
        confidenceScore: 80,
      };
    }
  } catch {
    return formatAnswer(articles);
  }
};

/**
 * 📄 Fallback
 */
const formatAnswer = (articles: any[]) => {
  if (!articles.length) {
    return {
      summary: "No relevant article found.",
      constitutionalArticles: [],
      practicalAdvice:
        "Try rephrasing your question. This is general legal guidance.",
      confidenceScore: 40,
    };
  }

  const main = articles[0];

  return {
    summary: `${main.article_number}: ${main.title}\n\n${main.content.slice(
      0,
      300
    )}...`,
    constitutionalArticles: articles.map((a) => ({
      article: a.article_number,
      text: a.title,
      relevance: "From Constitution DB",
    })),
    practicalAdvice:
      "This is general legal guidance. Consult a lawyer for deeper help.",
    confidenceScore: 70,
  };
};

/**
 * 🚀 API
 */
app.post("/api/query", async (req: Request, res: Response) => {
  try {
    const { question, userConsent = false } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question required" });
    }

    const articles = await searchArticles(question);
    const aiResponse = await callAI(question, articles);

    if (userConsent) {
      await LegalQuery.create({
        question,
        ai_response: JSON.stringify(aiResponse),
        constitutional_articles: aiResponse.constitutionalArticles,
        confidence_score: aiResponse.confidenceScore,
        user_consent_storage: true,
      });
    }

    res.json({ success: true, ...aiResponse });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * 📡 Other routes
 */
app.get("/api/queries", async (_, res) => {
  const data = await LegalQuery.find().sort({ created_at: -1 });
  res.json(data);
});

app.get("/", (_, res) => {
  res.send("🚀 Backend running");
});

/**
 * ▶️ Start
 */
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});