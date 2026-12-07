// Reads only backend server URL — NEVER put AI provider API keys in VITE_* variables.
const AI_BASE_URL = (
  import.meta.env.VITE_AI_API_BASE_URL?.trim() ||
  import.meta.env.VITE_AI_API_ENDPOINT?.trim() ||
  ''
).replace(/\/+$/, '');

export class AiClientError extends Error {
  constructor(message, { status = 500, code = 'UNKNOWN_ERROR', retryAfterSeconds } = {}) {
    super(message);
    this.name = 'AiClientError';
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function buildSampleLearningPack({ fileName, pageCount, wordCount }) {
  return {
    isSampleResponse: true,
    sourceLabel: 'Sample Preview Mode (No AI Backend API Configured)',
    notice:
      'Sample response shown below: live backend AI is not connected yet. Your real PDF text above was extracted locally using PDF.js.',
    summary: [
      `Sample preview structured for "${fileName}" (${pageCount} ${pageCount === 1 ? 'page' : 'pages'}, ${wordCount.toLocaleString()} extracted words).`,
      'Core concepts are organized from foundational definitions into structured mini-lessons and active recall questions.',
      'Connect VITE_AI_API_BASE_URL and configure your backend AI provider key in server/.env to replace sample output with live AI synthesis.',
    ],
    importantTopics: [
      {
        title: 'Foundational Definitions & Core Principles',
        priority: 'High Priority',
        note: 'Sample topic placeholder — highlights key terminology and primary concepts.',
      },
      {
        title: 'Cause-and-Effect Relationships',
        priority: 'Core Concept',
        note: 'Sample topic placeholder — connects mechanisms across sections.',
      },
      {
        title: 'Applied Examples & Edge Cases',
        priority: 'Exam Focus',
        note: 'Sample topic placeholder — checks practical understanding and exceptions.',
      },
    ],
    structuredLessons: [
      {
        id: 'sample-lesson-1',
        title: 'Lesson 1: Core Concept Foundations (Sample)',
        objective: 'Identify the central thesis and key terminology in the uploaded material.',
        keyConcepts: ['Primary Terminology', 'System Overview'],
        explanation:
          'Sample lesson body: Start by separating high-level concepts from supporting formulas so you can map how each idea fits into the broader chapter.',
        takeaway: 'Understanding definitions first makes problem-solving much faster.',
      },
      {
        id: 'sample-lesson-2',
        title: 'Lesson 2: Mechanism & Application (Sample)',
        objective: 'Connect cause-and-effect steps to real examples.',
        keyConcepts: ['Step-by-Step Flow', 'Active Recall'],
        explanation:
          'Sample lesson body: Once the core terms are clear, trace how inputs transform into outputs and verify your intuition with flashcards.',
        takeaway: 'Self-testing with explanations reveals blind spots early.',
      },
    ],
    simpleExplanation:
      'Sample explanation: Think of complex lecture notes like a multi-story building. First, anchor the main foundation idea in plain language, then connect each supporting mechanism step by step so nothing feels memorized out of context.',
    practiceQuestions: [
      {
        id: 'pq-1',
        question:
          'Sample Question 1: Why is reviewing structured lessons before solving practice problems effective?',
        options: [
          'It builds mental hooks so new examples attach to clear definitions',
          'It removes the need to understand underlying mechanisms',
          'It skips reading the source material entirely',
        ],
        correctIndex: 0,
        explanation:
          'Sample explanation: Anchoring core terms first reduces cognitive load when tackling applied questions.',
      },
      {
        id: 'pq-2',
        question:
          'Sample Question 2: Where must AI provider API keys live in LEARNVERSE?',
        options: [
          'Inside frontend React components',
          'In public Vite browser bundles',
          'Strictly on the secure backend server environment (server/.env)',
        ],
        correctIndex: 2,
        explanation:
          'Sample explanation: Frontend code is visible in the browser, so secret API keys must stay strictly on a secure backend.',
      },
    ],
    flashcards: [
      {
        q: 'Sample Flashcard 1: What happens locally in your browser before any AI API call?',
        a: 'PDF.js validates the PDF signature, reads each page locally, and extracts readable text for your review.',
      },
      {
        q: 'Sample Flashcard 2: How does LEARNVERSE handle unavailable AI backend or missing keys?',
        a: 'It returns clear status messages for 503/429 errors and offers clearly labelled Sample Preview output instead of pretending it is live AI.',
      },
      {
        q: 'Sample Flashcard 3: Where are rate limits and API keys enforced?',
        a: 'On the secure Node backend server (server/rateLimiter.mjs and server/.env), never in frontend code.',
      },
    ],
  };
}

function buildSynthesizeUrl() {
  if (!AI_BASE_URL) return '';
  return AI_BASE_URL.endsWith('/synthesize')
    ? AI_BASE_URL
    : `${AI_BASE_URL}/api/ai/synthesize`;
}

function buildTutorUrl() {
  if (!AI_BASE_URL) return '';
  if (AI_BASE_URL.endsWith('/synthesize')) {
    return AI_BASE_URL.replace(/\/synthesize$/, '/tutor');
  }
  return `${AI_BASE_URL}/api/ai/tutor`;
}

function buildHealthUrl() {
  if (!AI_BASE_URL) return '';
  if (AI_BASE_URL.endsWith('/synthesize')) {
    return AI_BASE_URL.replace(/\/synthesize$/, '/health');
  }
  return `${AI_BASE_URL}/api/ai/health`;
}

async function postJsonWithFriendlyErrors(url, body) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiClientError(
      'Unable to reach the LEARNVERSE AI backend server. Make sure the backend is running or switch to Sample Preview Mode.',
      { status: 503, code: 'NETWORK_ERROR' },
    );
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AiClientError(
      payload.message || `AI service responded with status ${response.status}.`,
      {
        status: response.status,
        code: payload.code || (response.status === 429 ? 'RATE_LIMIT_EXCEEDED' : 'PROVIDER_UNAVAILABLE'),
        retryAfterSeconds: payload.retryAfterSeconds,
      },
    );
  }

