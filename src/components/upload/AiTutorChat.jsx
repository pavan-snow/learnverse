import { useState } from 'react';
import { learningAiService } from '../../services/learningAiService';
import { Icon } from '../Icons';

const STARTER_PROMPTS = [
  'Explain the core concept in plain language',
  'Create a quick 3-step study checklist',
  'Give me a real-world analogy for this topic',
];

const MAX_QUESTION_CHARS = 1000;

export function AiTutorChat({ documentContext, fileName }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendQuestion = async (rawQuestion) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) {
      setError('Please enter an educational question before sending.');
      return;
    }
    if (trimmed.length > MAX_QUESTION_CHARS) {
      setError(`Questions must be ${MAX_QUESTION_CHARS} characters or fewer.`);
      return;
    }

    setError('');
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await learningAiService.askTutor({
        question: trimmed,
        documentContext,
        fileName,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          isSample: Boolean(response.isSampleResponse),
        },
      ]);
    } catch (err) {
      setError(
        err?.message ||
          'AI Tutor is temporarily unavailable. Please try again shortly.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendQuestion(input);
  };

  return (
    <section className="lv-card lv-tutor-card" aria-label="AI Tutor Chat">
      <div className="lv-card-head">
        <div>
          <div className="lv-r3f-badges">
            <span className="lv-tag accent-purple">
              {learningAiService.isBackendConfigured
                ? 'Backend AI Tutor'
                : 'Sample Tutor Preview'}
            </span>
            {fileName && (
              <span className="lv-tag accent-cyan">Grounded: {fileName}</span>
            )}
          </div>
          <h2 className="lv-card-title lv-mt-sm">AI Learning Tutor</h2>
          <p className="lv-card-sub">
            Ask educational questions about your uploaded PDF or any STEM topic
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            className="lv-text-btn"
            onClick={() => {
              setMessages([]);
              setError('');
            }}
          >
            Clear Chat
          </button>
        )}
      </div>

      <div className="lv-tutor-starters">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="lv-filter-chip"
            disabled={loading}
            onClick={() => sendQuestion(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="lv-tutor-thread" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="lv-tutor-empty">
            <Icon name="sparkles" size={22} />
            <p>
              Ask a question below or pick a starter prompt.{' '}
              {documentContext
                ? 'Your uploaded PDF text will be used as study context.'
                : 'Upload a PDF above for document-grounded answers, or ask a general study question.'}
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <article
              key={msg.id}
              className={`lv-chat-bubble ${msg.role === 'user' ? 'is-user' : 'is-assistant'}`}
            >
              <div className="lv-chat-meta">
                <strong>
                  {msg.role === 'user' ? 'You' : 'LEARNVERSE Tutor'}
                </strong>
                {msg.isSample && (
                  <span className="lv-tag accent-purple">Sample Preview</span>
                )}
              </div>
              <p>{msg.content}</p>
            </article>
          ))
        )}

        {loading && (
          <div className="lv-chat-bubble is-assistant is-loading">
            <span className="lv-spinner" aria-hidden="true" />
            <span>Thinking through your question...</span>
          </div>
        )}
      </div>

      {error && (
        <div className="lv-status-banner is-error" role="alert">
          <Icon name="close" size={16} />
          <div>
            <strong>Tutor Request Error</strong>
            <span>{error}</span>
          </div>
        </div>
      )}

      <form className="lv-tutor-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="lv-input"
          placeholder="Ask an educational question (e.g., Why do skip connections help?)"
          value={input}
          maxLength={MAX_QUESTION_CHARS}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError('');
          }}
          disabled={loading}
          aria-label="Ask the AI Learning Tutor"
        />
        <button
          type="submit"
          className="lv-btn lv-btn-primary"
          disabled={loading}
        >
          <span>{loading ? 'Sending...' : 'Ask Tutor'}</span>
          <Icon name="arrow-right" size={15} />
        </button>
      </form>
    </section>
  );
}
