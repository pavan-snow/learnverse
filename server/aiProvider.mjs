export class AiServiceError extends Error {
  constructor(message, { status = 503, code = 'PROVIDER_UNAVAILABLE' } = {}) {
    super(message);
    this.name = 'AiServiceError';
    this.status = status;
    this.code = code;
  }
}

function buildSynthesizePrompt({ fileName, pageCount, text }) {
  return `You are LEARNVERSE AI, a patient, accurate educational assistant.
Read the extracted PDF text below and return ONLY valid JSON matching this exact structure (no markdown code fences):
{
  "summary": ["concise bullet 1", "concise bullet 2", "concise bullet 3"],
  "importantTopics": [
    { "title": "Topic Name", "priority": "High Priority | Core Concept | Exam Focus", "note": "1-sentence summary" }
  ],
  "structuredLessons": [
    {
      "title": "Lesson 1: ...",
      "objective": "What the student will understand",
      "keyConcepts": ["concept 1", "concept 2"],
      "explanation": "Clear 2-3 sentence beginner-friendly lesson body",
      "takeaway": "1-sentence memorable takeaway"
    }
  ],
  "simpleExplanation": "A plain-language explanation using an intuitive analogy.",
  "practiceQuestions": [
    {
      "id": "pq-1",
      "question": "Multiple-choice question grounded in the text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Short explanation of why the correct option is right"
    }
  ],
  "flashcards": [
    { "q": "Concise study question", "a": "Clear concise answer" }
  ]
}

Rules:
- Ground every fact strictly in the provided document text.
- Generate 3-4 summary bullets, 3 important topics, 2-3 structured lessons, 3 multiple-choice questions (with 3-4 options each and valid 0-based correctIndex), and 4 flashcards.

Document: "${fileName}" (${pageCount} pages)
Extracted Text:
"""
${text}
"""`;
}

function normalizeLearningPack(raw) {
  const safeArray = (val) => (Array.isArray(val) ? val : []);
  const summary = safeArray(raw?.summary).filter((s) => typeof s === 'string' && s.trim());
  const importantTopics = safeArray(raw?.importantTopics).map((t) => ({
    title: String(t?.title || 'Core Topic'),
    priority: String(t?.priority || 'Core Concept'),
    note: String(t?.note || ''),
  }));
  const structuredLessons = safeArray(raw?.structuredLessons).map((lesson, idx) => ({
    id: `lesson-${idx + 1}`,
    title: String(lesson?.title || `Lesson ${idx + 1}`),
    objective: String(lesson?.objective || ''),
    keyConcepts: safeArray(lesson?.keyConcepts).map(String),
    explanation: String(lesson?.explanation || ''),
    takeaway: String(lesson?.takeaway || ''),
  }));
  const practiceQuestions = safeArray(raw?.practiceQuestions).map((q, idx) => {
    const options = safeArray(q?.options).map(String);
    const maxIdx = Math.max(0, options.length - 1);
    const rawIdx = Number(q?.correctIndex);
    return {
      id: String(q?.id || `pq-${idx + 1}`),
      question: String(q?.question || ''),
      options,
      correctIndex: Number.isInteger(rawIdx) ? Math.min(maxIdx, Math.max(0, rawIdx)) : 0,
      explanation: String(q?.explanation || ''),
    };
  }).filter((q) => q.question && q.options.length >= 2);
  const flashcards = safeArray(raw?.flashcards)
    .map((c) => ({ q: String(c?.q || ''), a: String(c?.a || '') }))
    .filter((c) => c.q && c.a);

  return {
    summary,
    importantTopics,
    structuredLessons,
    simpleExplanation: String(raw?.simpleExplanation || ''),
    practiceQuestions,
    flashcards,
  };
}

export function createGeminiProvider({
  apiKey = process.env.GEMINI_API_KEY?.trim() || '',
  model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
} = {}) {
  const isConfigured = Boolean(apiKey);

  async function callGemini(body) {
    if (!isConfigured) {
      throw new AiServiceError(
        'Backend AI service is not activated yet. Add GEMINI_API_KEY in server/.env after reviewing API pricing and free-tier limits.',
        { status: 503, code: 'AI_NOT_CONFIGURED' },
      );
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);

    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      const timedOut = err?.name === 'AbortError';
      throw new AiServiceError(
        timedOut
          ? 'The AI service timed out. Please try again with a shorter excerpt.'
          : 'Unable to reach the AI provider service. Check network connectivity and try again.',
        { status: 503, code: 'PROVIDER_UNAVAILABLE' },
      );
    } finally {
      clearTimeout(timer);
    }

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const apiMsg = payload?.error?.message || '';
      const apiStatus = payload?.error?.status || '';

      if (response.status === 429 || apiStatus === 'RESOURCE_EXHAUSTED') {
        throw new AiServiceError(
          'AI provider quota or rate limit reached. Please wait a moment or check your Gemini API quota.',
          { status: 429, code: 'PROVIDER_QUOTA_EXCEEDED' },
        );
      }

      if (response.status === 401 || response.status === 403) {
        throw new AiServiceError(
          'Backend AI API key was rejected by the provider. Verify GEMINI_API_KEY in server/.env.',
          { status: 503, code: 'PROVIDER_AUTH_FAILED' },
        );
      }

      throw new AiServiceError(
        apiMsg || `AI provider returned status ${response.status}.`,
        { status: 503, code: 'PROVIDER_UNAVAILABLE' },
      );
    }

    const text =
      payload?.candidates?.[0]?.content?.parts
        ?.map((part) => part?.text || '')
        .join('')
        .trim() || '';

    if (!text) {
      throw new AiServiceError(
        'AI provider returned an empty response. Please try rephrasing or uploading clearer text.',
        { status: 503, code: 'EMPTY_AI_RESPONSE' },
      );
    }

    return text;
  }

  return {
    name: 'gemini',
    model,
    isConfigured,

    async synthesizeStudyPack({ fileName, pageCount, text }) {
      const rawText = await callGemini({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildSynthesizePrompt({ fileName, pageCount, text }) }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
        },
      });

      let parsed;
      try {
        const cleaned = rawText
          .replace(/^```json\s*/i, '')
          .replace(/```$/i, '')
          .trim();
        parsed = JSON.parse(cleaned);
      } catch {
        throw new AiServiceError(
          'AI response was not valid structured JSON. Please retry.',
          { status: 503, code: 'INVALID_AI_FORMAT' },
        );
      }

      return normalizeLearningPack(parsed);
    },

    async answerTutorQuestion({ question, documentContext, fileName, history }) {
      const systemInstruction = documentContext
        ? `You are LEARNVERSE AI Tutor. Help the student understand educational concepts clearly, concisely, and accurately. Prioritize grounding your explanation in the uploaded document "${fileName || 'Study PDF'}" when relevant.\n\nDocument Excerpt:\n"""\n${documentContext}\n"""`
        : 'You are LEARNVERSE AI Tutor. Answer educational questions clearly, step by step, in beginner-friendly language.';

      const contents = [
        ...history.map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.content }],
        })),
        {
          role: 'user',
          parts: [{ text: question }],
        },
      ];

      const reply = await callGemini({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 700,
        },
      });

      return { reply, model };
    },
  };
}
