import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validatePdfFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select a PDF file to continue.' };
  }

  const name = (file.name || '').toLowerCase();
  const isPdfMime = file.type === 'application/pdf';
  const isPdfExt = name.endsWith('.pdf');

  if (!isPdfMime && !isPdfExt) {
    return {
      valid: false,
      error: `Unsupported file "${file.name}". Please upload a valid .pdf document.`,
    };
  }

  if (file.type && file.type !== 'application/pdf') {
    return {
      valid: false,
      error: `Invalid file type (${file.type}). Only PDF documents are accepted.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected PDF file is empty (0 bytes). Please choose another file.',
    };
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the 10 MB maximum limit.`,
    };
  }

  return { valid: true, error: '' };
}

function reconstructPageLines(items) {
  if (!Array.isArray(items) || items.length === 0) return '';

  const lines = [];
  let currentLine = [];
  let lastY = null;

  for (const item of items) {
    if (!item || typeof item.str !== 'string') continue;
    const text = item.str;
    const y = Array.isArray(item.transform) ? item.transform[5] : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      const joined = currentLine.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) lines.push(joined);
      currentLine = [];
    }

    if (text.trim()) {
      currentLine.push(text.trim());
    }
    if (y !== null) {
      lastY = y;
    }
  }

  const tail = currentLine.join(' ').replace(/\s+/g, ' ').trim();
  if (tail) lines.push(tail);

  return lines.join('\n');
}

export async function extractTextFromPdf(file, onProgress) {
  const validation = validatePdfFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const arrayBuffer = await file.arrayBuffer();
  const headerBytes = new Uint8Array(arrayBuffer.slice(0, 5));
  const headerText = String.fromCharCode(...headerBytes);

  if (headerText !== '%PDF-') {
    throw new Error(
      'This file does not appear to be a valid PDF binary (%PDF- signature missing).',
    );
  }

  let loadingTask;
  let pdfDocument;
  try {
    loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    pdfDocument = await loadingTask.promise;
  } catch (err) {
    throw new Error(
      err?.message?.includes('Password')
        ? 'Password-protected PDFs cannot be extracted in the browser. Please upload an unlocked PDF.'
        : 'Unable to parse this PDF file. It may be corrupted or unsupported.',
    );
  }

  const totalPages = pdfDocument.numPages;
  const pages = [];

  try {
    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
      onProgress?.({ currentPage: pageNumber, totalPages });
      const page = await pdfDocument.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const pageText = reconstructPageLines(textContent.items);
      pages.push({
        pageNumber,
        text: pageText,
      });
    }
  } finally {
    if (typeof pdfDocument?.cleanup === 'function') {
      await pdfDocument.cleanup();
    }
    if (typeof loadingTask?.destroy === 'function') {
      await loadingTask.destroy();
    }
  }

  const combinedText = pages
    .map((p) => (p.text ? `--- Page ${p.pageNumber} ---\n${p.text}` : ''))
    .filter(Boolean)
    .join('\n\n');

  if (!combinedText.trim()) {
    throw new Error(
      'No readable text was found in this PDF. It may be a scanned image-only document.',
    );
  }

  const words = combinedText.trim().split(/\s+/).filter(Boolean);

  return {
    fileName: file.name,
    fileSize: file.size,
    pageCount: totalPages,
    pages,
    text: combinedText,
    wordCount: words.length,
    characterCount: combinedText.length,
  };
}

export function createSamplePdfFile() {
  const lines = [
    'LEARNVERSE Study Sample: Neural Networks & Attention',
    '1. Neural networks learn hierarchical representations through layered weights.',
    '2. Backpropagation uses the chain rule to compute gradients from output loss.',
    '3. Residual skip connections help prevent vanishing gradients in deep models.',
    '4. Self-attention compares Query and Key vectors to weight relevant context.',
    '5. Layer Normalization stabilizes feature distributions across hidden units.',
  ];

  const streamContent = [
    'BT',
    '/F1 12 Tf',
    '48 740 Td',
    '18 TL',
    ...lines.map((line, index) => {
      const safe = line.replace(/[()\\]/g, '\\$&');
      return index === 0 ? `(${safe}) Tj` : `T* (${safe}) Tj`;
    }),
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const bytes = new TextEncoder().encode(pdf);
  return new File([bytes], 'LEARNVERSE_Neural_Attention_Sample.pdf', {
    type: 'application/pdf',
  });
}
