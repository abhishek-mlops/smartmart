import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/slides-data';
import { Check, X, Award, RotateCcw, ArrowRight, HelpCircle, GraduationCap } from 'lucide-react';

export default function QuizModule() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);

  const handleAnswerSelect = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(optionIdx);
    setIsAnswered(true);

    if (optionIdx === QUIZ_QUESTIONS[currentIdx].correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedAnswer(null);
    setIsAnswered(false);

    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setQuizComplete(true);
    }
  };

  const restartQuiz = () => {
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setQuizComplete(false);
  };

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];

  if (quizComplete) {
    const percentage = Math.round((score / QUIZ_QUESTIONS.length) * 100);
    let message = 'Great try! Review the slides and test yourself again.';
    let bgIcon = 'bg-slate-100 text-slate-500';

    if (percentage === 100) {
      message = 'Sensational! Perfect Score! You have fully mastered Madan’s Java Internship Report!';
      bgIcon = 'bg-amber-100 text-amber-500 border border-amber-300';
    } else if (percentage >= 70) {
      message = 'Excellent job! You have a solid grasp of Core Java, ArrayList CRUD, and Backtracking.';
      bgIcon = 'bg-emerald-100 text-emerald-600 border border-emerald-300';
    }

    return (
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm max-w-2xl mx-auto text-center" id="quiz-complete-card">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 ${bgIcon}`}>
          <Award className="w-8 h-8" />
        </div>
        <h3 className="font-sans font-bold text-2xl text-slate-800 mb-2">Quiz Completed!</h3>
        <p className="text-sm font-sans text-slate-500 mb-6">{message}</p>

        <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl max-w-sm mx-auto mb-8">
          <div className="text-5xl font-mono font-bold text-slate-800 mb-1">{score} / {QUIZ_QUESTIONS.length}</div>
          <div className="text-xs font-sans text-slate-400 uppercase font-bold tracking-wider">Correct Answers ({percentage}%)</div>
        </div>

        <button
          onClick={restartQuiz}
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition duration-150 flex items-center justify-center gap-2 mx-auto cursor-pointer"
          id="quiz-restart-btn"
        >
          <RotateCcw className="w-4 h-4" /> Restart Quiz
        </button>
      </div>
    );
  }

  const completionPercent = Math.round((currentIdx / QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm max-w-3xl mx-auto" id="quiz-active-card">
      {/* Quiz Progress header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-emerald-600" />
          <span className="text-xs font-sans font-bold uppercase tracking-wider text-slate-400">Internship Practice Assessment</span>
        </div>
        <span className="text-xs font-mono font-bold text-slate-500">Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}</span>
      </div>

      {/* Slide Progress bar */}
      <div className="w-full h-1.5 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="mb-8">
        <h4 className="font-sans font-bold text-lg md:text-xl text-slate-800 leading-snug">
          {currentQuestion.question}
        </h4>
      </div>

      {/* Answer Options */}
      <div className="space-y-3 mb-8">
        {currentQuestion.options.map((option, idx) => {
          let optionStyle = 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 bg-white text-slate-700';
          let iconContainer = null;

          if (isAnswered) {
            if (idx === currentQuestion.correctIndex) {
              optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium';
              iconContainer = (
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              );
            } else if (idx === selectedAnswer) {
              optionStyle = 'border-rose-400 bg-rose-50 text-rose-900';
              iconContainer = (
                <div className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center">
                  <X className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              );
            } else {
              optionStyle = 'border-slate-100 bg-slate-50/50 text-slate-400 opacity-70';
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleAnswerSelect(idx)}
              disabled={isAnswered}
              className={`w-full p-4 rounded-xl border text-left text-sm flex justify-between items-center transition-all duration-150 ${optionStyle} ${!isAnswered ? 'cursor-pointer' : ''}`}
              id={`quiz-option-${idx}`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono font-bold text-xs ${isAnswered ? 'bg-transparent' : 'bg-slate-100 text-slate-500'}`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </div>
              {iconContainer}
            </button>
          );
        })}
      </div>

      {/* Detailed Explanation Reveal Box */}
      {isAnswered && (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 mb-8 animate-fade-in">
          <div className="flex gap-2 items-start">
            <HelpCircle className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
            <div>
              <h5 className="text-xs font-sans font-bold text-slate-700 mb-0.5 uppercase tracking-wide">Review Explanation</h5>
              <p className="text-xs font-sans text-slate-500 leading-relaxed">{currentQuestion.explanation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Footer Nav controls */}
      <div className="flex justify-between items-center border-t border-slate-100 pt-6">
        <span className="text-xs font-mono text-slate-400">Score Tracker: {score} Correct</span>
        {isAnswered && (
          <button
            onClick={handleNext}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-150 cursor-pointer"
            id="quiz-next-btn"
          >
            {currentIdx + 1 === QUIZ_QUESTIONS.length ? 'Show Results' : 'Next Question'}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
