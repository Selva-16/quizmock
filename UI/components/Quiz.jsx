import React, { useState, useEffect } from 'react';
import { quizData } from '../data';
import { useNavigate } from 'react-router-dom';


const Quiz = () => {
  const navigate = useNavigate();
  const [state, setState] = useState({
    currentQuestionIndex: 0,
    score: 0,
    showResults: false,
    userAnswers: new Array(quizData.length).fill(-1),
  });

  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes in seconds
  const [isStarted, setIsStarted] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);

  useEffect(() => {
    if (isStarted && !state.showResults && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !state.showResults && isStarted) {
      handleFinish();
    }
  }, [timeLeft, isStarted, state.showResults]);

  const handleStart = () => {
    setIsStarted(true);
  };

  const handleOptionSelect = (optionIndex) => {
    const newAnswers = [...state.userAnswers];
    newAnswers[state.currentQuestionIndex] = optionIndex;
    setState(prev => ({ ...prev, userAnswers: newAnswers }));
  };

  const goToNext = () => {
    if (state.currentQuestionIndex < quizData.length - 1) {
      setState(prev => ({ ...prev, currentQuestionIndex: prev.currentQuestionIndex + 1 }));
    }
  };

  const goToPrevious = () => {
    if (state.currentQuestionIndex > 0) {
      setState(prev => ({ ...prev, currentQuestionIndex: prev.currentQuestionIndex - 1 }));
    }
  };

  const handleFinish = () => {
    let finalScore = 0;
    state.userAnswers.forEach((ans, idx) => {
      if (ans === quizData[idx].correctAnswer) finalScore++;
    });
    setState(prev => ({ ...prev, score: finalScore, showResults: true }));
  };

  const handleRestart = () => {
    setState({
      currentQuestionIndex: 0,
      score: 0,
      showResults: false,
      userAnswers: new Array(quizData.length).fill(-1),
    });
    setTimeLeft(1200);
    setIsStarted(false);
    setIsReviewMode(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!isStarted) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] p-4">
        <div className="glass-card max-w-lg w-full p-10 text-center animate-fade-in relative">
        <button onClick={() => navigate('/')} className="absolute top-4 left-4 text-gray-500 hover:text-white transition-colors">
          ← Home
        </button>
          <div className="mb-8 flex justify-center">
            <div className="w-20 h-20 bg-blue-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">Windows 10 Expert Quiz</h1>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Test your Windows 10 troubleshooting and configuration skills. 
            <br />
            Total Questions: 19 | Time: 20 Minutes
          </p>
          <button onClick={handleStart} className="btn-primary w-full text-lg py-4">
            Begin Evaluation
          </button>
        </div>
      </div>
    );
  }

  if (state.showResults && !isReviewMode) {
    const percentage = Math.round((state.score / quizData.length) * 100);
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] p-4">
        <div className="glass-card max-w-lg w-full p-10 text-center animate-slide-up">
          <h2 className="text-3xl font-bold text-white mb-2">Evaluation Complete</h2>
          <div className="my-8 relative inline-block">
            <svg className="w-40 h-40 transform -rotate-90">
              <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
              <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" 
                strokeDasharray={440} 
                strokeDashoffset={440 - (440 * percentage) / 100}
                strokeLinecap="round"
                className="text-blue-500 transition-all duration-1000 ease-out" 
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-4xl font-bold text-white">{state.score}/{quizData.length}</span>
              <span className="text-gray-400 text-sm">{percentage}%</span>
            </div>
          </div>
          <div className="space-y-4 mb-8">
            <p className="text-gray-300">
              {percentage >= 80 ? "Excellent! You are a Windows 10 Expert." : percentage >= 50 ? "Good job! You have solid knowledge." : "Consider reviewing Windows 10 documentation."}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => setIsReviewMode(true)} className="btn-primary w-full">
              Review Answers
            </button>
            <button onClick={handleRestart} className="btn-secondary w-full">
              Restart Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isReviewMode) {
    return (
      <div className="min-h-screen w-full bg-[#0f172a] py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl font-bold text-white">Review Answers</h2>
            <button onClick={() => setIsReviewMode(false)} className="text-blue-400 hover:text-blue-300">
              Back to Score
            </button>
          </div>
          <div className="space-y-6">
            {quizData.map((q, idx) => {
              const userAns = state.userAnswers[idx];
              const isCorrect = userAns === q.correctAnswer;
              return (
                <div key={q.id} className={`glass-card p-6 border-l-4 ${isCorrect ? 'border-l-emerald-500' : 'border-l-red-500'}`}>
                  <h3 className="text-lg font-semibold text-white mb-4">{idx + 1}. {q.question}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {q.options.map((opt, oIdx) => (
                      <div 
                        key={oIdx} 
                        className={`p-3 rounded-lg text-sm ${
                          oIdx === q.correctAnswer 
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                            : oIdx === userAns 
                              ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
                              : 'bg-white/5 text-gray-400'
                        }`}
                      >
                        <span className="font-bold mr-2">{String.fromCharCode(65 + oIdx)}.</span> {opt}
                        {oIdx === q.correctAnswer && <span className="ml-2 font-bold">(Correct)</span>}
                        {oIdx === userAns && oIdx !== q.correctAnswer && <span className="ml-2 font-bold">(Your Answer)</span>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <button onClick={handleRestart} className="btn-primary w-full mt-10 mb-20">
            Finish Review & Restart
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quizData[state.currentQuestionIndex];
  const progress = ((state.currentQuestionIndex + 1) / quizData.length) * 100;
  const isLastQuestion = state.currentQuestionIndex === quizData.length - 1;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0f172a] p-4 font-sans">
      <div className="max-w-3xl w-full mb-8">
        <div className="flex justify-between items-center mb-4">
          <div className="flex flex-col">
            <span className="text-gray-400 text-sm uppercase tracking-wider mb-1">Progress</span>
            <span className="text-white font-bold">Question {state.currentQuestionIndex + 1} of {quizData.length}</span>
          </div>
          <div className={`flex flex-col items-end`}>
             <span className="text-gray-400 text-sm uppercase tracking-wider mb-1">Time Remaining</span>
             <span className={`text-2xl font-mono font-bold ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-blue-400'}`}>
               {formatTime(timeLeft)}
             </span>
          </div>
        </div>
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <div className="glass-card max-w-3xl w-full p-8 md:p-12 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-600/10 rounded-full blur-3xl"></div>

        <h2 className="text-2xl md:text-3xl font-bold text-white mb-10 leading-snug">
          {currentQuestion.question}
        </h2>
        
        <div className="space-y-4 mb-12">
          {currentQuestion.options.map((option, index) => (
            <label
              key={index}
              className={`flex items-center p-5 rounded-2xl border transition-all duration-300 cursor-pointer group ${
                state.userAnswers[state.currentQuestionIndex] === index
                  ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <input
                  type="radio"
                  name="quiz-option"
                  checked={state.userAnswers[state.currentQuestionIndex] === index}
                  onChange={() => handleOptionSelect(index)}
                  className="sr-only"
                />
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  state.userAnswers[state.currentQuestionIndex] === index
                    ? 'border-blue-500'
                    : 'border-gray-500 group-hover:border-gray-400'
                }`}>
                  {state.userAnswers[state.currentQuestionIndex] === index && (
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  )}
                </div>
              </div>
              <span className={`ml-4 text-lg transition-colors ${
                state.userAnswers[state.currentQuestionIndex] === index ? 'text-white font-medium' : 'text-gray-300 group-hover:text-white'
              }`}>
                {option}
              </span>
            </label>
          ))}
        </div>

        <div className="flex justify-between gap-4">
          <button
            onClick={goToPrevious}
            disabled={state.currentQuestionIndex === 0}
            className="btn-secondary flex-1 py-4 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Previous
          </button>
          
          {isLastQuestion ? (
            <button
              onClick={handleFinish}
              className="btn-primary flex-1 py-4 bg-gradient-to-r from-emerald-600 to-teal-600"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={goToNext}
              className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
            >
              Next
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>
      </div>
      
      <div className="mt-8 text-white/20 text-xs tracking-widest uppercase">
        Windows 10 Troubleshooting & Configuration
      </div>
    </div>
  );
};

export default Quiz;
