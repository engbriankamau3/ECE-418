import React, { useState } from 'react';
import { SyllabusViewer } from './components/SyllabusViewer';
import { PrerequisiteViewer } from './components/PrerequisiteViewer';
import { VirtualLab } from './components/VirtualLab';
import { ExamTutor } from './components/ExamTutor';
import { Z80_INSTRUCTIONS_QUICK_REF } from './data/examData';
import { Cpu, Terminal, GraduationCap, BookOpen, Layers, Code, Zap, BookCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'prereq' | 'theory' | 'lab' | 'exam' | 'reference'>('theory');
  const [labPreset, setLabPreset] = useState<string>('q2-polling');
  const [targetExamQ, setTargetExamQ] = useState<string>('exam-2024-q1');

  const handleNavigateToLab = (preset = 'q2-polling') => {
    setLabPreset(preset);
    setActiveTab('lab');
  };

  const handleNavigateToExam = (qId = 'exam-2024-q1') => {
    setTargetExamQ(qId);
    setActiveTab('exam');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Universal Top Bar Contract: Zone 1 (Wordmark) - Zone 2 (Clean single-line links) - Zone 3 (1 primary CTA) */}
      <header className="border-b border-slate-800/80 bg-slate-900/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Wordmark */}
          <button
            onClick={() => setActiveTab('theory')}
            className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-600/30 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Cpu className="w-4 h-4" />
            </div>
            <span>Microprocessor Systems</span>
          </button>

          {/* Zone 2: Single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              onClick={() => setActiveTab('prereq')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeTab === 'prereq' ? 'text-amber-400 font-semibold' : ''
              }`}
            >
              <BookCheck className="w-4 h-4" />
              <span>ECE 382 Prerequisite</span>
            </button>
            <button
              onClick={() => setActiveTab('theory')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'theory' ? 'text-cyan-400 font-semibold' : ''
              }`}
            >
              ECE 481 Modules
            </button>
            <button
              onClick={() => setActiveTab('lab')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'lab' ? 'text-cyan-400 font-semibold' : ''
              }`}
            >
              Virtual Lab
            </button>
            <button
              onClick={() => setActiveTab('exam')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'exam' ? 'text-cyan-400 font-semibold' : ''
              }`}
            >
              Exam Practicum &amp; AI
            </button>
            <button
              onClick={() => setActiveTab('reference')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'reference' ? 'text-cyan-400 font-semibold' : ''
              }`}
            >
              Z80 Reference
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleNavigateToLab('q2-polling')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-sm"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Launch Lab</span>
            </button>
          </div>
        </div>

        {/* Mobile secondary navigation strip */}
        <div className="lg:hidden flex items-center justify-start gap-1 border-t border-slate-800/60 px-3 py-2 text-xs font-medium text-slate-400 bg-slate-900/50 overflow-x-auto">
          <button
            onClick={() => setActiveTab('prereq')}
            className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'prereq' ? 'text-amber-400 bg-slate-800 font-semibold' : ''}`}
          >
            ECE 382 Prereq
          </button>
          <button
            onClick={() => setActiveTab('theory')}
            className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'theory' ? 'text-cyan-400 bg-slate-800 font-semibold' : ''}`}
          >
            ECE 481 Modules
          </button>
          <button
            onClick={() => setActiveTab('lab')}
            className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'lab' ? 'text-cyan-400 bg-slate-800 font-semibold' : ''}`}
          >
            Virtual Lab
          </button>
          <button
            onClick={() => setActiveTab('exam')}
            className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'exam' ? 'text-cyan-400 bg-slate-800 font-semibold' : ''}`}
          >
            Exam Practicum
          </button>
          <button
            onClick={() => setActiveTab('reference')}
            className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'reference' ? 'text-cyan-400 bg-slate-800 font-semibold' : ''}`}
          >
            Z80 Reference
          </button>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'prereq' && (
          <PrerequisiteViewer
            onNavigateToEce481={() => setActiveTab('theory')}
            onNavigateToLab={handleNavigateToLab}
          />
        )}

        {activeTab === 'theory' && (
          <SyllabusViewer
            onNavigateToLab={handleNavigateToLab}
            onNavigateToExam={handleNavigateToExam}
            onNavigateToPrereq={() => setActiveTab('prereq')}
          />
        )}

        {activeTab === 'lab' && (
          <VirtualLab
            presetId={labPreset}
            onNavigateToExam={handleNavigateToExam}
          />
        )}

        {activeTab === 'exam' && (
          <ExamTutor
            onNavigateToLab={handleNavigateToLab}
            initialQuestionId={targetExamQ}
          />
        )}

        {activeTab === 'reference' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase text-cyan-400 mb-1">
                <Code className="w-4 h-4" />
                <span>Standard Examination Documentation</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Zilog Z80 Instruction Set &amp; T-State Timing Table
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Official reference sheet provided in Moi University examinations (ECE 481, pages 5–7). Each entry details the mnemonic, addressing mode, functional operation, and clock cycles (T-states).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
              {Z80_INSTRUCTIONS_QUICK_REF.map((inst, i) => (
                <div key={i} className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                  <div className="flex justify-between items-center text-cyan-300 font-bold text-sm">
                    <span>{inst.mnemonic}</span>
                    <span className="text-[11px] text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {inst.tStates} T-States
                    </span>
                  </div>
                  <p className="text-slate-300 font-sans text-xs pt-1 leading-relaxed">
                    {inst.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Quiet University Course Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-400 font-sans">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span>ECE 382 (Prerequisite) &amp; ECE 481 (Advanced Interfacing)</span>
            <span className="mx-2">·</span>
            <span>Moi University School of Engineering</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => setActiveTab('prereq')} className="hover:text-slate-200">ECE 382</button>
            <button onClick={() => setActiveTab('theory')} className="hover:text-slate-200">ECE 481</button>
            <button onClick={() => setActiveTab('lab')} className="hover:text-slate-200">Lab</button>
            <button onClick={() => setActiveTab('exam')} className="hover:text-slate-200">Exam Tutor</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
