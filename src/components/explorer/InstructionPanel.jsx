import { useState } from 'react';
import { Icon } from '../Icons';

const STEPS = [
  {
    title: 'Rotate 360°',
    text: 'Click and drag (or swipe with one finger) inside the 3D canvas, or tap the Rotate buttons.',
  },
  {
    title: 'Zoom In & Out',
    text: 'Use your mouse wheel / trackpad pinch to zoom closer to fine structures, or use + and −.',
  },
  {
    title: 'Select Components',
    text: 'Click any glowing 3D part (or a component pill) to reveal its name, function, and facts.',
  },
  {
    title: 'Reset Camera',
    text: 'Lost your angle? Press Reset Camera anytime to snap back to the balanced starter view.',
  },
];

export function InstructionPanel() {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="lv-card lv-instruction-panel" aria-label="Beginner guide">
      <div className="lv-instruction-head">
        <div className="lv-instruction-title-wrap">
          <span className="lv-stat-icon accent-cyan">
            <Icon name="info" size={18} />
          </span>
          <div>
            <h2 className="lv-card-title">How to Use the 3D Explorer</h2>
            <p className="lv-card-sub">Quick beginner controls for mouse, touch, or toolbar</p>
          </div>
        </div>

        <button
          type="button"
          className="lv-text-btn"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          {expanded ? 'Hide Guide' : 'Show Guide'}
        </button>
      </div>

      {expanded && (
        <div className="lv-instruction-grid">
          {STEPS.map((step, index) => (
            <article key={step.title} className="lv-instruction-step">
              <span className="lv-step-num">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
