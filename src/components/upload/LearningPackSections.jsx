import { useState } from 'react';
import { Icon } from '../Icons';

export function LearningPackSections({ learningPack, isLoading }) {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (isLoading) {
    return (
      <section className="lv-card lv-pack-placeholder" aria-label="Generating learning pack">
        <span className="lv-spinner" aria-hidden="true" />
        <p>Preparing AI Summary, Important Topics, Explanation, Practice Questions, and Flashcards...</p>
      </section>
    );
  }

  if (!learningPack) {
    return (
      <section className="lv-card lv-pack-placeholder" aria-label="Learning output sections preview">
        <Icon name="sparkles" size={24} />
        <h3>Structured Learning Output</h3>
        <p>
          Once a PDF is extracted, this workspace displays <strong>AI Summary</strong>,{' '}
          <strong>Important Topics</strong>, <strong>Structured Lessons</strong>,{' '}
          <strong>Simple Explanation</strong>, <strong>Practice Questions</strong>, and{' '}
          <strong>Flashcards</strong>.
        </p>
      </section>
    );
  }

  const flashcards = learningPack.flashcards || [];
  const structuredLessons = learningPack.structuredLessons || [];
  const activeCard = flashcards[cardIndex] || flashcards[0];

  return (
    <div className="lv-learning-pack">
      {learningPack.isSampleResponse && (
        <div className="lv-sample-disclaimer" role="note">
          <Icon name="info" size={18} />
          <div>
            <strong>{learningPack.sourceLabel}</strong>
            <p>{learningPack.notice}</p>
          </div>
        </div>
      )}

      <div className="lv-pack-grid">
        <section className="lv-card" aria-label="AI Summary">
          <div className="lv-card-head">
            <div>
              <span className="lv-tag accent-blue">
                {learningPack.isSampleResponse ? 'Sample Preview' : 'AI Generated'}
              </span>
              <h2 className="lv-card-title lv-mt-sm">AI Summary</h2>
            </div>
          </div>
          <ul className="lv-summary-list">
            {learningPack.summary.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>

        <section className="lv-card" aria-label="Important Topics">
          <div className="lv-card-head">
            <div>
              <span className="lv-tag accent-purple">
                {learningPack.isSampleResponse ? 'Sample Preview' : 'Key Concepts'}
              </span>
              <h2 className="lv-card-title lv-mt-sm">Important Topics</h2>
            </div>
          </div>
          <ul className="lv-topics-list">
            {learningPack.importantTopics.map((topic) => (
              <li key={topic.title} className="lv-topic-item">
                <div className="lv-topic-head">
                  <strong>{topic.title}</strong>
                  <span className="lv-term-chip">{topic.priority}</span>
                </div>
                <p>{topic.note}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="lv-card" aria-label="Simple Explanation">
        <div className="lv-card-head">
          <div>
            <span className="lv-tag accent-cyan">
              {learningPack.isSampleResponse ? 'Sample Preview' : 'Plain Language'}
            </span>
            <h2 className="lv-card-title lv-mt-sm">Simple Explanation</h2>
          </div>
        </div>
        <p className="lv-simple-explanation">{learningPack.simpleExplanation}</p>
      </section>

      {structuredLessons.length > 0 && (
        <section className="lv-card" aria-label="Structured Lessons">
          <div className="lv-card-head">
            <div>
              <span className="lv-tag accent-blue">
                {learningPack.isSampleResponse ? 'Sample Preview' : 'Guided Curriculum'}
              </span>
              <h2 className="lv-card-title lv-mt-sm">Structured Lessons</h2>
            </div>
            <span className="lv-tag accent-purple">
              {structuredLessons.length}{' '}
              {structuredLessons.length === 1 ? 'Lesson' : 'Lessons'}
            </span>
          </div>

          <div className="lv-lessons-grid">
            {structuredLessons.map((lesson, idx) => (
              <article key={lesson.id || idx} className="lv-lesson-card">
                <h3>{lesson.title}</h3>
                {lesson.objective && (
                  <p className="lv-lesson-objective">
                    <strong>Objective:</strong> {lesson.objective}
                  </p>
                )}
                {Array.isArray(lesson.keyConcepts) && lesson.keyConcepts.length > 0 && (
                  <div className="lv-term-chips">
                    {lesson.keyConcepts.map((concept) => (
                      <span key={concept} className="lv-term-chip">
                        {concept}
                      </span>
                    ))}
                  </div>
                )}
                <p className="lv-lesson-body">{lesson.explanation}</p>
                {lesson.takeaway && (
                  <p className="lv-lesson-takeaway">
                    <strong>Takeaway:</strong> {lesson.takeaway}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="lv-pack-grid">
        <section className="lv-card" aria-label="Practice Questions">
          <div className="lv-card-head">
            <div>
              <span className="lv-tag accent-violet">
                {learningPack.isSampleResponse ? 'Sample Preview' : 'Self Check'}
              </span>
              <h2 className="lv-card-title lv-mt-sm">Practice Questions</h2>
            </div>
          </div>

          <div className="lv-pq-list">
            {learningPack.practiceQuestions.map((item) => {
              const picked = selectedAnswers[item.id];
              const answered = picked !== undefined;
              return (
                <article key={item.id} className="lv-pq-card">
                  <p className="lv-pq-question">{item.question}</p>
                  <div className="lv-quiz-options">
                    {item.options.map((opt, idx) => {
                      let stateClass = '';
                      if (answered) {
                        if (idx === item.correctIndex) stateClass = 'is-correct';
                        else if (picked === idx) stateClass = 'is-wrong';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={`lv-quiz-option ${stateClass}`}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [item.id]: idx }))
                          }
                        >
                          <span>{opt}</span>
                          {answered && idx === item.correctIndex && (
                            <Icon name="check" size={15} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {answered && item.explanation && (
                    <p className="lv-pq-explanation">{item.explanation}</p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className="lv-card" aria-label="Flashcards">
          <div className="lv-card-head">
            <div>
              <span className="lv-tag accent-blue">
                {learningPack.isSampleResponse ? 'Sample Preview' : 'Active Recall'}
              </span>
              <h2 className="lv-card-title lv-mt-sm">Flashcards</h2>
            </div>
            {flashcards.length > 0 && (
              <span className="lv-card-sub">
                Card {cardIndex + 1} of {flashcards.length}
              </span>
            )}
          </div>

          {activeCard && (
            <>
              <button
                type="button"
                className={`lv-flashcard ${flipped ? 'is-flipped' : ''}`}
                onClick={() => setFlipped((prev) => !prev)}
              >
                <span className="lv-flashcard-side">
                  {flipped ? 'Answer · Click to flip' : 'Question · Click to reveal'}
                </span>
                <p>{flipped ? activeCard.a : activeCard.q}</p>
              </button>

              <div className="lv-flashcard-actions">
                <button
                  type="button"
                  className="lv-btn lv-btn-ghost"
                  onClick={() => {
                    setCardIndex((prev) =>
                      prev === 0 ? flashcards.length - 1 : prev - 1,
                    );
                    setFlipped(false);
                  }}
                >
                  Previous Card
                </button>
                <button
                  type="button"
                  className="lv-btn lv-btn-secondary"
                  onClick={() => {
                    setCardIndex((prev) => (prev + 1) % flashcards.length);
                    setFlipped(false);
                  }}
                >
                  Next Card
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
