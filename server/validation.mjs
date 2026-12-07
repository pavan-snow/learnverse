export const MAX_DOCUMENT_CHARS = 30000;
export const MIN_DOCUMENT_CHARS = 20;
export const MAX_CHAT_MESSAGE_CHARS = 1000;
export const MAX_CHAT_HISTORY_ITEMS = 12;

export function validateSynthesizeInput(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Request body must be a JSON object.' };
  }

  const fileName = typeof body.fileName === 'string' ? body.fileName.trim() : '';
  const text = typeof body.text === 'string' ? body.text.trim() : '';

  if (!text) {
    return { valid: false, message: 'Extracted PDF text is required.' };
  }
  if (text.length < MIN_DOCUMENT_CHARS) {
    return {
      valid: false,
      message: `PDF text is too short (${text.length} characters). Provide at least ${MIN_DOCUMENT_CHARS} readable characters.`,
    };
  }
  if (text.length > MAX_DOCUMENT_CHARS) {
    return {
      valid: false,
      message: `PDF text exceeds the ${MAX_DOCUMENT_CHARS.toLocaleString()}-character safety limit. Please upload a shorter excerpt or fewer pages.`,
    };
  }

  return {
    valid: true,
    data: {
      fileName: fileName.slice(0, 180) || 'Uploaded Document.pdf',
      pageCount: Number.isFinite(body.pageCount) ? Math.max(1, Math.min(500, Math.round(body.pageCount))) : 1,
      text,
    },
  };
}

export function validateTutorInput(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Request body must be a JSON object.' };
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  const documentContext =
    typeof body.documentContext === 'string'
      ? body.documentContext.trim().slice(0, 12000)
      : '';
  const fileName =
    typeof body.fileName === 'string' ? body.fileName.trim().slice(0, 180) : '';

  if (!question) {
    return { valid: false, message: 'Please enter an educational question.' };
  }
  if (question.length > MAX_CHAT_MESSAGE_CHARS) {
    return {
      valid: false,
      message: `Question must be ${MAX_CHAT_MESSAGE_CHARS} characters or fewer.`,
    };
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history = rawHistory
    .slice(-MAX_CHAT_HISTORY_ITEMS)
    .filter(
      (msg) =>
        msg &&
        (msg.role === 'user' || msg.role === 'assistant') &&
        typeof msg.content === 'string' &&
        msg.content.trim().length > 0,
    )
    .map((msg) => ({
      role: msg.role,
      content: msg.content.trim().slice(0, MAX_CHAT_MESSAGE_CHARS),
    }));

  return {
    valid: true,
    data: {
      question,
      documentContext,
      fileName,
      history,
    },
  };
}
