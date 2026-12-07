import { Icon } from '../Icons';

export function CategoryPanel({
  categories,
  selectedCategoryId,
  onSelectCategory,
  modelsInCategory,
  selectedModelId,
  onSelectModel,
}) {
  return (
    <section className="lv-card lv-category-panel" aria-label="Learning categories">
      <div className="lv-card-head">
        <div>
          <h2 className="lv-card-title">Learning Categories</h2>
          <p className="lv-card-sub">Choose a discipline to load its 3D model</p>
        </div>
        <span className="lv-tag accent-blue">{categories.length} Subjects</span>
      </div>

      <div className="lv-category-list" role="tablist" aria-label="3D Concept Categories">
        {categories.map((category) => {
          const isActive = category.id === selectedCategoryId;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`lv-category-btn accent-${category.accent} ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectCategory(category.id)}
            >
              <div className="lv-category-meta">
                <strong>{category.label}</strong>
                <span>{category.tagline}</span>
              </div>
              <Icon name="arrow-right" size={15} />
            </button>
          );
        })}
      </div>

      {modelsInCategory.length > 1 && (
        <div className="lv-model-switcher">
          <span className="lv-muted-label">Models in this category:</span>
          <div className="lv-chip-group">
            {modelsInCategory.map((model) => (
              <button
                key={model.id}
                type="button"
                className={`lv-filter-chip ${model.id === selectedModelId ? 'is-active' : ''}`}
                onClick={() => onSelectModel(model.id)}
              >
                {model.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