  return payload;
}

export const learningAiService = {
  isBackendConfigured: Boolean(AI_BASE_URL),
  baseUrl: AI_BASE_URL,

  async checkHealth() {
    const url = buildHealthUrl();
    if (!url) {
      return { ok: false, configured: false, reachable: false };
    }
    try {
      const res = await fetch(url);
      if (!res.ok) return { ok: false, configured: false, reachable: true };
      const data = await res.json();
      return { ...data, reachable: true };
    } catch {
      return { ok: false, configured: false, reachable: false };
    }
  },

  async generateLearningPack({ fileName, pageCount, wordCount, extractedText }) {
    const url = buildSynthesizeUrl();
    if (!url) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return buildSampleLearningPack({ fileName, pageCount, wordCount });
    }

    const payload = await postJsonWithFriendlyErrors(url, {
      fileName,
      pageCount,
      wordCount,
      text: extractedText,
    });

    return {
      isSampleResponse: false,
      sourceLabel: `Live AI Synthesis (${payload.provider || 'Backend AI'})`,
      notice: '',
      quota: payload.quota || null,
      summary: Array.isArray(payload.summary) ? payload.summary : [],
      importantTopics: Array.isArray(payload.importantTopics)
        ? payload.importantTopics
        : [],
      structuredLessons: Array.isArray(payload.structuredLessons)
        ? payload.structuredLessons
        : [],
      simpleExplanation: payload.simpleExplanation || '',
      practiceQuestions: Array.isArray(payload.practiceQuestions)
        ? payload.practiceQuestions
        : [],
      flashcards: Array.isArray(payload.flashcards) ? payload.flashcards : [],
    };
  },

  async askTutor({ question, documentContext, fileName, history }) {
    const url = buildTutorUrl();
    if (!url) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return {
        isSampleResponse: true,
        reply: documentContext
          ? `Sample Tutor Preview (No AI Backend Configured): I received your question ("${question}") alongside extracted text from "${fileName || 'your PDF'}". To receive real AI tutoring answers, start the backend AI server (npm run server), add your API key to server/.env, and set VITE_AI_API_BASE_URL.`
          : `Sample Tutor Preview (No AI Backend Configured): I received your question ("${question}"). Upload a PDF or configure your secure backend AI server (VITE_AI_API_BASE_URL) to unlock live AI tutoring.`,
      };
    }

    const payload = await postJsonWithFriendlyErrors(url, {
      question,
      documentContext,
      fileName,
      history,
    });

    return {
      isSampleResponse: false,
      reply: payload.reply || '',
      model: payload.model || '',
      quota: payload.quota || null,
    };
  },
};
