import { Icon } from '../Icons';

export function ComponentDetailsPanel({
  model,
  selectedPart,
  onSelectPart,
}) {
  return (
    <section className="lv-card lv-details-panel" aria-label="Component details">
      <div className="lv-card-head">
        <div>
          <span className={`lv-tag accent-${model.accent}`}>Component Inspector</span>
          <h2 className="lv-card-title lv-mt-sm">
            {selectedPart ? selectedPart.name : 'Select a 3D Component'}
          </h2>
        </div>
        {selectedPart && (
          <button
            type="button"
            className="lv-text-btn"
            onClick={() => onSelectPart(null)}
          >
            Show All
          </button>
        )}
      </div>

      <div className="lv-part-selector">
        <span className="lv-muted-label">Components in {model.title}:</span>
        <div className="lv-part-chips">
          {model.parts.map((part) => {
            const active = selectedPart?.id === part.id;
            return (
              <button
                key={part.id}
                type="button"
                className={`lv-part-chip ${active ? 'is-active' : ''}`}
                onClick={() => onSelectPart(part.id)}
              >
                <span
                  className="lv-part-swatch"
                  style={{ backgroundColor: part.color }}
                  aria-hidden="true"
                />
                <span>{part.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedPart ? (
        <div className="lv-part-breakdown">
          <div className="lv-detail-block">
            <h3>Description</h3>
            <p>{selectedPart.description}</p>
          </div>

          <div className="lv-detail-block">
            <h3>Primary Function</h3>
            <p>{selectedPart.functionText}</p>
          </div>

          <div className="lv-detail-block">
            <h3>Key Learning Facts</h3>
            <ul className="lv-facts-list">
              {selectedPart.facts.map((fact) => (
                <li key={fact}>
                  <Icon name="sparkles" size={14} />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="lv-part-empty">
          <Icon name="cube" size={24} />
          <p>
            Click any 3D shape in the viewer or choose a component chip above to
            inspect its description, function, and learning facts.
          </p>
        </div>
      )}
    </section>
  );
}
