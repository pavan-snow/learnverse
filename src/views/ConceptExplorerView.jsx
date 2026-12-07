import { useState } from 'react';
import { Icon } from '../components/Icons';
import { CategoryPanel } from '../components/explorer/CategoryPanel';
import { ComponentDetailsPanel } from '../components/explorer/ComponentDetailsPanel';
import { ConceptScene } from '../components/explorer/ConceptScene';
import { InstructionPanel } from '../components/explorer/InstructionPanel';
import {
  CONCEPT_MODELS_3D,
  EXPLORER_CATEGORIES,
} from '../data/concepts3dData';

export function ConceptExplorerView({ onNavigate }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    EXPLORER_CATEGORIES[0].id,
  );
  const [selectedModelId, setSelectedModelId] = useState(
    CONCEPT_MODELS_3D[0].id,
  );
  const [selectedPartId, setSelectedPartId] = useState(
    CONCEPT_MODELS_3D[0].parts[0].id,
  );
  const [autoAnimate, setAutoAnimate] = useState(true);
  const [cameraCommand, setCameraCommand] = useState(null);

  const modelsInCategory = CONCEPT_MODELS_3D.filter(
    (model) => model.categoryId === selectedCategoryId,
  );

  const activeModel =
    modelsInCategory.find((model) => model.id === selectedModelId) ||
    modelsInCategory[0] ||
    CONCEPT_MODELS_3D[0];

  const selectedPart =
    activeModel.parts.find((part) => part.id === selectedPartId) || null;

  const activeCategory = EXPLORER_CATEGORIES.find(
    (cat) => cat.id === activeModel.categoryId,
  );

  const handleSelectCategory = (categoryId) => {
    setSelectedCategoryId(categoryId);
    const firstModel =
      CONCEPT_MODELS_3D.find((model) => model.categoryId === categoryId) ||
      CONCEPT_MODELS_3D[0];
    setSelectedModelId(firstModel.id);
    setSelectedPartId(firstModel.parts[0]?.id || null);
    setCameraCommand({ type: 'reset', nonce: Date.now() });
  };

  const handleSelectModel = (modelId) => {
    const model = CONCEPT_MODELS_3D.find((item) => item.id === modelId);
    if (!model) return;
    setSelectedModelId(model.id);
    setSelectedPartId(model.parts[0]?.id || null);
    setCameraCommand({ type: 'reset', nonce: Date.now() });
  };

  const issueCameraCommand = (type) => {
    setCameraCommand({ type, nonce: Date.now() + Math.random() });
  };

  return (
    <div className="lv-view-stack">
      <InstructionPanel />

      <div className="lv-r3f-explorer-layout">
        <div className="lv-r3f-left-col">
          <CategoryPanel
            categories={EXPLORER_CATEGORIES}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={handleSelectCategory}
            modelsInCategory={modelsInCategory}
            selectedModelId={activeModel.id}
            onSelectModel={handleSelectModel}
          />

          <ComponentDetailsPanel
            model={activeModel}
            selectedPart={selectedPart}
            onSelectPart={setSelectedPartId}
          />
        </div>

        <section className="lv-card lv-r3f-viewer-card" aria-label="Interactive 3D learning viewer">
          <div className="lv-r3f-viewer-head">
            <div>
              <div className="lv-r3f-badges">
                <span className={`lv-tag accent-${activeModel.accent}`}>
                  {activeCategory?.label}
                </span>
                <span className="lv-tag accent-cyan">Three.js · React Three Fiber</span>
              </div>
              <h2 className="lv-stage-title">{activeModel.title}</h2>
              <p className="lv-card-sub">{activeModel.overview}</p>
            </div>

            <button
              type="button"
              className="lv-btn lv-btn-secondary"
              onClick={() => onNavigate('challenges')}
            >
              <Icon name="trophy" size={16} />
              <span>Practice Quiz</span>
            </button>
          </div>

          <div className="lv-r3f-canvas-wrap">
            <ConceptScene
              model={activeModel}
              selectedPartId={selectedPartId}
              autoAnimate={autoAnimate}
              cameraCommand={cameraCommand}
              onSelectPart={setSelectedPartId}
            />

            <div className="lv-canvas-overlay-badge">
              {selectedPart ? (
                <span>
                  Selected: <strong>{selectedPart.name}</strong>
                </span>
              ) : (
                <span>Click any 3D component to inspect</span>
              )}
            </div>
          </div>

          <div className="lv-camera-toolbar" role="toolbar" aria-label="3D camera controls">
            <div className="lv-camera-group">
              <button
                type="button"
                className="lv-btn lv-btn-ghost"
                onClick={() => issueCameraCommand('rotateLeft')}
                aria-label="Rotate camera left"
              >
                <Icon name="rotate-left" size={15} />
                <span>Rotate Left</span>
              </button>
              <button
                type="button"
                className="lv-btn lv-btn-ghost"
                onClick={() => issueCameraCommand('rotateRight')}
                aria-label="Rotate camera right"
              >
                <Icon name="rotate" size={15} />
                <span>Rotate Right</span>
              </button>
            </div>

            <div className="lv-camera-group">
              <button
                type="button"
                className="lv-btn lv-btn-ghost"
                onClick={() => issueCameraCommand('zoomIn')}
                aria-label="Zoom in"
              >
                <Icon name="plus" size={15} />
                <span>Zoom In</span>
              </button>
              <button
                type="button"
                className="lv-btn lv-btn-ghost"
                onClick={() => issueCameraCommand('zoomOut')}
                aria-label="Zoom out"
              >
                <Icon name="minus" size={15} />
                <span>Zoom Out</span>
              </button>
            </div>

            <div className="lv-camera-group">
              <button
                type="button"
                className="lv-btn lv-btn-ghost"
                onClick={() => setAutoAnimate((prev) => !prev)}
                aria-pressed={autoAnimate}
              >
                <Icon name={autoAnimate ? 'pause' : 'play'} size={15} />
                <span>{autoAnimate ? 'Pause Motion' : 'Resume Motion'}</span>
              </button>
              <button
                type="button"
                className="lv-btn lv-btn-secondary"
                onClick={() => issueCameraCommand('reset')}
              >
                <Icon name="rotate" size={15} />
                <span>Reset Camera</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
