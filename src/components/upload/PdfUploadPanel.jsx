import { useRef, useState } from 'react';
import { Icon } from '../Icons';
import { formatFileSize } from '../../utils/pdfExtractor';

export function PdfUploadPanel({
  status,
  progressText,
  errorMessage,
  extractionResult,
  isBackendConfigured,
  onSelectFile,
  onUseSamplePdf,
  onReset,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const isLoading = status === 'loading';

  const handleFileInput = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (isLoading) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <section
      className={`lv-card lv-pdf-dropzone ${isDragging ? 'is-dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      aria-label="PDF upload interface"
    >
      <div className="lv-dropzone-head">
        <div className="lv-dropzone-icon">
          <Icon name="upload" size={26} />
        </div>
        <div>
          <div className="lv-r3f-badges">
            <span className="lv-tag accent-purple">PDF.js Local Extraction</span>
            <span className="lv-tag accent-blue">
              {isBackendConfigured ? 'Backend AI Connected' : 'Sample Output Mode'}
            </span>
          </div>
          <h2 className="lv-stage-title">Upload Study PDF</h2>
          <p className="lv-card-sub">
            Drag and drop a PDF here or select a file from your device (PDF only · Max 10 MB).
          </p>
        </div>
      </div>

      <div className="lv-upload-actions-row">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileInput}
          hidden
          aria-label="Choose a PDF file"
        />
        <button
          type="button"
          className="lv-btn lv-btn-primary"
          onClick={() => inputRef.current?.click()}
          disabled={isLoading}
        >
          <Icon name="upload" size={16} />
          <span>{isLoading ? 'Processing PDF...' : 'Select PDF File'}</span>
        </button>

        <button
          type="button"
          className="lv-btn lv-btn-secondary"
          onClick={onUseSamplePdf}
          disabled={isLoading}
        >
          <Icon name="sparkles" size={16} />
          <span>Test with Sample PDF</span>
        </button>

        {(extractionResult || errorMessage) && (
          <button
            type="button"
            className="lv-btn lv-btn-ghost"
            onClick={onReset}
            disabled={isLoading}
          >
            <Icon name="close" size={15} />
            <span>Clear</span>
          </button>
        )}
      </div>

      {status === 'loading' && (
        <div className="lv-status-banner is-loading" role="status" aria-live="polite">
          <span className="lv-spinner" aria-hidden="true" />
          <div>
            <strong>Extracting readable text...</strong>
            <span>{progressText || 'Reading PDF pages with PDF.js'}</span>
          </div>
        </div>
      )}

      {status === 'error' && errorMessage && (
        <div className="lv-status-banner is-error" role="alert">
          <Icon name="close" size={18} />
          <div>
            <strong>Could not process PDF</strong>
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      {status === 'success' && extractionResult && (
        <div className="lv-status-banner is-success" role="status">
          <Icon name="check" size={18} />
          <div>
            <strong>
              Extracted {extractionResult.fileName} (
              {formatFileSize(extractionResult.fileSize)})
            </strong>
            <span>
              {extractionResult.pageCount}{' '}
              {extractionResult.pageCount === 1 ? 'page' : 'pages'} ·{' '}
              {extractionResult.wordCount.toLocaleString()} words ready for review
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
