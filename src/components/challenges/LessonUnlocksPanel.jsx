import { UNLOCKABLE_LESSONS } from '../../data/challengesData';
import { Icon } from '../Icons';

export function LessonUnlocksPanel({ unlockedLessonIds, onNavigate }) {
  return (
    <section className="lv-card" aria-label="Unlockable lessons">
      <div className="lv-card-head">
        <div>
          <h2 className="lv-card-title">Lesson Unlocks</h2>
          <p className="lv-card-sub">
            Pass challenges (50%+) to unlock deeper interactive modules
          </p>
        </div>
        <span className="lv-tag accent-blue">
          {unlockedLessonIds.length} / {UNLOCKABLE_LESSONS.length} Unlocked
        </span>
      </div>

      <ul className="lv-unlock-list">
        {UNLOCKABLE_LESSONS.map((lesson) => {
          const isUnlocked = unlockedLessonIds.includes(lesson.id);
          return (
            <li
              key={lesson.id}
              className={`lv-unlock-item ${isUnlocked ? 'is-unlocked' : 'is-locked'}`}
            >
              <div className="lv-unlock-info">
                <span className={`lv-stat-icon accent-${lesson.accent}`}>
                  <Icon name={isUnlocked ? 'unlock' : 'lock'} size={17} />
                </span>
                <div>
                  <div className="lv-unlock-title-row">
                    <strong>{lesson.title}</strong>
                    <span className={`lv-tag accent-${lesson.accent}`}>
                      {lesson.category}
                    </span>
                  </div>
                  <p>
                    {isUnlocked
                      ? 'Unlocked — ready to explore inside LEARNVERSE.'
                      : lesson.requirementText}
                  </p>
                </div>
              </div>

              {isUnlocked ? (
                <button
                  type="button"
                  className="lv-btn lv-btn-secondary"
                  onClick={() => onNavigate(lesson.targetView)}
                >
                  <span>{lesson.actionLabel}</span>
                  <Icon name="arrow-right" size={15} />
                </button>
              ) : (
                <span className="lv-locked-pill">Locked</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
