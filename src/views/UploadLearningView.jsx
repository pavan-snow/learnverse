import { useEffect, useState } from 'react';
import { Icon } from '../components/Icons';
import { AiTutorChat } from '../components/upload/AiTutorChat';
import { ExtractedTextPanel } from '../components/upload/ExtractedTextPanel';
import { LearningPackSections } from '../components/upload/LearningPackSections';
import { PdfUploadPanel } from '../components/upload/PdfUploadPanel';
import {
  buildSampleLearningPack,
  learningAiService,
} from '../services/learningAiService';
import { supabaseDataService } from '../services/supabaseDataService';
import {
  createSamplePdfFile,
  extractTextFromPdf,
} from '../utils/pdfExtractor';

export function UploadLearningView({ user }) {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [progressText, setProgressText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [aiError, setAiError] = useState(null); // { code, message }
  const [extractionResult, setExtractionResult] = useState(null);
  const [learningPack, setLearningPack] = useState(null);
  const [packLoading, setPackLoading] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [savedMaterials, setSavedMaterials] = useState(() =>
    supabaseDataService.loadSavedMaterialsLocal(user),
  );

  useEffect(() => {
    let active = true;
    if (user?.provider !== 'supabase') return undefined;
    supabaseDataService.fetchSavedMaterials(user).then((rows) => {
      if (active && Array.isArray(rows)) {
        setSavedMaterials(rows);
      }
    });
    return () => {
      active = false;
    };
  }, [user]);

  const processPdfFile = async (file) => {
    setStatus('loading');
    setProgressText('Validating PDF file...');
    setErrorMessage('');
    setAiError(null);
    setSavedNotice('');
    setExtractionResult(null);
    setLearningPack(null);

    try {
      const extracted = await extractTextFromPdf(file, ({ currentPage, totalPages }) => {
        setProgressText(`Extracting readable text: page ${currentPage} of ${totalPages}...`);
      });

      setExtractionResult(extracted);
      setStatus('success');

      setPackLoading(true);
      try {
        const pack = await learningAiService.generateLearningPack({
          fileName: extracted.fileName,
          pageCount: extracted.pageCount,
          wordCount: extracted.wordCount,
          extractedText: extracted.text,
        });
        setLearningPack(pack);

        const persisted = await supabaseDataService.saveLearningMaterialAndSummary(
          user,
          extracted,
          pack,
        );
        setSavedMaterials(supabaseDataService.loadSavedMaterialsLocal(user));
        setSavedNotice(
          persisted.savedToSupabase
            ? 'Saved material & summary privately to your Supabase account.'
            : 'Saved material & summary locally in your student session.',
        );
      } catch (err) {
        setAiError({
          code: err?.code || 'PROVIDER_UNAVAILABLE',
          message:
            err?.message ||
            'PDF text was extracted, but the AI backend service is unavailable.',
        });
      } finally {
        setPackLoading(false);
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err?.message || 'Failed to read the selected PDF file.');
    } finally {
      setProgressText('');
    }
  };

  const handleUseSamplePdf = () => {
    const sampleFile = createSamplePdfFile();
    processPdfFile(sampleFile);
  };

  const handleUseSampleFallback = () => {
    if (!extractionResult) return;
    setAiError(null);
    const fallbackPack = buildSampleLearningPack({
      fileName: extractionResult.fileName,
      pageCount: extractionResult.pageCount,
      wordCount: extractionResult.wordCount,
    });
    setLearningPack(fallbackPack);
  };

  const handleReset = () => {
    setStatus('idle');
    setProgressText('');
    setErrorMessage('');
    setAiError(null);
    setSavedNotice('');
    setExtractionResult(null);
    setLearningPack(null);
    setPackLoading(false);
  };

  const handleLoadSavedMaterial = (item) => {
    setErrorMessage('');
    setAiError(null);
    setStatus('success');
    setExtractionResult({
      fileName: item.fileName,
      fileSize: item.fileSize,
      pageCount: item.pageCount,
      pages: [{ pageNumber: 1, text: item.extractedText }],
      text: item.extractedText,
      wordCount: item.wordCount,
      characterCount: item.extractedText.length,
    });
    if (item.summary) {
      setLearningPack({
        isSampleResponse: Boolean(item.summary.isSamplePreview),
        sourceLabel: item.summary.isSamplePreview
          ? 'Saved Sample Preview Mode'
          : 'Saved AI Synthesis',
        notice: item.summary.isSamplePreview
          ? 'Loaded from your saved study materials (generated in Sample Preview Mode).'
          : '',
        summary: item.summary.summaryPoints || [],
        importantTopics: item.summary.importantTopics || [],
        structuredLessons: item.summary.structuredLessons || [],
        simpleExplanation: item.summary.simpleExplanation || '',
        practiceQuestions: item.summary.practiceQuestions || [],
        flashcards: item.summary.flashcards || [],
      });
    }
    setSavedNotice('Loaded saved material from your student records.');
  };

  return (
    <div className="lv-view-stack">
      <div className="lv-pdf-top-grid">
        <PdfUploadPanel
          status={status}
          progressText={progressText}
          errorMessage={errorMessage}
          extractionResult={extractionResult}
          isBackendConfigured={learningAiService.isBackendConfigured}
          onSelectFile={processPdfFile}
          onUseSamplePdf={handleUseSamplePdf}
          onReset={handleReset}
        />

        <ExtractedTextPanel extractionResult={extractionResult} />
      </div>

      {savedNotice && (
        <div className="lv-status-banner is-success" role="status">
          <Icon name="check" size={17} />
          <div>
            <strong>Student Record Synced</strong>
            <span>{savedNotice}</span>
          </div>
        </div>
      )}

      {aiError && (
        <div className="lv-ai-error-card" role="alert">
          <div className="lv-status-banner is-error">
            <Icon name="close" size={18} />
            <div>
              <strong>
                {aiError.code === 'RATE_LIMIT_EXCEEDED' ||
                aiError.code === 'DAILY_QUOTA_EXCEEDED' ||
                aiError.code === 'PROVIDER_QUOTA_EXCEEDED'
                  ? 'AI Quota / Rate Limit Reached'
                  : 'AI Service Unavailable'}
              </strong>
              <span>{aiError.message}</span>
            </div>
          </div>
          {extractionResult && (
            <button
              type="button"
              className="lv-btn lv-btn-secondary"
              onClick={handleUseSampleFallback}
            >
              <Icon name="sparkles" size={15} />
              <span>Load Sample Preview Instead</span>
            </button>
          )}
        </div>
      )}

      <LearningPackSections
        key={extractionResult?.fileName || 'empty'}
        learningPack={learningPack}
        isLoading={packLoading}
      />

      <AiTutorChat
        documentContext={extractionResult?.text || ''}
        fileName={extractionResult?.fileName || ''}
      />

      {savedMaterials.length > 0 && (
        <section className="lv-card" aria-label="Saved learning materials">
          <div className="lv-card-head">
            <div>
              <h2 className="lv-card-title">Your Saved PDF Materials</h2>
              <p className="lv-card-sub">
                Private to {user?.name} ({user?.provider === 'supabase' ? 'Supabase RLS' : 'Local Student Storage'})
              </p>
            </div>
            <span className="lv-tag accent-blue">{savedMaterials.length} Saved</span>
          </div>
          <ul className="lv-simple-list">
            {savedMaterials.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="lv-simple-row"
                  onClick={() => handleLoadSavedMaterial(item)}
                >
                  <div>
                    <strong>{item.fileName}</strong>
                    <span>
                      {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {item.wordCount} words
                    </span>
                  </div>
                  <Icon name="arrow-right" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
