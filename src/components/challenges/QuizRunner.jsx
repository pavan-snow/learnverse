import { useState } from 'react';
import { CHALLENGE_BADGES, UNLOCKABLE_LESSONS } from '../../data/challengesData';
import { evaluateQuizAttempt } from '../../utils/challengeGamification';
import { Icon } from '../Icons';

export function QuizRunner({ deck, onComplete, onExit, onNavigate }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submittedAnswers, setSubmittedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);

  const questions = deck.questions;
  const currentQuestion = questions[questionIndex];
  const isLastQuestion = questionIndex === questions.length - 1;

  const runningCorrect = questions.reduce((count, q) => {
    return submittedAnswers[q.id] === q.correctIndex ? count + 1 : count;
  }, 0);

  const handleSelectOption = (idx) => {
    if (isSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isSubmitted) return;
    setSubmittedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: selectedOption,
    }));
    setIsSubmitted(true);
  };

  const handleNextOrFinish = () => {
    if (!isLastQuestion) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      return;
    }

    const finalAnswers = {
      ...submittedAnswers,
      [currentQuestion.id]: selectedOption,
    };
    const evaluation = evaluateQuizAttempt(deck, finalAnswers);
    const saved = onComplete(evaluation, finalAnswers);
    setResultSummary({
      ...evaluation,
      newlyUnlockedBadges: saved?.newlyUnlockedBadges || [],
      newlyUnlockedLessons: saved?.newlyUnlockedLessons || [],
    });
  };

  const handleRetake = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setSubmittedAnswers({});
    setIsSubmitted(false);
    setResultSummary(null);
  };

  if (resultSummary) {
    const unlockedBadges = CHALLENGE_BADGES.filter((b) =>
      resultSummary.newlyUnlockedBadges.includes(b.id),
    );
    const unlockedLessons = UNLOCKABLE_LESSONS.filter((l) =>
      resultSummary.newlyUnlockedLessons.includes(l.id),
    );

    return (
      <section className="lv-card lv-quiz-summary" aria-label="Challenge results">
        <div className="lv-summary-hero">
          <div className={`lv-module-icon accent-${deck.accent}`}>
            <Icon name="trophy" size={24} />
          </div>
          <div>
            <span className={`lv-tag accent-${deck.accent}`}>
              {resultSummary.passed ? 'Challenge Passed' : 'Challenge Attempt Saved'}
            </span>
            <h2 className="lv-stage-title">{deck.title}</h2>
            <p className="lv-card-sub">
              {resultSummary.passed
                ? 'Great work! Your score and rewards are saved to your learner profile.'
                : `Score at least ${deck.passThreshold}% to unlock the linked lesson and completion bonus.`}
            </p>
          </div>
        </div>

        <div className="lv-summary-metrics">
          <div className="lv-summary-stat">
            <span>Score</span>
            <strong>
              {resultSummary.correctCount} / {resultSummary.totalQuestions}
            </strong>
          </div>
          <div className="lv-summary-stat">
            <span>Accuracy</span>
            <strong>{resultSummary.accuracy}%</strong>
          </div>
          <div className="lv-summary-stat">
            <span>Points Earned</span>
            <strong>+{resultSummary.pointsEarned} pts</strong>
          </div>
          <div className="lv-summary-stat">
            <span>Completion Bonus</span>
            <strong>+{resultSummary.bonusPoints} pts</strong>
          </div>
        </div>

        {unlockedBadges.length > 0 && (
          <div className="lv-reward-banner is-badge" role="status">
            <Icon name="award" size={18} />
            <div>
              <strong>
                New {unlockedBadges.length === 1 ? 'Badge' : 'Badges'} Unlocked:
              </strong>{' '}
              {unlockedBadges.map((b) => b.title).join(', ')}
            </div>
          </div>
        )}

        {unlockedLessons.length > 0 && (
          <div className="lv-reward-banner is-lesson" role="status">
            <Icon name="unlock" size={18} />
            <div className="lv-reward-lesson-row">
              <span>
                <strong>Lesson Unlocked:</strong>{' '}
                {unlockedLessons.map((l) => l.title).join(', ')}
              </span>
              <button
                type="button"
                className="lv-text-btn"
                onClick={() => onNavigate(unlockedLessons[0].targetView)}
              >
                {unlockedLessons[0].actionLabel}
              </button>
            </div>
          </div>
        )}

        <div className="lv-summary-actions">
          <button
            type="button"
            className="lv-btn lv-btn-primary"
            onClick={handleRetake}
          >
            <Icon name="rotate" size={16} />
            <span>Retake Challenge</span>
          </button>
          <button
            type="button"
            className="lv-btn lv-btn-secondary"
            onClick={onExit}
          >
            <span>Back to All Challenges</span>
          </button>
        </div>
      </section>
    );
  }

  const progressPct = Math.round(
    ((questionIndex + (isSubmitted ? 1 : 0)) / questions.length) * 100,
  );
  const isCorrect = isSubmitted && selectedOption === currentQuestion.correctIndex;

  return (
    <section className="lv-card lv-quiz-runner" aria-label="Active quiz question">
      <div className="lv-quiz-runner-top">
        <div>
          <div className="lv-r3f-badges">
            <span className={`lv-tag accent-${deck.accent}`}>{deck.category}</span>
            <span className="lv-tag accent-blue">
              Question {questionIndex + 1} of {questions.length}
            </span>
          </div>
          <h2 className="lv-stage-title">{deck.title}</h2>
        </div>

        <button
          type="button"
          className="lv-btn lv-btn-ghost"
          onClick={onExit}
        >
          <Icon name="close" size={15} />
          <span>Exit Quiz</span>
        </button>
      </div>

      <div className="lv-quiz-progress-meta">
        <span>
          Current score: <strong>{runningCorrect}</strong> / {questions.length} correct
        </span>
        <span>+{currentQuestion.points} pts for this question</span>
      </div>
      <div className="lv-progress-track">
        <div
          className={`lv-progress-fill accent-${deck.accent}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="lv-question-stage">
        <p className="lv-quiz-prompt">{currentQuestion.prompt}</p>

        <div className="lv-quiz-options" role="radiogroup" aria-label="Answer choices">
          {currentQuestion.options.map((option, index) => {
            const isPicked = selectedOption === index;
            let stateClass = '';

            if (isSubmitted) {
              if (index === currentQuestion.correctIndex) {
                stateClass = 'is-correct';
              } else if (isPicked) {
                stateClass = 'is-wrong';
              }
            } else if (isPicked) {
              stateClass = 'is-picked';
            }

            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isPicked}
                disabled={isSubmitted}
                className={`lv-quiz-option ${stateClass}`}
                onClick={() => handleSelectOption(index)}
              >
                <span className="lv-option-text">
                  <span className="lv-option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                </span>
                {isSubmitted && index === currentQuestion.correctIndex && (
                  <Icon name="check" size={16} />
                )}
                {isSubmitted && isPicked && index !== currentQuestion.correctIndex && (
                  <Icon name="close" size={16} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {isSubmitted && (
        <div
          className={`lv-quiz-feedback ${isCorrect ? 'ok' : 'retry'}`}
          role="status"
          aria-live="polite"
        >
          <div className="lv-feedback-head">
            <strong>
              {isCorrect
                ? `Correct! +${currentQuestion.points} points earned`
                : `Not quite — Correct answer: ${currentQuestion.options[currentQuestion.correctIndex]}`}
            </strong>
          </div>
          <p>{currentQuestion.explanation}</p>
        </div>
      )}

      <div className="lv-quiz-runner-actions">
        {!isSubmitted ? (
          <button
            type="button"
            className="lv-btn lv-btn-primary"
            disabled={selectedOption === null}
            onClick={handleSubmitAnswer}
          >
            <Icon name="check" size={16} />
            <span>Submit Answer</span>
          </button>
        ) : (
          <button
            type="button"
            className="lv-btn lv-btn-primary"
            onClick={handleNextOrFinish}
          >
            <span>{isLastQuestion ? 'Finish & View Score' : 'Next Question'}</span>
            <Icon name="arrow-right" size={16} />
          </button>
        )}
      </div>
    </section>
  );
}
