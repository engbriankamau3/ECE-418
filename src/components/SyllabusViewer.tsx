import React, { useState } from 'react';
import { COURSE_MODULES } from '../data/syllabusData';
import {
  Cpu, Layers, Radio, Wrench, Calculator, ChevronRight, CheckCircle2,
  Lightbulb, Zap, ArrowRight, CheckSquare, Square, RotateCcw, Award, Sparkles
} from 'lucide-react';
import { evaluate74LS138, getEpromRangeForOutput } from '../simulator/decoderLogic';

interface Props {
  onNavigateToLab: (preset?: string) => void;
  onNavigateToExam: (questionId?: string) => void;
  onNavigateToPrereq?: () => void;
}

export const SyllabusViewer: React.FC<Props> = ({ onNavigateToLab, onNavigateToExam, onNavigateToPrereq }) => {
  const [selectedUnitId, setSelectedUnitId] = useState<string>('unit1');

  // Completion Tracking State stored in localStorage
  const [completedItems, setCompletedItems] = useState<{ [key: string]: boolean }>(() => {
    try {
      const saved = localStorage.getItem('ece481_module_progress');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleItemCompletion = (itemKey: string) => {
    setCompletedItems((prev) => {
      const updated = { ...prev, [itemKey]: !prev[itemKey] };
      try {
        localStorage.setItem('ece481_module_progress', JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save progress to localStorage', err);
      }
      return updated;
    });
  };

  const markModuleAll = (moduleId: string, status: boolean) => {
    const mod = COURSE_MODULES.find((m) => m.id === moduleId);
    if (!mod) return;
    setCompletedItems((prev) => {
      const updated = { ...prev };
      mod.learningObjectives.forEach((_, i) => {
        updated[`${moduleId}-obj-${i}`] = status;
      });
      mod.keyTopics.forEach((_, i) => {
        updated[`${moduleId}-topic-${i}`] = status;
      });
      try {
        localStorage.setItem('ece481_module_progress', JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save progress to localStorage', err);
      }
      return updated;
    });
  };

  const resetAllProgress = () => {
    setCompletedItems({});
    try {
      localStorage.removeItem('ece481_module_progress');
    } catch (err) {
      console.error(err);
    }
  };

  // Compute progress for a specific module
  const getModuleProgress = (moduleId: string) => {
    const mod = COURSE_MODULES.find((m) => m.id === moduleId);
    if (!mod) return { completed: 0, total: 0, percentage: 0, isComplete: false };
    const total = mod.learningObjectives.length + mod.keyTopics.length;
    let completed = 0;
    mod.learningObjectives.forEach((_, i) => {
      if (completedItems[`${moduleId}-obj-${i}`]) completed++;
    });
    mod.keyTopics.forEach((_, i) => {
      if (completedItems[`${moduleId}-topic-${i}`]) completed++;
    });
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage, isComplete: completed === total && total > 0 };
  };

  // Compute overall course progress
  const getOverallProgress = () => {
    let totalItems = 0;
    let totalCompleted = 0;
    COURSE_MODULES.forEach((mod) => {
      const { total, completed } = getModuleProgress(mod.id);
      totalItems += total;
      totalCompleted += completed;
    });
    const percentage = totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;
    return { completed: totalCompleted, total: totalItems, percentage };
  };

  const overallProgress = getOverallProgress();

  // Interactive Calculator States
  // 1. T-State Delay Tool
  const [clockMhz, setClockMhz] = useState<number>(1);
  const [outerLoops, setOuterLoops] = useState<number>(10);
  const [innerLoops, setInnerLoops] = useState<number>(20000);

  // 2. 74LS138 Decoder Tool
  const [decA, setDecA] = useState<boolean>(false);
  const [decB, setDecB] = useState<boolean>(false);
  const [decC, setDecC] = useState<boolean>(false);
  const [decG1, setDecG1] = useState<boolean>(true);
  const [decG2A, setDecG2A] = useState<boolean>(false);
  const [decG2B, setDecG2B] = useState<boolean>(false);

  // 3. Mode 2 Interrupt Vector Tool
  const [regI, setRegI] = useState<string>('20');
  const [busVector, setBusVector] = useState<string>('04');

  // 4. 7-Segment Interactive segments
  const [segments, setSegments] = useState<{ [key: string]: boolean }>({
    a: true, b: true, c: true, d: true, e: true, f: true, g: false
  });

  const selectedModule = COURSE_MODULES.find((m) => m.id === selectedUnitId) || COURSE_MODULES[0];
  const currentModuleProgress = getModuleProgress(selectedModule.id);

  // Calculations
  const innerTStatesPerLoop = 24; // DEC DE (6) + LD A, D (4) + OR E (4) + JP NZ (10)
  const totalTStates = (innerLoops * innerTStatesPerLoop + 28) * outerLoops + 50;
  const timeSeconds = totalTStates / (clockMhz * 1_000_000);

  const decResult = evaluate74LS138(decA, decB, decC, decG1, decG2A, decG2B);
  const epromRange = decResult.activeOutputIndex >= 0 ? getEpromRangeForOutput(decResult.activeOutputIndex) : null;

  // 7-segment hex
  const calc7SegHex = () => {
    let val = 0;
    if (segments.a) val |= 0x01;
    if (segments.b) val |= 0x02;
    if (segments.c) val |= 0x04;
    if (segments.d) val |= 0x08;
    if (segments.e) val |= 0x10;
    if (segments.f) val |= 0x20;
    if (segments.g) val |= 0x40;
    return val.toString(16).toUpperCase().padStart(2, '0') + 'H';
  };

  const getUnitIcon = (id: string) => {
    switch (id) {
      case 'unit1': return <Cpu className="w-5 h-5" />;
      case 'unit2': return <Layers className="w-5 h-5" />;
      case 'unit3': return <Radio className="w-5 h-5" />;
      case 'unit4': return <Wrench className="w-5 h-5" />;
      default: return <Cpu className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Course Hero & Scope Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden shadow-sm">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-cyan-400 uppercase">
            <span>ECE 481 Curriculum Companion</span>
            <span>·</span>
            <span>Moi University Engineering</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Microprocessor Interfacing &amp; Applications
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Master the Zilog Z80 architecture, address decoding with 74LS138 decoders, parallel port interfacing (Z80 PIO &amp; 8255), interrupt vectoring, debouncing circuits, and industrial bus control with interactive visual calculations and exam-tested solutions.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigateToLab('q2-polling')}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-1.5 shadow-sm"
            >
              <Zap className="w-4 h-4" />
              Launch Virtual Simulation Lab
            </button>
            <button
              onClick={() => onNavigateToExam('exam-2024-q1')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-1.5"
            >
              Practice Past Papers with AI
              <ChevronRight className="w-4 h-4" />
            </button>
            {onNavigateToPrereq && (
              <button
                onClick={onNavigateToPrereq}
                className="px-4 py-2 bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-800/80 rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-1.5"
              >
                <span>Review ECE 382 Prerequisite</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Course Overall Progress Tracking Dashboard */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-950/50 border border-emerald-800/60 text-emerald-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-slate-200">ECE 481 Syllabus Completion Status</h3>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2 py-0.5 rounded">
                  {overallProgress.percentage}% Complete
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {overallProgress.completed} of {overallProgress.total} competencies and technical topics mastered across all 4 units
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {overallProgress.completed > 0 && (
              <button
                onClick={resetAllProgress}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 transition-colors"
                title="Reset syllabus checkmarks"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
            <button
              onClick={() => markModuleAll(selectedModule.id, currentModuleProgress.percentage < 100)}
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 px-3 py-1.5 rounded bg-cyan-950/50 border border-cyan-800/60 font-medium transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{currentModuleProgress.percentage < 100 ? `Complete All ${selectedModule.unit}` : `Clear ${selectedModule.unit}`}</span>
            </button>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/80 p-0.5">
          <div
            className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.max(2, overallProgress.percentage)}%` }}
          />
        </div>
      </div>

      {/* Unit Selector Tabs with Visual Progress Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {COURSE_MODULES.map((mod) => {
          const isActive = mod.id === selectedUnitId;
          const prog = getModuleProgress(mod.id);
          return (
            <button
              key={mod.id}
              onClick={() => setSelectedUnitId(mod.id)}
              className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                isActive
                  ? 'bg-cyan-950/40 border-cyan-500/60 text-white shadow-sm ring-1 ring-cyan-500/30'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-cyan-400">
                    {getUnitIcon(mod.id)}
                    <span>{mod.unit}</span>
                  </div>
                  {prog.isComplete ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-1.5 py-0.5 rounded">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Done
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono font-medium text-slate-400">
                      {prog.completed}/{prog.total}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-sm line-clamp-2 text-slate-100">{mod.title}</h3>
              </div>

              {/* Mini Unit Progress Bar */}
              <div className="mt-3 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between items-center text-[10px] text-slate-400 mb-1 font-mono">
                  <span>Mastery</span>
                  <span className={prog.isComplete ? 'text-emerald-400 font-bold' : ''}>{prog.percentage}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      prog.isComplete ? 'bg-emerald-400' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${prog.percentage}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Unit Detail & Key Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Learning Objectives & In-Depth Topics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Unit Overview Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">{selectedModule.unit} Deep Dive</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400">
                  Unit Progress: {currentModuleProgress.completed}/{currentModuleProgress.total} ({currentModuleProgress.percentage}%)
                </span>
                {currentModuleProgress.isComplete && (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mastered
                  </span>
                )}
              </div>
            </div>
            <h2 className="text-xl font-bold text-white">{selectedModule.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{selectedModule.summary}</p>

            {/* Interactive Key Competencies Checkmarks */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold uppercase text-slate-400">
                  Key Competencies Tested in University Exams:
                </h4>
                <span className="text-[11px] text-slate-500 font-sans">Click to check off</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                {selectedModule.learningObjectives.map((obj, i) => {
                  const key = `${selectedModule.id}-obj-${i}`;
                  const isChecked = !!completedItems[key];
                  return (
                    <li
                      key={i}
                      onClick={() => toggleItemCompletion(key)}
                      className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer select-none transition-all ${
                        isChecked
                          ? 'bg-emerald-950/30 border-emerald-500/60 text-emerald-200'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <span className={isChecked ? 'line-through opacity-90' : ''}>{obj}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Topics Breakdown with Completion Toggles */}
          <div className="space-y-4">
            {selectedModule.keyTopics.map((topic, i) => {
              const topicKey = `${selectedModule.id}-topic-${i}`;
              const isTopicDone = !!completedItems[topicKey];
              return (
                <div
                  key={i}
                  className={`bg-slate-900 border rounded-xl p-5 space-y-3 transition-colors ${
                    isTopicDone ? 'border-emerald-500/40 bg-slate-900/90' : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-base font-semibold text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-cyan-900/60 text-cyan-300 text-xs flex items-center justify-center font-mono">
                        {i + 1}
                      </span>
                      {topic.name}
                    </h3>

                    {/* Completion Action Button */}
                    <button
                      onClick={() => toggleItemCompletion(topicKey)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5 transition-colors ${
                        isTopicDone
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      {isTopicDone ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Mastered</span>
                        </>
                      ) : (
                        <>
                          <Square className="w-3.5 h-3.5 text-slate-500" />
                          <span>Mark as Done</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{topic.description}</p>

                  <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80 font-mono text-xs text-cyan-200/90 leading-relaxed">
                    <span className="text-cyan-400 font-semibold block mb-1">Technical Implementation:</span>
                    {topic.technicalDetails}
                  </div>

                  <div className="flex items-start gap-2 bg-amber-950/30 border border-amber-800/50 p-3 rounded-lg text-xs text-amber-200/90">
                    <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-300">Exam Marking Scheme Tip: </span>
                      {topic.examTips}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Interactive Engineering Tools */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 sticky top-4">
            <div className="flex items-center gap-2 text-cyan-400 border-b border-slate-800 pb-3">
              <Calculator className="w-5 h-5" />
              <h3 className="font-semibold text-sm text-white">Interactive Concept Explorer</h3>
            </div>

            {/* Tool 1: Delay Calculation Tool */}
            {selectedUnitId === 'unit1' && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Calculate real-time delay for nested loops used in Exam Q2 and CAT II Q1.
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-slate-300">
                    <span>CPU Clock (MHz):</span>
                    <span className="font-mono text-cyan-400 font-bold">{clockMhz} MHz</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={clockMhz}
                    onChange={(e) => setClockMhz(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-slate-300">
                    <span>Outer Counter (B / Reg C):</span>
                    <span className="font-mono text-cyan-400 font-bold">{outerLoops}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={outerLoops}
                    onChange={(e) => setOuterLoops(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-slate-300">
                    <span>Inner Loop Count (DE):</span>
                    <span className="font-mono text-cyan-400 font-bold">{innerLoops.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max="50000"
                    step="1000"
                    value={innerLoops}
                    onChange={(e) => setInnerLoops(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1 font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>Total T-States:</span>
                    <span className="text-slate-200">{totalTStates.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-cyan-300 font-bold text-sm pt-1 border-t border-slate-800">
                    <span>Calculated Delay:</span>
                    <span>{timeSeconds.toFixed(3)} s</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block pt-1">
                    Formula: (Inner × 24T) × Outer ÷ (f × 10⁶)
                  </span>
                </div>

                <button
                  onClick={() => onNavigateToLab('q2-polling')}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg font-medium transition-colors flex items-center justify-center gap-1 text-xs"
                >
                  Test 1s Delay in Virtual Lab
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Tool 2: 74LS138 Address Decoder */}
            {selectedUnitId === 'unit2' && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Simulate the 3-to-8 decoder from Exam Q3 &amp; Q6 to calculate active chip enable lines.
                </p>

                <div className="space-y-2">
                  <span className="font-semibold text-slate-300 block">Enables (G1=1, G2A=0, G2B=0):</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setDecG1(!decG1)}
                      className={`py-1.5 px-2 rounded text-center border font-mono transition-colors ${
                        decG1 ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      G1: {decG1 ? '1 (HIGH)' : '0'}
                    </button>
                    <button
                      onClick={() => setDecG2A(!decG2A)}
                      className={`py-1.5 px-2 rounded text-center border font-mono transition-colors ${
                        !decG2A ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      G2A: {decG2A ? '1' : '0 (LOW)'}
                    </button>
                    <button
                      onClick={() => setDecG2B(!decG2B)}
                      className={`py-1.5 px-2 rounded text-center border font-mono transition-colors ${
                        !decG2B ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      G2B: {decG2B ? '1' : '0 (LOW)'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-semibold text-slate-300 block">Select Inputs (A14-A12):</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setDecC(!decC)}
                      className={`py-1.5 px-2 rounded text-center border font-mono ${
                        decC ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      C (A14): {decC ? '1' : '0'}
                    </button>
                    <button
                      onClick={() => setDecB(!decB)}
                      className={`py-1.5 px-2 rounded text-center border font-mono ${
                        decB ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      B (A13): {decB ? '1' : '0'}
                    </button>
                    <button
                      onClick={() => setDecA(!decA)}
                      className={`py-1.5 px-2 rounded text-center border font-mono ${
                        decA ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      A (A12): {decA ? '1' : '0'}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Decoder Status:</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${decResult.enabled ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'}`}>
                      {decResult.enabled ? 'ACTIVE ENABLED' : 'DISABLED'}
                    </span>
                  </div>

                  {decResult.enabled && (
                    <>
                      <div className="flex justify-between items-center text-cyan-300 font-mono">
                        <span>Active Output Pin:</span>
                        <span className="font-bold text-sm bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                          Y{decResult.activeOutputIndex}_bar (Pin {15 - decResult.activeOutputIndex})
                        </span>
                      </div>
                      {epromRange && (
                        <div className="pt-2 border-t border-slate-800 text-slate-300 font-mono">
                          <span className="text-slate-400 block text-[11px]">2732 EPROM (4KB) Range:</span>
                          <span className="text-emerald-400 font-bold">{epromRange.startHex} – {epromRange.endHex}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <button
                  onClick={() => onNavigateToExam('exam-2024-q3')}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg font-medium transition-colors flex items-center justify-center gap-1 text-xs"
                >
                  View Exam Q3 Question &amp; Schematic
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Tool 3: 7-Segment Hex Look-up Table Generator */}
            {selectedUnitId === 'unit3' && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Toggle segments (a-g) to generate common-cathode display codes required for Exam Q7.
                </p>

                {/* 7-Segment SVG Visualizer */}
                <div className="flex justify-center p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <svg width="120" height="150" viewBox="0 0 100 130" className="select-none">
                    {/* a */}
                    <rect
                      x="20" y="10" width="60" height="10" rx="3"
                      fill={segments.a ? '#38bdf8' : '#1e293b'}
                      className="cursor-pointer hover:opacity-80 transition-colors"
                      onClick={() => setSegments({ ...segments, a: !segments.a })}
                    />
                    {/* b */}
                    <rect
                      x="80" y="20" width="10" height="40" rx="3"
                      fill={segments.b ? '#38bdf8' : '#1e293b'}
                      className="cursor-pointer hover:opacity-80 transition-colors"
                      onClick={() => setSegments({ ...segments, b: !segments.b })}
                    />
                    {/* c */}
                    <rect
                      x="80" y="70" width="10" height="40" rx="3"
                      fill={segments.c ? '#38bdf8' : '#1e293b'}
                      className="cursor-pointer hover:opacity-80 transition-colors"
                      onClick={() => setSegments({ ...segments, c: !segments.c })}
                    />
                    {/* d */}
                    <rect
                      x="20" y="110" width="60" height="10" rx="3"
                      fill={segments.d ? '#38bdf8' : '#1e293b'}
                      className="cursor-pointer hover:opacity-80 transition-colors"
                      onClick={() => setSegments({ ...segments, d: !segments.d })}
                    />
                    {/* e */}
                    <rect
                      x="10" y="70" width="10" height="40" rx="3"
                      fill={segments.e ? '#38bdf8' : '#1e293b'}
                      className="cursor-pointer hover:opacity-80 transition-colors"
                      onClick={() => setSegments({ ...segments, e: !segments.e })}
                    />
                    {/* f */}
                    <rect
                      x="10" y="20" width="10" height="40" rx="3"
                      fill={segments.f ? '#38bdf8' : '#1e293b'}
                      className="cursor-pointer hover:opacity-80 transition-colors"
                      onClick={() => setSegments({ ...segments, f: !segments.f })}
                    />
                    {/* g */}
                    <rect
                      x="20" y="60" width="60" height="10" rx="3"
                      fill={segments.g ? '#38bdf8' : '#1e293b'}
                      className="cursor-pointer hover:opacity-80 transition-colors"
                      onClick={() => setSegments({ ...segments, g: !segments.g })}
                    />
                  </svg>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1 font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>Active Segments:</span>
                    <span className="text-cyan-400 font-bold">
                      {Object.entries(segments).filter(([_, v]) => v).map(([k]) => k).join(', ') || 'None'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Common Cathode Code:</span>
                    <span className="text-emerald-400 font-bold text-sm">{calc7SegHex()}</span>
                  </div>
                </div>

                <button
                  onClick={() => onNavigateToExam('exam-2024-q7')}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg font-medium transition-colors flex items-center justify-center gap-1 text-xs"
                >
                  View Exam Q7 Keypad &amp; Display Solution
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Tool 4: Mode 2 Vector Calculator */}
            {selectedUnitId === 'unit4' && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Form the 16-bit vector table address from Register I and peripheral data bus byte (Exam Q4b).
                </p>

                <div className="space-y-2">
                  <label className="text-slate-300 block">Register I (High Byte Hex):</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={regI}
                    onChange={(e) => setRegI(e.target.value.toUpperCase())}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded font-mono text-cyan-400 uppercase"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-slate-300 block">Bus Vector Byte (Low Byte Hex, Bit 0=0):</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={busVector}
                    onChange={(e) => setBusVector(e.target.value.toUpperCase())}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded font-mono text-cyan-400 uppercase"
                  />
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1 font-mono">
                  <div className="text-slate-400">Vector Table Pointer:</div>
                  <div className="text-base text-emerald-400 font-bold">
                    {regI.padStart(2, '0')}{busVector.padStart(2, '0')}H
                  </div>
                  <span className="text-[10px] text-slate-500 block pt-1">
                    CPU fetches 16-bit ISR start address from ({regI}{busVector}H) &amp; ({regI}{busVector}H + 1)
                  </span>
                </div>

                <button
                  onClick={() => onNavigateToExam('exam-2024-q4')}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg font-medium transition-colors flex items-center justify-center gap-1 text-xs"
                >
                  View Exam Q4 Interrupt Modes
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
