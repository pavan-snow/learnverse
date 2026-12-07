import { useEffect, useState } from 'react';
import { Icon } from '../components/Icons';
import { ProgressCard } from '../components/ProgressCard';
import {
  CONCEPT_MODELS_3D,
  EXPLORER_CATEGORIES,
} from '../data/concepts3dData';
import { PROGRESS_TRACKS } from '../data/mockData';
import { supabaseDataService } from '../services/supabaseDataService';

export function StudyLibraryView({ user, onNavigate }) {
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

  return (
    <div className="lv-view-stack">
      <section aria-label="Enrolled learning tracks">
        <div className="lv-section-head">
          <div>
            <h2 className="lv-section-title">Enrolled Learning Tracks</h2>
            <p className="lv-section-sub">Your structured multi-module study paths</p>
          </div>
        </div>
        <div className="lv-library-tracks">
          {PROGRESS_TRACKS.map((track) => (
            <ProgressCard
              key={track.id}
              track={track}
              onContinue={onNavigate}
            />
          ))}
        </div>
      </section>

      <div className="lv-lower-grid">
        <section className="lv-card">
          <div className="lv-card-head">
            <div>
              <h2 className="lv-card-title">Saved 3D Models</h2>
              <p className="lv-card-sub">Interactive scenes from 3D Concept Explorer</p>
            </div>
            <button
              type="button"
              className="lv-text-btn"
              onClick={() => onNavigate('concept-explorer')}
            >
              Open Explorer
            </button>
          </div>

          <ul className="lv-simple-list">
            {CONCEPT_MODELS_3D.map((model) => {
              const cat = EXPLORER_CATEGORIES.find((c) => c.id === model.categoryId);
              return (
                <li key={model.id}>
                  <button
                    type="button"
                    className="lv-simple-row"
                    onClick={() => onNavigate('concept-explorer')}
                  >
                    <div>
                      <strong>{model.title}</strong>
                      <span>{cat?.label} · {model.parts.length} selectable parts</span>
                    </div>
                    <Icon name="arrow-right" size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="lv-card">
          <div className="lv-card-head">
            <div>
              <h2 className="lv-card-title">Your Uploaded PDF Study Packs</h2>
              <p className="lv-card-sub">
                {savedMaterials.length > 0
                  ? 'Private study materials extracted via Upload-to-Learning AI'
                  : 'Upload a PDF in Upload-to-Learning AI to save study packs here'}
              </p>
            </div>
            <button
              type="button"
              className="lv-text-btn"
              onClick={() => onNavigate('upload-learning')}
            >
              Open Studio
            </button>
          </div>

          {savedMaterials.length === 0 ? (
            <div className="lv-history-empty">
              <Icon name="upload" size={22} />
              <p>No saved PDF study materials yet for your account.</p>
            </div>
          ) : (
            <ul className="lv-simple-list">
              {savedMaterials.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="lv-simple-row"
                    onClick={() => onNavigate('upload-learning')}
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
          )}
        </section>
      </div>
    </div>
  );
}
