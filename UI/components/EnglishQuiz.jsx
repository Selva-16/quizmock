import React, { useState, useEffect, useCallback, useRef } from 'react';
import { englishTestData } from '../data_english';
import { useNavigate } from 'react-router-dom';

const EnglishQuiz = () => {
  const [currentPart, setCurrentPart] = useState('partA');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userResponses, setUserResponses] = useState({});
  const [isListening, setIsListening] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [useAudio, setUseAudio] = useState(true);
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [isReadingPhase, setIsReadingPhase] = useState(true);
  const [phaseTimeLeft, setPhaseTimeLeft] = useState(0);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isShowingInstructions, setIsShowingInstructions] = useState(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  
  // Randomized data state
  const [quizData, setQuizData] = useState(null);
  
  // Part E special states (Audio sequence first, then type)
  const [isAudioSequenceFinished, setIsAudioSequenceFinished] = useState(false);
  const [seqAudioIndex, setSeqAudioIndex] = useState(-1);
  const [partEResponses, setPartEResponses] = useState([]);

  const navigate = useNavigate();
  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);

  // Beep Sound Generator
  const playBeep = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  }, []);

  // Shuffle Function
  const shuffle = useCallback((array) => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, []);

  // Initialize Randomized Quiz Data
  useEffect(() => {
    if (isTestStarted && !quizData) {
      const randomized = {
        partA: { ...englishTestData.partA, questions: shuffle(englishTestData.partA.questions).slice(0, 16) },
        partB: { ...englishTestData.partB, questions: shuffle(englishTestData.partB.questions).slice(0, 8) },
        partC: { ...englishTestData.partC, questions: shuffle(englishTestData.partC.questions).slice(0, 6) },
        partD: { ...englishTestData.partD, questions: shuffle(englishTestData.partD.questions).slice(0, 10) },
        partE: { ...englishTestData.partE, questions: shuffle(englishTestData.partE.questions).slice(0, 8) },
        partF: { ...englishTestData.partF, questions: shuffle(englishTestData.partF.questions).slice(0, 2) },
      };
      setQuizData(randomized);
    }
  }, [isTestStarted, quizData, shuffle]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let final = '';
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        setTranscript(prev => prev + final);
        setInterimTranscript(interim);
      };

      recognition.onend = () => {
        if (isListening) recognition.start();
      };

      recognitionRef.current = recognition;
    }
  }, [isListening]);

  const startListening = () => {
    setInterimTranscript('');
    setIsListening(true);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.log("Recognition already active");
      }
    }
  };

  const stopListening = () => {
    setIsListening(false);
    if (recognitionRef.current) recognitionRef.current.stop();
  };

  // Speech Synthesis
  const playQuestion = useCallback((text) => {
    if (!quizData) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;

    setIsAudioPlaying(true);

    utterance.onend = () => {
      setIsAudioPlaying(false);

      if (currentPart === 'partC' && !text.includes("Question:")) {
        setTimeout(() => {
          const q = quizData.partC.questions[currentIndex].question;
          playQuestion(`Question: ${q}`);
        }, 1200);
      } else if (currentPart === 'partC' && text.includes("Question:")) {
        playBeep();
        startListening();
        setPhaseTimeLeft(20);
      } else if (currentPart === 'partD') {
        playBeep();
        startListening();
        setPhaseTimeLeft(30);
      } else if (['partA', 'partB'].includes(currentPart)) {
        startListening();
      } else if (currentPart === 'partE' && seqAudioIndex < quizData.partE.questions.length - 1) {
          setSeqAudioIndex(prev => prev + 1);
      } else if (currentPart === 'partE' && seqAudioIndex === quizData.partE.questions.length - 1) {
          setIsAudioSequenceFinished(true);
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [currentPart, currentIndex, playBeep, seqAudioIndex, quizData]);

  const currentQuestions = quizData ? quizData[currentPart].questions : [];
  const currentQuestion = currentQuestions[currentIndex];

  // Timers
  useEffect(() => {
    let timer;
    if (isTestStarted && quizData && !isReviewMode && !isShowingInstructions) {
      if ((currentPart === 'partF' || currentPart === 'partD' || currentPart === 'partC') && phaseTimeLeft > 0) {
        timer = setTimeout(() => setPhaseTimeLeft(phaseTimeLeft - 1), 1000);
        if (phaseTimeLeft === 1) {
          if (currentPart === 'partF' && isReadingPhase) {
            setIsReadingPhase(false);
            setPhaseTimeLeft(90);
          } else {
            handleNext();
          }
        }
      }
    }
    return () => clearTimeout(timer);
  }, [phaseTimeLeft, isReadingPhase, currentPart, isTestStarted, isReviewMode, isShowingInstructions, quizData]);

  // Mobile Auto-scroll
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentIndex, currentPart, isShowingInstructions]);

  // Phase Setup
  useEffect(() => {
    if (currentPart === 'partF') {
      setIsReadingPhase(true);
      setPhaseTimeLeft(30);
    } else if (currentPart === 'partE' && quizData) {
       setIsAudioSequenceFinished(false);
       setSeqAudioIndex(-1);
       setPartEResponses(new Array(quizData.partE.questions.length).fill(''));
    }
  }, [currentPart, quizData]);

  // Trigger Audio Logic
  useEffect(() => {
    if (isTestStarted && quizData && !isReviewMode && !isShowingInstructions) {
      if (currentPart === 'partE') {
          if (seqAudioIndex === -1 && !isAudioSequenceFinished) {
              setSeqAudioIndex(0);
          } else if (seqAudioIndex >= 0 && seqAudioIndex < currentQuestions.length && !isAudioSequenceFinished) {
              playQuestion(currentQuestions[seqAudioIndex]);
          }
          return;
      }

      if (!currentQuestion) return;

      let textToPlay = '';
      if (currentPart === 'partC') {
        textToPlay = currentQuestion.dialogue;
      } else if (typeof currentQuestion === 'string') {
        textToPlay = currentQuestion;
      } else if (currentPart === 'partB') {
        textToPlay = currentQuestion.jumbled.replace(/\//g, "");
      } else if (currentPart === 'partD') {
        textToPlay = currentQuestion.sentence.replace(/________/g, "blank");
      }
      playQuestion(textToPlay);
    }
  }, [currentIndex, currentPart, isTestStarted, isReviewMode, isShowingInstructions, currentQuestion, playQuestion, seqAudioIndex, isAudioSequenceFinished, currentQuestions, quizData]);

  const handleNext = () => {
    if (!quizData) return;
    if (currentPart === 'partE' && !isAudioSequenceFinished) return;

    const key = `${currentPart}_${currentIndex}`;
    
    if (currentPart === 'partE') {
        const updatedResponses = { ...userResponses };
        partEResponses.forEach((resp, idx) => {
            updatedResponses[`partE_${idx}`] = resp;
        });
        setUserResponses(updatedResponses);
    } else {
        setUserResponses(prev => ({ ...prev, [key]: transcript }));
    }

    setTranscript('');
    setInterimTranscript('');
    stopListening();

    if (currentPart !== 'partE' && currentIndex < currentQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      const parts = ['partA', 'partB', 'partC', 'partD', 'partE', 'partF'];
      const nextPartIndex = parts.indexOf(currentPart) + 1;
      if (nextPartIndex < parts.length) {
        setCurrentPart(parts[nextPartIndex]);
        setCurrentIndex(0);
        setIsShowingInstructions(true);
      } else {
        setIsReviewMode(true);
      }
    }
  };

  const calculateScore = () => {
    if (!quizData) return { score: 0, total: 0 };
    let totalScore = 0;
    let maxScore = 0;
    Object.keys(quizData).forEach(partKey => {
      quizData[partKey].questions.forEach((q, idx) => {
        maxScore++;
        const response = userResponses[`${partKey}_${idx}`]?.toLowerCase()?.trim() || "";
        const correct = (typeof q === 'string' ? q : q.correct || q.original)?.toLowerCase()?.trim() || "";
        if (response && (correct.includes(response) || response.includes(correct))) {
          totalScore++;
        }
      });
    });
    return { score: totalScore, total: maxScore };
  };

  if (!isTestStarted) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] p-4 text-white">
        <div className="glass-card max-w-2xl w-full p-6 md:p-10 text-center animate-fade-in relative">
          <button onClick={() => navigate('/')} className="absolute top-4 left-4 text-gray-500 hover:text-white transition-colors">← Home</button>
          <h1 className="text-3xl md:text-4xl font-bold mb-6 mt-4">Advanced English Evaluation</h1>
          <p className="text-gray-400 mb-10 leading-relaxed text-base md:text-lg">Complete Versant-style test for professional language screening. Ensure audio and microphone are active.</p>
          <button onClick={() => setIsTestStarted(true)} className="btn-primary w-full py-4 text-xl tracking-wide">Begin Evaluation</button>
        </div>
      </div>
    );
  }

  if (isShowingInstructions || !quizData) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] p-4 text-white">
        <div className="glass-card max-w-2xl w-full p-6 md:p-12 animate-fade-in border-blue-500/20 text-center">
          <span className="text-blue-400 font-bold tracking-widest uppercase text-xs mb-2 block">Part Introduction</span>
          <h1 className="text-3xl md:text-4xl font-bold mb-8">{quizData ? quizData[currentPart].title : "Initializing..."}</h1>
          <div className="bg-white/5 p-6 md:p-8 rounded-2xl mb-10 text-left border border-white/5">
            <p className="text-gray-300 leading-relaxed text-base md:text-lg">{quizData ? quizData[currentPart].instructions : "Preparing questions..."}</p>
          </div>
          <button disabled={!quizData} onClick={() => setIsShowingInstructions(false)} className="btn-primary w-full md:w-auto px-20 py-4 text-lg disabled:opacity-50">Start {currentPart.toUpperCase()}</button>
        </div>
      </div>
    );
  }

  if (isReviewMode) {
    const { score, total } = calculateScore();
    return (
      <div className="min-h-screen w-full bg-[#0f172a] py-8 md:py-12 px-4 text-white">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-6 md:p-10 mb-10 text-center border-emerald-500/20">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-emerald-400">Score: {score} / {total}</h2>
            <p className="text-gray-400 italic text-sm md:text-base">Evaluation complete. Review your performance below.</p>
          </div>
          <div className="space-y-6 md:space-y-8 mb-20">
            {Object.keys(quizData).map(partKey => (
              <div key={partKey} className="glass-card p-4 md:p-6">
                <h3 className="text-lg md:text-xl font-bold mb-6 text-blue-400 border-b border-white/10 pb-2 flex justify-between"><span>{quizData[partKey].title}</span></h3>
                <div className="space-y-4">
                  {quizData[partKey].questions.map((q, idx) => {
                    const userResponse = userResponses[`${partKey}_${idx}`];
                    const correctAns = typeof q === 'string' ? q : q.correct || q.original || q.sentence || q.jumbled;
                    return (
                      <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/5">
                        <p className="text-gray-300 mb-2 font-medium text-sm">Question {idx + 1}</p>
                        <p className="text-xs text-blue-300/70 mb-3 italic">Prompt: {typeof q === 'string' ? q : q.sentence || q.dialogue || q.jumbled || (partKey === 'partF' ? "Reconstruction" : "")}</p>
                        <div className="grid md:grid-cols-2 gap-3">
                            <div className="p-2.5 rounded bg-black/40 border border-white/5">
                                <span className="text-[9px] text-gray-500 uppercase block mb-1">Your Response</span>
                                <p className="text-emerald-400 text-sm whitespace-pre-wrap">{userResponse || '(No response captured)'}</p>
                            </div>
                            <div className="p-2.5 rounded bg-emerald-500/5 border border-emerald-500/10">
                                <span className="text-[9px] text-gray-600 uppercase block mb-1">Correct Answer</span>
                                <p className="text-emerald-300 text-sm font-semibold">{correctAns}</p>
                            </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => window.location.reload()} className="btn-primary w-full py-4 mb-20 text-lg uppercase font-bold tracking-widest">Close & Restart</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0f172a] flex flex-col items-center justify-center p-4 text-white font-sans">
      <div className="max-w-3xl w-full mb-6 md:mb-10 animate-fade-in px-2">
        <div className="flex justify-between items-end mb-4">
          <div className="flex-1">
            <span className="text-blue-400 font-bold uppercase tracking-widest text-[10px] md:text-xs mb-1 block">{quizData[currentPart].title}</span>
            <div className="flex items-center gap-3">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight">Q{currentIndex + 1} of {currentQuestions.length}</h2>
              <button 
                onClick={() => setIsExitModalOpen(true)}
                className="text-[9px] text-red-400/60 hover:text-red-400 font-bold border border-red-400/20 px-2 py-0.5 rounded transition-colors whitespace-nowrap"
              >EXIT MOCK</button>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-gray-500 text-[10px] uppercase mb-1">Status</span>
            <div className="flex items-center gap-2">
              {(isListening || isAudioPlaying) && <div className={`w-2 h-2 rounded-full animate-pulse ${isListening ? 'bg-red-500' : 'bg-blue-400'}`}></div>}
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                {isAudioPlaying ? 'Playing' : isListening ? 'Listening' : 'Waiting'}
              </span>
            </div>
          </div>
        </div>
        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${((currentIndex + 1) / currentQuestions.length) * 100}%` }}></div>
        </div>
      </div>

      <div className="glass-card max-w-3xl w-full p-6 md:p-14 relative overflow-hidden flex flex-col items-center border-white/10 shadow-2xl mx-2">
        <h3 className="text-2xl md:text-4xl font-bold text-center mb-10 min-h-[100px] flex items-center justify-center leading-tight px-4">
          {currentPart === 'partB' ? currentQuestion.jumbled
            : currentPart === 'partD' ? currentQuestion.sentence
            : currentPart === 'partF' ? (isReadingPhase ? "Memorize the Passage" : "Reconstruct the Passage")
            : currentPart === 'partE' ? (isAudioSequenceFinished ? "Type what you heard..." : "Listening to sequence...")
            : (isAudioPlaying ? "Listen Carefully..." : "Speak your response...")}
        </h3>

        {currentPart === 'partF' && isReadingPhase ? (
          <div className="w-full bg-white/5 border border-blue-500/30 rounded-2xl p-6 md:p-8 mb-10 shadow-lg">
            <p className="text-lg md:text-xl leading-relaxed text-gray-200">{currentQuestion.original}</p>
            <div className="mt-8 flex justify-between items-center text-blue-400 font-mono text-[10px]">
              <span>Reading phase...</span><span>{phaseTimeLeft}s left</span>
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-6">
            <div className="flex justify-between items-center text-emerald-400 font-mono text-[9px] uppercase tracking-[0.2em] px-1">
              <span>{currentPart === 'partE' && !isAudioSequenceFinished ? `Audio ${seqAudioIndex + 1} / ${currentQuestions.length}` : 'Real-time Text'}</span>
              {phaseTimeLeft > 0 && <span className="text-orange-400">{phaseTimeLeft}s remaining</span>}
            </div>

            <div className="relative w-full">
              {(isAudioPlaying || (currentPart === 'partE' && !isAudioSequenceFinished)) && (
                <div className="absolute inset-0 z-10 bg-black/50 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center p-4 text-center">
                  <div className={`w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mb-3 ${currentPart === 'partE' ? 'scale-125' : ''}`}></div>
                  <p className="text-blue-400 font-bold text-sm md:text-base">
                      {currentPart === 'partE' ? `Playing Sentence ${seqAudioIndex + 1}...` : 'Audio Active - Please Wait'}
                  </p>
                </div>
              )}
              
              {currentPart === 'partE' && isAudioSequenceFinished ? (
                 <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-custom">
                    {currentQuestions.map((_, idx) => (
                        <div key={idx} className="space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase ml-2">Sentence {idx+1}</label>
                            <input 
                                autoFocus={idx === 0}
                                value={partEResponses[idx]}
                                onChange={(e) => {
                                    const newResps = [...partEResponses];
                                    newResps[idx] = e.target.value;
                                    setPartEResponses(newResps);
                                }}
                                placeholder="Type here..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500 transition-all text-base shadow-inner"
                            />
                        </div>
                    ))}
                 </div>
              ) : (
                <textarea
                  autoFocus
                  disabled={isAudioPlaying}
                  value={transcript + interimTranscript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder={isListening ? "Listening... Your words will appear here" : "Your response will appear here..."}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 h-32 md:h-48 text-white focus:outline-none focus:border-emerald-500 transition-all text-lg md:text-xl shadow-inner scrollbar-hide"
                />
              )}
            </div>

            <div className="flex justify-center flex-col items-center gap-4">
              {['partA', 'partB', 'partC', 'partD'].includes(currentPart) && (
                <>
                  <button
                    disabled={isAudioPlaying}
                    onMouseDown={startListening}
                    onMouseUp={stopListening}
                    onTouchStart={(e) => { e.preventDefault(); startListening(); }}
                    onTouchEnd={(e) => { e.preventDefault(); stopListening(); }}
                    className={`w-full md:w-auto px-12 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 border shadow-xl ${
                        isListening ? 'bg-red-500 border-red-400 scale-95 shadow-red-500/20' 
                        : isAudioPlaying ? 'bg-gray-800 border-gray-700 opacity-50 grayscale' 
                        : 'bg-blue-600 border-blue-500 hover:bg-blue-500 active:scale-95'
                      }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-white animate-ping' : 'bg-blue-300'}`}></div>
                    {isListening ? 'RELEASE TO FINISH' : isAudioPlaying ? 'LISTENING...' : 'HOLD TO SPEAK'}
                  </button>
                  <p className="text-[9px] md:text-[10px] text-gray-500 uppercase tracking-widest text-center px-4">Hold button to activate microphone. Transcribes in real-time.</p>
                </>
              )}
            </div>
          </div>
        )}

        <div className="w-full mt-10 md:mt-16 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-white/5 pt-8">
          <button
            disabled={isShowingInstructions || isAudioPlaying}
            onClick={() => { if (currentIndex > 0) setCurrentIndex(currentIndex - 1); }}
            className="w-full md:w-auto text-gray-500 hover:text-white transition-colors disabled:opacity-0 text-sm md:text-base font-bold py-2"
          >← PREVIOUS</button>
          <button
            disabled={isShowingInstructions || isAudioPlaying || (currentPart === 'partF' && isReadingPhase) || (currentPart === 'partE' && !isAudioSequenceFinished)}
            onClick={handleNext}
            className="w-full md:w-auto btn-primary px-16 py-4 shadow-xl shadow-blue-500/10 active:scale-95 disabled:opacity-20 disabled:grayscale transition-all text-base md:text-lg font-bold"
          >NEXT PHASE</button>
        </div>
      </div>

      {/* Exit Modal */}
      {isExitModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="glass-card max-w-sm w-full p-6 md:p-8 text-center border-red-500/20 shadow-2xl">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-8 md:w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Exit Mock Exam?</h3>
            <p className="text-gray-400 text-sm mb-8 leading-relaxed px-2">Are you sure you want to cancel the evaluation? Your current responses will be lost.</p>
            <div className="flex flex-col gap-3">
              <button onClick={() => navigate('/')} className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all active:scale-95">Yes, Exit Exam</button>
              <button onClick={() => setIsExitModalOpen(false)} className="w-full py-3.5 bg-white/5 hover:bg-white/10 text-gray-400 font-bold rounded-xl transition-all">No, Keep Going</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnglishQuiz;
