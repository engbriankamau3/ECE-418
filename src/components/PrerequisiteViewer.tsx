import React, { useState } from 'react';
import { ECE_382_PREREQUISITE, Ece382Section } from '../data/prerequisiteData';
import {
  Layers, Cpu, Activity, Clock, Binary, Database,
  ArrowRight, CheckCircle2, ChevronRight, Zap, Info, FileText
} from 'lucide-react';

interface Props {
  onNavigateToEce481: () => void;
  onNavigateToLab: (preset?: string) => void;
}

export const PrerequisiteViewer: React.FC<Props> = ({ onNavigateToEce481, onNavigateToLab }) => {
  const [selectedSectionId, setSelectedSectionId] = useState<string>('ece382-arch');

  // Interactive Tool 1: Machine Cycle Waveform State
  const [activeCycleType, setActiveCycleType] = useState<'fetch' | 'read' | 'write'>('fetch');
  const [tStateStep, setTStateStep] = useState<number>(1); // 1 to 4

  // Interactive Tool 2: Addressing Mode Resolver State
  const [selectedMode, setSelectedMode] = useState<string>('indexed');
  const [baseRegValue, setBaseRegValue] = useState<string>('2000');
  const [displacementVal, setDisplacementVal] = useState<number>(5);

  // Interactive Tool 3: SRAM vs EPROM Pin Config
  const [chipType, setChipType] = useState<'sram' | 'eprom'>('sram');
  const [sigCe, setSigCe] = useState<boolean>(true); // active low (true = active/asserted 0)
  const [sigOe, setSigOe] = useState<boolean>(true); // active low read
  const [sigWe, setSigWe] = useState<boolean>(false); // active low write

  const activeSection: Ece382Section =
    ECE_382_PREREQUISITE.sections.find((s) => s.id === selectedSectionId) ||
    ECE_382_PREREQUISITE.sections[0];

  // Addressing mode calculation
  const calcEffectiveAddress = () => {
    const base = parseInt(baseRegValue, 16) || 0x2000;
    switch (selectedMode) {
      case 'immediate':
        return { desc: 'Operand is inside the instruction itself (e.g., 25H)', addr: 'N/A (Immediate byte)' };
      case 'direct':
        return { desc: 'Address specified explicitly in instruction bytes', addr: `${base.toString(16).toUpperCase().padStart(4, '0')}H` };
      case 'reg-indirect':
        return { desc: 'Pointer stored in register pair (e.g., (HL))', addr: `${base.toString(16).toUpperCase().padStart(4, '0')}H` };
      case 'indexed': {
        const eff = (base + displacementVal) & 0xffff;
        return {
          desc: `Base Index (${base.toString(16).toUpperCase()}H) + Signed Displacement (${displacementVal >= 0 ? '+' : ''}${displacementVal})`,
          addr: `${eff.toString(16).toUpperCase().padStart(4, '0')}H`
        };
      }
      case 'relative': {
        const pc = 0x1000;
        const eff = (pc + displacementVal) & 0xffff;
        return {
          desc: `Program Counter PC (${pc.toString(16).toUpperCase()}H) + Signed Offset (${displacementVal})`,
          addr: `${eff.toString(16).toUpperCase().padStart(4, '0')}H`
        };
      }
      default:
        return { desc: 'Direct access', addr: '2000H' };
    }
  };

  const effResult = calcEffectiveAddress();

  // SRAM/EPROM chip action
  const evaluateMemoryBus = () => {
    if (!sigCe) {
      return { status: 'High-Impedance (Chip Deselected)', color: 'text-slate-500', action: 'Data bus floating' };
    }
    if (chipType === 'eprom') {
      if (sigOe) {
        return { status: 'Read Active (Memory Data Gated to Bus)', color: 'text-emerald-400', action: 'Outputs ROM byte onto D0-D7' };
      }
      return { status: 'Idle (Output Disabled)', color: 'text-amber-400', action: 'Data bus floating' };
    } else {
      // SRAM
      if (sigWe) {
        return { status: 'Write Active (Bus Data Latched into RAM)', color: 'text-cyan-400', action: 'Writes D0-D7 into internal memory cell' };
      }
      if (sigOe) {
        return { status: 'Read Active (Memory Data Gated to Bus)', color: 'text-emerald-400', action: 'Outputs RAM byte onto D0-D7' };
      }
      return { status: 'Idle (Deselected / No Read/Write)', color: 'text-slate-400', action: 'Standby mode' };
    }
  };

  const memBusState = evaluateMemoryBus();

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Prerequisite Hero Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden shadow-sm">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-amber-400 uppercase">
            <span>Course Prerequisite</span>
            <span>·</span>
            <span>ECE 382 (3 Units)</span>
            <span>·</span>
            <span className="text-slate-400">Foundation for ECE 481</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Microprocessor Systems &amp; Assembly Language Programming
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Essential foundational coverage of microprocessor architecture, practical hardware limits, bus timing diagrams, machine execution cycles, addressing modes, assembler aids, and static RAM/ROM memory interfacing.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={onNavigateToEce481}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-1.5 shadow-sm"
            >
              <span>Proceed to Advanced Course: ECE 481</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigateToLab('q1-trace')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Test Machine Cycles in Virtual Lab</span>
            </button>
          </div>
        </div>
      </div>

      {/* Course Syllabus Source Document Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-800/60 text-amber-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-200">Official Curriculum Prerequisite: ECE 382</h4>
            <p className="text-xs text-slate-400">
              Department of Electrical &amp; Telecommunications Engineering syllabus specifications.
            </p>
          </div>
        </div>

        <a
          href="/public/assets/aistudio/image_52baea54.png"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 transition-colors whitespace-nowrap"
        >
          <span>View Syllabus Attachment</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Section Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {ECE_382_PREREQUISITE.sections.map((sec) => {
          const isActive = sec.id === selectedSectionId;
          return (
            <button
              key={sec.id}
              onClick={() => setSelectedSectionId(sec.id)}
              className={`text-left p-4 rounded-xl border transition-all ${
                isActive
                  ? 'bg-amber-950/30 border-amber-500/60 text-white shadow-sm ring-1 ring-amber-500/30'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase text-amber-400">
                <Layers className="w-4 h-4" />
                <span>Module {sec.unitTitle.split('.')[0]}</span>
              </div>
              <h3 className="font-semibold text-sm line-clamp-2 text-slate-100">{sec.unitTitle}</h3>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Theory & Interactive Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 Cols: Structured Theory Topics */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
              Curriculum Core Notes
            </span>
            <h2 className="text-xl font-bold text-white">{activeSection.unitTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{activeSection.summary}</p>
          </div>

          <div className="space-y-4">
            {activeSection.topics.map((t, idx) => (
              <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="border-b border-slate-800 pb-2.5">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-950/80 text-amber-300 text-xs flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    {t.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{t.description}</p>

                <div className="bg-slate-950/80 p-3.5 rounded-lg border border-slate-800 font-mono text-xs text-amber-200/90 leading-relaxed">
                  <span className="text-amber-400 font-semibold block mb-1">Architecture &amp; Math Principles:</span>
                  {t.technicalDetails}
                </div>

                <div className="flex items-start gap-2 bg-slate-950/60 border border-slate-800/80 p-3 rounded-lg text-xs text-slate-300">
                  <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-cyan-300">Engineering Application Example: </span>
                    {t.practicalExample}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Live ECE 382 Foundation Explorers */}
        <div className="lg:col-span-5 space-y-6">
          {/* Interactive Tool Container */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 sticky top-4">
            <div className="flex items-center gap-2 text-amber-400 border-b border-slate-800 pb-3">
              <Activity className="w-5 h-5" />
              <h3 className="font-semibold text-sm text-white">Prerequisite Laboratory Workbench</h3>
            </div>

            {/* Tool A: Machine Cycles & Bus Timing Analyzer */}
            {selectedSectionId === 'ece382-instructions' && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Step through clock states (T1 to T4) to inspect bus synchronization during an Opcode Fetch (M1), Memory Read, or Write cycle.
                </p>

                <div className="flex gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800">
                  {(['fetch', 'read', 'write'] as const).map((cycle) => (
                    <button
                      key={cycle}
                      onClick={() => {
                        setActiveCycleType(cycle);
                        setTStateStep(1);
                      }}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        activeCycleType === cycle
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cycle === 'fetch' ? 'M1 Fetch' : cycle === 'read' ? 'Memory Read' : 'Memory Write'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-semibold">T-State Clock Step:</span>
                  <div className="flex gap-1 font-mono">
                    {[1, 2, 3, 4].map((step) => (
                      <button
                        key={step}
                        onClick={() => setTStateStep(step)}
                        className={`w-7 h-7 rounded text-xs font-bold border transition-colors ${
                          tStateStep === step
                            ? 'bg-amber-600 border-amber-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        T{step}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bus Signal Waveform State */}
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2 font-mono text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">CLK Pulse:</span>
                    <span className="text-cyan-400 font-bold">Square Wave Pulse (T{tStateStep})</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Address Bus (A0-A15):</span>
                    <span className="text-emerald-400 font-bold">
                      {tStateStep === 1
                        ? 'PLACING VALID ADDRESS (PC)'
                        : 'STABLE ADDRESS LATCHED'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Control Line MREQ_bar:</span>
                    <span className={`font-bold ${tStateStep >= 2 ? 'text-amber-400' : 'text-slate-500'}`}>
                      {tStateStep >= 2 ? 'LOW (0 - ACTIVE)' : 'HIGH (1 - INACTIVE)'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">
                      Control Line {activeCycleType === 'write' ? 'WR_bar' : 'RD_bar'}:
                    </span>
                    <span className={`font-bold ${tStateStep >= 2 && tStateStep <= 3 ? 'text-amber-400' : 'text-slate-500'}`}>
                      {tStateStep >= 2 && tStateStep <= 3 ? 'LOW (0 - ACTIVE READ/WRITE)' : 'HIGH (1 - INACTIVE)'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-800 pt-1.5">
                    <span className="text-slate-400">Data Bus (D0-D7):</span>
                    <span className="text-cyan-300 font-bold">
                      {tStateStep === 1
                        ? 'High-Z (Tri-Stated)'
                        : tStateStep === 2
                        ? 'Memory Accessing...'
                        : tStateStep === 3
                        ? 'VALID DATA GATED / LATCHED'
                        : 'Cycle Terminating'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Tool B: Addressing Mode Resolver */}
            {selectedSectionId === 'ece382-arch' && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Select an addressing mode to calculate the effective address ($EA$) and see how the CPU resolves operands.
                </p>

                <div className="space-y-1.5">
                  <span className="text-slate-300 font-semibold block">Select Addressing Mode:</span>
                  <select
                    value={selectedMode}
                    onChange={(e) => setSelectedMode(e.target.value)}
                    className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded font-medium focus:outline-none"
                  >
                    <option value="immediate">Immediate Addressing (e.g. LD A, 25H)</option>
                    <option value="direct">Direct / Absolute Addressing (e.g. LD A, (4000H))</option>
                    <option value="reg-indirect">Register Indirect Addressing (e.g. LD A, (HL))</option>
                    <option value="indexed">Indexed Addressing (e.g. LD A, (IX+05H))</option>
                    <option value="relative">Relative Addressing (e.g. JR NZ, -10)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-400 block mb-1">Base Pointer (Hex):</label>
                    <input
                      type="text"
                      maxLength={4}
                      value={baseRegValue}
                      onChange={(e) => setBaseRegValue(e.target.value.toUpperCase())}
                      className="w-full p-2 bg-slate-950 border border-slate-800 text-cyan-400 font-mono rounded uppercase"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Displacement d (-128 to 127):</label>
                    <input
                      type="number"
                      min="-128"
                      max="127"
                      value={displacementVal}
                      onChange={(e) => setDisplacementVal(Number(e.target.value))}
                      className="w-full p-2 bg-slate-950 border border-slate-800 text-cyan-400 font-mono rounded"
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono space-y-1.5">
                  <div className="text-slate-400 text-[11px]">Effective Address Calculation:</div>
                  <div className="text-emerald-400 font-bold text-sm">{effResult.addr}</div>
                  <div className="text-slate-400 text-[11px] font-sans pt-1 border-t border-slate-800">
                    {effResult.desc}
                  </div>
                </div>
              </div>
            )}

            {/* Tool C: Static RAM vs EPROM Interfacing Sandbox */}
            {selectedSectionId === 'ece382-interfacing' && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-400">
                  Toggle memory control signals (CE_bar, OE_bar, WE_bar) on Static RAM (6264) and EPROM (2732).
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => setChipType('sram')}
                    className={`flex-1 py-1.5 rounded border font-semibold ${
                      chipType === 'sram'
                        ? 'bg-amber-950 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Static RAM (SRAM 6264)
                  </button>
                  <button
                    onClick={() => setChipType('eprom')}
                    className={`flex-1 py-1.5 rounded border font-semibold ${
                      chipType === 'eprom'
                        ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    EPROM (2732 / 2764)
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 font-mono">
                  <button
                    onClick={() => setSigCe(!sigCe)}
                    className={`p-2 rounded border text-center transition-colors ${
                      sigCe ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    CE_bar: {sigCe ? '0 (ACTIVE)' : '1'}
                  </button>
                  <button
                    onClick={() => {
                      setSigOe(!sigOe);
                      if (!sigOe) setSigWe(false);
                    }}
                    className={`p-2 rounded border text-center transition-colors ${
                      sigOe ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    OE_bar: {sigOe ? '0 (READ)' : '1'}
                  </button>
                  <button
                    disabled={chipType === 'eprom'}
                    onClick={() => {
                      setSigWe(!sigWe);
                      if (!sigWe) setSigOe(false);
                    }}
                    className={`p-2 rounded border text-center transition-colors ${
                      chipType === 'eprom'
                        ? 'opacity-30 bg-slate-900 border-slate-800 text-slate-600'
                        : sigWe
                        ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    WE_bar: {chipType === 'eprom' ? 'N/A' : sigWe ? '0 (WRITE)' : '1'}
                  </button>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono space-y-1">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Memory Response:</span>
                    <span className={`font-bold ${memBusState.color}`}>{memBusState.status}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-sans pt-1 border-t border-slate-800">
                    Action: {memBusState.action}
                  </div>
                </div>
              </div>
            )}

            {/* Quick jump to ECE 481 Lab */}
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => onNavigateToLab('q2-polling')}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg font-medium transition-colors flex items-center justify-center gap-1.5 text-xs border border-slate-700"
              >
                <span>Launch ECE 481 Hardware Simulation Lab</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
