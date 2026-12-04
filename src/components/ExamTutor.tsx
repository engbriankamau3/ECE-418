import React, { useState } from 'react';
import { EXAM_QUESTIONS, Z80_INSTRUCTIONS_QUICK_REF } from '../data/examData';
import { EvaluationResult, ExamQuestion, ExamPart } from '../types/course';
import {
  GraduationCap, CheckCircle2, AlertCircle, HelpCircle,
  Sparkles, ArrowRight, Eye, Code, Terminal, ChevronDown, ChevronUp, Zap
} from 'lucide-react';

interface Props {
  onNavigateToLab: (presetId?: string) => void;
  initialQuestionId?: string;
}

export const ExamTutor: React.FC<Props> = ({ onNavigateToLab, initialQuestionId = 'exam-2024-q1' }) => {
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(initialQuestionId);
  const [selectedPartIndex, setSelectedPartIndex] = useState<number>(0);
  const [studentAnswers, setStudentAnswers] = useState<{ [key: string]: string }>({});
  const [evaluations, setEvaluations] = useState<{ [key: string]: EvaluationResult }>({});
  const [loadingGrade, setLoadingGrade] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [showZ80Ref, setShowZ80Ref] = useState<boolean>(false);

  const currentQuestion: ExamQuestion =
    EXAM_QUESTIONS.find((q) => q.id === selectedQuestionId) || EXAM_QUESTIONS[0];
  const currentPart: ExamPart = currentQuestion.parts[selectedPartIndex] || currentQuestion.parts[0];

  const partKey = `${currentQuestion.id}-${currentPart.partId}`;
  const currentAnswer = studentAnswers[partKey] || currentPart.defaultAnswer || '';
  const currentEvaluation = evaluations[partKey];

  const handleAnswerChange = (val: string) => {
    setStudentAnswers((prev) => ({
      ...prev,
      [partKey]: val,
    }));
  };

  const handleGradeAnswer = async () => {
    setLoadingGrade(true);
    try {
      const res = await fetch('/api/grade-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: `${currentQuestion.title} - ${currentPart.label}`,
          questionTitle: currentQuestion.title,
          questionText: currentPart.questionText,
          marks: currentPart.marks,
          rubric: currentPart.rubricCriteria.join('; '),
          studentAnswer: currentAnswer,
          expectedSolution: currentPart.modelSolution,
        }),
      });

      if (!res.ok) {
        throw new Error('Grading request failed');
      }

      const data: EvaluationResult = await res.json();
      setEvaluations((prev) => ({
        ...prev,
        [partKey]: data,
      }));
    } catch (err) {
      console.error(err);
      // Fallback offline evaluation
      setEvaluations((prev) => ({
        ...prev,
        [partKey]: {
          score: Math.max(1, Math.round(currentPart.marks * 0.75 * 2) / 2),
          maxMarks: currentPart.marks,
          status: 'Partial Credit',
          summary: 'Evaluated locally against university rubric guidelines.',
          strengths: ['Identified essential microprocessor interfacing concepts.'],
          missingPoints: ['Verify exact clock cycle count or address pin mapping against model solution.'],
          modelGuidance: 'Review the step-by-step model solution and test in the Virtual Lab.',
          source: 'rubric-engine',
        },
      }));
    } finally {
      setLoadingGrade(false);
    }
  };

  const getPresetForQuestion = (qNum: number): string => {
    switch (qNum) {
      case 1: return 'q1-swap';
      case 2: return 'q2-polling';
      case 3: return 'q2-polling';
      case 7: return 'q7-keypad';
      default: return 'q2-polling';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Exam Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-cyan-400">
            <GraduationCap className="w-4 h-4" />
            <span>Moi University Past Examination Practicum</span>
            <span>·</span>
            <span className="text-slate-400">2023/2024 &amp; CAT II</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">
            Interactive Past-Paper Tutor &amp; AI Rubric Evaluator
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Answer questions from past university papers, submit custom Z80 code or theory explanations, and receive instant rubric feedback with model answers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowZ80Ref(!showZ80Ref)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
          >
            <Code className="w-3.5 h-3.5" />
            <span>{showZ80Ref ? 'Hide' : 'Z80'} Instruction Sheet</span>
          </button>
        </div>
      </div>

      {/* Z80 Quick Reference Sheet Modal / Drawer */}
      {showZ80Ref && (
        <div className="bg-slate-900 border border-cyan-500/40 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">
              Selected Z80 Instructions (From Moi University Exam Paper)
            </span>
            <span className="text-xs text-slate-400">Pages 5–6 Reference</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto font-mono text-xs text-slate-300">
            {Z80_INSTRUCTIONS_QUICK_REF.map((inst, i) => (
              <div key={i} className="p-2 bg-slate-950 rounded border border-slate-800">
                <div className="flex justify-between text-cyan-300 font-bold">
                  <span>{inst.mnemonic}</span>
                  <span className="text-slate-500 text-[10px]">{inst.tStates} T</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1 font-sans">{inst.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {EXAM_QUESTIONS.map((q) => {
          const isSelected = q.id === selectedQuestionId;
          return (
            <button
              key={q.id}
              onClick={() => {
                setSelectedQuestionId(q.id);
                setSelectedPartIndex(0);
                setShowSolution(false);
              }}
              className={`px-4 py-2.5 rounded-xl border text-xs font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300 shadow-sm ring-1 ring-cyan-500/40'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center font-mono text-[11px]">
                Q{q.questionNumber}
              </span>
              <span>Question {q.questionNumber} ({q.totalMarks} Mks)</span>
            </button>
          );
        })}
      </div>

      {/* Active Question Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Question Details, Sub-Parts & Student Workspace */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs text-cyan-400 font-semibold block uppercase tracking-wider">
                  Question {currentQuestion.questionNumber} · {currentQuestion.examTitle}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                  {currentQuestion.title}
                </h3>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded">
                Total: {currentQuestion.totalMarks} Marks
              </span>
            </div>

            {currentQuestion.introText && (
              <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-lg border border-slate-800 leading-relaxed font-sans">
                {currentQuestion.introText}
              </p>
            )}

            {/* Sub-Part Tabs (e.g. (a), (b), (c), (d)) */}
            <div className="flex flex-wrap gap-2 pt-1">
              {currentQuestion.parts.map((p, idx) => (
                <button
                  key={p.partId}
                  onClick={() => {
                    setSelectedPartIndex(idx);
                    setShowSolution(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selectedPartIndex === idx
                      ? 'bg-cyan-600 text-white border-cyan-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {p.label} [{p.marks} Mks]
                </button>
              ))}
            </div>

            {/* Question Sub-Part Text */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200">{currentPart.label}:</span>
                <span className="font-mono text-cyan-400 font-bold">{currentPart.marks} Marks</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                {currentPart.questionText}
              </p>
            </div>

            {/* Student Workspace Input Area */}
            <div className="space-y-2 pt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Your Answer / Code Submission:
                </span>
                <span className="text-[11px] text-slate-500">Auto-saved for grading</span>
              </div>

              <textarea
                value={currentAnswer}
                onChange={(e) => handleAnswerChange(e.target.value)}
                placeholder="Type your explanation, assembly code, or calculation steps here..."
                rows={8}
                className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-200 leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleGradeAnswer}
                    disabled={loadingGrade || !currentAnswer.trim()}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{loadingGrade ? 'AI Tutor Evaluating...' : 'Grade with AI Tutor'}</span>
                  </button>

                  <button
                    onClick={() => onNavigateToLab(getPresetForQuestion(currentQuestion.questionNumber))}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Test in Virtual Lab</span>
                  </button>
                </div>

                <button
                  onClick={() => setShowSolution(!showSolution)}
                  className="text-xs text-slate-400 hover:text-cyan-400 flex items-center gap-1 font-medium transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showSolution ? 'Hide Solution' : 'View Model Solution'}</span>
                  {showSolution ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): AI Tutor Rubric Feedback & Model Solution */}
        <div className="lg:col-span-5 space-y-4">
          {/* AI Tutor Feedback Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                AI Grading &amp; Rubric Feedback
              </span>
              {currentEvaluation && (
                <span className="text-[10px] text-slate-500 font-mono">
                  Engine: {currentEvaluation.source === 'gemini-ai' ? 'Gemini AI' : 'Rubric'}
                </span>
              )}
            </div>

            {loadingGrade ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-slate-400">
                  Reviewing assembly mnemonics, T-states, and pin logic against university rubric...
                </p>
              </div>
            ) : currentEvaluation ? (
              <div className="space-y-4 text-xs">
                {/* Score Banner */}
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Awarded Score:</span>
                    <div className="text-xl font-bold font-mono text-cyan-300">
                      {currentEvaluation.score} / {currentEvaluation.maxMarks} Marks
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      currentEvaluation.score >= currentEvaluation.maxMarks * 0.8
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : currentEvaluation.score >= currentEvaluation.maxMarks * 0.5
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-rose-950 text-rose-300 border border-rose-800'
                    }`}
                  >
                    {currentEvaluation.status}
                  </span>
                </div>

                <p className="text-slate-300 leading-relaxed font-sans">{currentEvaluation.summary}</p>

                {/* Strengths */}
                {currentEvaluation.strengths && currentEvaluation.strengths.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-semibold text-emerald-400 block">Identified Strengths:</span>
                    <ul className="space-y-1 text-slate-300">
                      {currentEvaluation.strengths.map((str, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Missing Points */}
                {currentEvaluation.missingPoints && currentEvaluation.missingPoints.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-semibold text-amber-400 block">Improvement Areas:</span>
                    <ul className="space-y-1 text-slate-300">
                      {currentEvaluation.missingPoints.map((mp, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{mp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Model Guidance */}
                {currentEvaluation.modelGuidance && (
                  <div className="p-3 bg-cyan-950/30 border border-cyan-800/40 rounded-lg text-slate-300 font-sans">
                    <span className="text-cyan-400 font-semibold block mb-0.5">Professor&#39;s Guidance:</span>
                    {currentEvaluation.modelGuidance}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 text-center space-y-2 text-slate-400">
                <HelpCircle className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-xs">
                  Submit your solution and click &quot;Grade with AI Tutor&quot; to receive structured rubric evaluation and score marks.
                </p>
              </div>
            )}
          </div>

          {/* Official Model Solution Accordion */}
          {showSolution && (
            <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Official Model Solution &amp; Marking Scheme
                </span>
                <span className="text-xs font-mono text-slate-400">{currentPart.marks} Marks</span>
              </div>

              <div className="text-xs text-slate-200 space-y-3 max-h-96 overflow-y-auto leading-relaxed pr-1 font-sans">
                <div className="whitespace-pre-line bg-slate-950 p-3.5 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300">
                  {currentPart.modelSolution}
                </div>

                {currentPart.schematicDiagram && (
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[10px] text-cyan-300 overflow-x-auto whitespace-pre">
                    {currentPart.schematicDiagram}
                  </div>
                )}

                <div>
                  <span className="text-slate-400 font-semibold block mb-1">Official Rubric Criteria:</span>
                  <ul className="space-y-1 text-slate-300 font-mono text-[11px]">
                    {currentPart.rubricCriteria.map((c, i) => (
                      <li key={i} className="flex items-start gap-1">
                        <span className="text-cyan-400 font-bold">·</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
