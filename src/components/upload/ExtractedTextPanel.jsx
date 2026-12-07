import { useState } from 'react';
import { Icon } from '../Icons';

export function ExtractedTextPanel({ extractionResult }) {
  const [selectedPage, setSelectedPage] = useState('all');
  const [copied, setCopied] = useState(false);

  if (!extractionResult) {
    return (
      <section className="lv-card lv-extracted-empty" aria-label="Extracted PDF text review">
        <Icon name="library" size={24} />
        <h3>Extracted Text Review</h3>
        <p>
          Upload any readable PDF (or click <strong>Test with Sample PDF</strong>) to
          inspect the extracted text before generating study materials.
        </p>
      </section>
    );
  }

  const displayedText =
    selectedPage === 'all'
      ? extractionResult.text
      : extractionResult.pages.find(
          (page) => String(page.pageNumber) === selectedPage,
        )?.text || 'No readable text on this page.';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be blocked in some contexts; ignore silently.
    }
  };

  return (
    <section className="lv-card lv-extracted-panel" aria-label="Extracted PDF text review">
      <div className="lv-card-head">
        <div>
          <span className="lv-tag accent-cyan">PDF.js Output</span>
          <h2 className="lv-card-title lv-mt-sm">Extracted PDF Text</h2>
          <p className="lv-card-sub">
            {extractionResult.pageCount}{' '}
            {extractionResult.pageCount === 1 ? 'page' : 'pages'} ·{' '}
            {extractionResult.wordCount.toLocaleString()} words ·{' '}
            {extractionResult.characterCount.toLocaleString()} chars
          </p>
        </div>

        <div className="lv-extracted-controls">
          {extractionResult.pages.length > 1 && (
            <select
              className="lv-page-select"
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              aria-label="Filter extracted text by page"
            >
              <option value="all">All Pages ({extractionResult.pages.length})</option>
              {extractionResult.pages.map((p) => (
                <option key={p.pageNumber} value={String(p.pageNumber)}>
                  Page {p.pageNumber}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className="lv-btn lv-btn-ghost"
            onClick={handleCopy}
          >
            <Icon name={copied ? 'check' : 'library'} size={15} />
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
        </div>
      </div>

      <pre className="lv-extracted-text-box" tabIndex={0}>
        {displayedText}
      </pre>
    </section>
  );
}
