import React, { useState, useEffect, useRef } from 'react';
import { Z80Simulator } from '../simulator/z80Engine';
import { evaluate74LS138, getEpromRangeForOutput } from '../simulator/decoderLogic';
import {
  Play, Pause, RotateCcw, SkipForward, Cpu,
  Sliders, Layers, Terminal, Activity, Eye, Zap, BookOpen
} from 'lucide-react';

interface Props {
  presetId?: string;
  onNavigateToExam?: (questionId: string) => void;
}

const PRESET_PROGRAMS: { [key: string]: { title: string; code: string; defaultPort1?: number; targetMem?: number; targetVal?: number } } = {
  'q2-polling': {
    title: 'Exam Q2 / CAT II Q1: Continuous Polling Port 1 & 1s Delay',
    code: `; ECE 481 Exam Q2: Continuous Polling Port 1 vs Memory (4000H)
; 1MHz Clock: Delay Subroutine simulates 1-second interval
        LD SP, 23FFH        ; Initialize stack pointer
        LD HL, 4000H        ; Reference address in RAM

POLL:   IN A, (01H)         ; Read 8-bit input from Port 1 DIP switches
        CP (HL)             ; Compare Accumulator with byte at 4000H
        JP Z, MATCH         ; If equal, branch to MATCH

MISMATCH:
        LD B, 05H           ; Repeat 5 times
LOOP_MIS:
        LD A, 0F0H          ; Mismatch pattern: F0H
        OUT (02H), A        ; Output to Port 2 LEDs
        CALL DELAY_1S       ; 1-second delay
        DJNZ LOOP_MIS       ; Decrement B and loop
        JP POLL             ; Return to continuous polling

MATCH:
        LD B, 05H           ; Repeat 5 times
LOOP_MAT:
        LD A, 00FH          ; Match pattern: 0FH
        OUT (02H), A        ; Output to Port 2 LEDs
        CALL DELAY_1S       ; 1-second delay
        DJNZ LOOP_MAT       ; Decrement B and loop
        JP POLL             ; Return to continuous polling

DELAY_1S:
        PUSH BC             ; Save registers
        PUSH DE
        LD C, 03H           ; Outer loop count
D_OUTER:
        LD DE, 0500H        ; Inner loop count
D_INNER:
        DEC DE
        LD A, D
        OR E
        JP NZ, D_INNER
        DEC C
        JP NZ, D_OUTER
        POP DE
        POP BC
        RET`,
    defaultPort1: 0x55,
    targetMem: 0x4000,
    targetVal: 0x55,
  },
  'q1-swap': {
    title: 'Exam Q1(c): Exchange Memory 22A2H & 2110H Using Stack',
    code: `; ECE 481 Exam Q1(c): Swap contents of 22A2H and 2110H
; Memory range: 2000H to 23FFH
        LD SP, 23FFH        ; Stack Pointer at top of RAM
        LD HL, 22A2H        ; Pointer to 22A2H (Initial = AAH)
        LD BC, 2110H        ; Pointer to 2110H (Initial = 3CH)
        LD A, (HL)          ; Read byte from 22A2H
        PUSH AF             ; Push 22A2H byte onto stack
        LD A, (BC)          ; Read byte from 2110H
        LD (HL), A          ; Store 2110H byte into 22A2H
        POP AF              ; Retrieve original 22A2H byte
        LD (BC), A          ; Store original 22A2H byte into 2110H
        HALT`,
    targetMem: 0x22A2,
    targetVal: 0xAA,
  },
  'q1-trace': {
    title: 'Exam Q1(d): Stack Pointer & Memory Trace Loop',
    code: `; ECE 481 Exam Q1(d): Trace Stack Pointer & Memory 2190H-2199H
        LD SP, 219AH        ; Stack pointer starts at 219AH
        XOR A               ; Clear A to 00H
        LD H, A             ; H = 00H
        LD L, A             ; L = 00H (HL = 0000H)
        LD B, 05H           ; Loop counter = 5
LOOP:   PUSH HL             ; Decrement SP by 2, push 0000H
        DEC B               ; Decrement counter
        JP NZ, LOOP         ; Loop until B = 0
        HALT`,
  },
  'q7-keypad': {
    title: 'Exam Q7: Keypad Scan & 7-Segment Lookup Output',
    code: `; ECE 481 Exam Q7: Keypad binary reading & 7-segment display
; Port 1 = Keypad input (Bit active low)
; Port 2 = 7-Segment output (Common Cathode a-g)
SCAN:   IN A, (01H)         ; Read Port 1 DIP switches / Keypad
        AND 07H             ; Mask lower 3 bits (Keys 0-7)
        LD HL, SEGTAB       ; Point to 7-segment lookup table
        LD E, A
        LD D, 00H
        ADD HL, DE          ; Address = SEGTAB + Key index
        LD A, (HL)          ; Read segment pattern
        OUT (02H), A        ; Output to Port 2 LEDs / 7-Segment
        HALT

; Common Cathode Table for 0, 1, 2, 3, 4, 5, 6, 7
SEGTAB: NOP
        NOP
        NOP`,
    defaultPort1: 0x03,
  }
};

export const VirtualLab: React.FC<Props> = ({ presetId = 'q2-polling', onNavigateToExam }) => {
  const [activePreset, setActivePreset] = useState<string>(presetId);
  const [sourceCode, setSourceCode] = useState<string>(
    PRESET_PROGRAMS[presetId]?.code || PRESET_PROGRAMS['q2-polling'].code
  );

  // Z80 Engine instance in ref
  const simRef = useRef<Z80Simulator>(new Z80Simulator());
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [runSpeedMs, setRunSpeedMs] = useState<number>(300);
  const [memInspectAddr, setMemInspectAddr] = useState<string>('4000');
  const [forceUpdate, setForceUpdate] = useState<number>(0);

  // Debounce interactive simulation state
  const [debounceRaw, setDebounceRaw] = useState<number>(0);
  const [debounceLatched, setDebounceLatched] = useState<number>(0);
  const [isBouncing, setIsBouncing] = useState<boolean>(false);

  // 74LS138 Lab state
  const [addrBusA15, setAddrBusA15] = useState<boolean>(false);
  const [addrBusA14, setAddrBusA14] = useState<boolean>(false);
  const [addrBusA13, setAddrBusA13] = useState<boolean>(false);
  const [addrBusA12, setAddrBusA12] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize preset
  useEffect(() => {
    loadPreset(activePreset);
  }, [activePreset]);

  const loadPreset = (id: string) => {
    const preset = PRESET_PROGRAMS[id] || PRESET_PROGRAMS['q2-polling'];
    setSourceCode(preset.code);
    const sim = new Z80Simulator();
    if (preset.defaultPort1 !== undefined) {
      sim.ioPorts.port1Input = preset.defaultPort1;
    }
    if (preset.targetMem !== undefined && preset.targetVal !== undefined) {
      sim.memory[preset.targetMem] = preset.targetVal;
    }
    // Specific setup for Q1(c)
    if (id === 'q1-swap') {
      sim.memory[0x22A2] = 0xAA;
      sim.memory[0x2110] = 0x3C;
      setMemInspectAddr('22A0');
    } else if (id === 'q1-trace') {
      setMemInspectAddr('2190');
    } else {
      setMemInspectAddr('4000');
    }
    sim.parseProgram(preset.code);
    simRef.current = sim;
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setForceUpdate((v) => v + 1);
  };

  const handleStep = () => {
    const res = simRef.current.step();
    setForceUpdate((v) => v + 1);
    if (res.done && isRunning) {
      setIsRunning(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleToggleRun = () => {
    if (isRunning) {
      setIsRunning(false);
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      setIsRunning(true);
      timerRef.current = setInterval(() => {
        const res = simRef.current.step();
        setForceUpdate((v) => v + 1);
        if (res.done) {
          setIsRunning(false);
          if (timerRef.current) clearInterval(timerRef.current);
        }
      }, runSpeedMs);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleReset = () => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    loadPreset(activePreset);
  };

  const handleAssemble = () => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    simRef.current.reset();
    simRef.current.parseProgram(sourceCode);
    setForceUpdate((v) => v + 1);
  };

  // Toggle Port 1 DIP switch bit
  const handleTogglePort1Bit = (bit: number) => {
    const current = simRef.current.ioPorts.port1Input;
    const updated = current ^ (1 << bit);
    simRef.current.ioPorts.port1Input = updated;
    setForceUpdate((v) => v + 1);
  };

  // Debounce click simulation
  const handleTriggerDebounce = () => {
    if (isBouncing) return;
    setIsBouncing(true);
    let bounces = 0;
    const interval = setInterval(() => {
      setDebounceRaw(Math.random() > 0.5 ? 1 : 0);
      bounces++;
      if (bounces > 6) {
        clearInterval(interval);
        setDebounceRaw(1);
        setDebounceLatched(1);
        setIsBouncing(false);
      }
    }, 20);
  };

  const handleResetDebounce = () => {
    setDebounceRaw(0);
    setDebounceLatched(0);
  };

  const sim = simRef.current;
  const flags = sim.getFlags();
  const currentPc = sim.registers.pc;
  const currentInstr = sim.program[currentPc]?.rawText || (sim.registers.halted ? 'HALT (Execution Stopped)' : 'End of Code');

  // Decode 74LS138 state using address lines
  const decState = evaluate74LS138(addrBusA12, addrBusA13, addrBusA14, true, addrBusA15, false);
  const epromInfo = decState.activeOutputIndex >= 0 ? getEpromRangeForOutput(decState.activeOutputIndex) : null;

  // Inspect 16 bytes of memory
  const parsedMemAddr = parseInt(memInspectAddr, 16) || 0x4000;
  const memSlice: { addr: number; hexAddr: string; val: number; hexVal: string }[] = [];
  for (let offset = 0; offset < 16; offset++) {
    const a = (parsedMemAddr + offset) & 0xffff;
    const v = sim.memory[a];
    memSlice.push({
      addr: a,
      hexAddr: a.toString(16).toUpperCase().padStart(4, '0') + 'H',
      val: v,
      hexVal: v.toString(16).toUpperCase().padStart(2, '0') + 'H',
    });
  }

  // Stack trace around SP
  const stackTop = sim.registers.sp;
  const stackItems: { addr: number; hexAddr: string; val: number; isTop: boolean }[] = [];
  for (let i = -4; i <= 6; i += 2) {
    const a = (stackTop + i) & 0xffff;
    const low = sim.memory[a];
    const high = sim.memory[(a + 1) & 0xffff];
    const word = (high << 8) | low;
    stackItems.push({
      addr: a,
      hexAddr: a.toString(16).toUpperCase().padStart(4, '0') + 'H',
      val: word,
      isTop: i === 0,
    });
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Workbench Header & Preset Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-cyan-400">
            <Cpu className="w-4 h-4" />
            <span>Virtual Hardware Simulation Laboratory</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-1">
            Z80 Core, Bus &amp; Peripheral Interface Workbench
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Load Exam Circuit Preset:</span>
          <select
            value={activePreset}
            onChange={(e) => setActivePreset(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="q2-polling">Exam Q2: Polling Port 1 &amp; 1s Delay</option>
            <option value="q1-swap">Exam Q1(c): 22A2H / 2110H Stack Swap</option>
            <option value="q1-trace">Exam Q1(d): Stack Pointer &amp; Memory Trace</option>
            <option value="q7-keypad">Exam Q7: Keypad &amp; 7-Segment Decoder</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Code Editor / Hardware Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Assembly Editor, Control Toolbar, & Execution Logs */}
        <div className="lg:col-span-5 space-y-4">
          {/* Controls Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleToggleRun}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  isRunning
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isRunning ? 'Pause' : 'Run'}</span>
              </button>

              <button
                onClick={handleStep}
                disabled={isRunning}
                className="px-3 py-1.5 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Step</span>
              </button>

              <button
                onClick={handleReset}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition-colors"
                title="Reset CPU & Memory"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Throttle:</span>
              <select
                value={runSpeedMs}
                onChange={(e) => setRunSpeedMs(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded px-2 py-1 font-mono"
              >
                <option value={50}>Fast (50ms)</option>
                <option value={300}>Normal (300ms)</option>
                <option value={800}>Slow (800ms)</option>
              </select>
            </div>
          </div>

          {/* Assembly Code Editor */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[340px]">
            <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-mono text-cyan-400 font-semibold flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" />
                Z80 Source Editor
              </span>
              <button
                onClick={handleAssemble}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded font-mono transition-colors"
              >
                Assemble &amp; Reload
              </button>
            </div>
            <textarea
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              spellCheck={false}
              className="flex-1 w-full p-3.5 bg-slate-950 text-slate-200 font-mono text-xs leading-relaxed resize-none focus:outline-none"
            />
          </div>

          {/* Current Instruction & Execution Status Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-1.5">
            <div className="flex justify-between items-center text-slate-400">
              <span>Program Counter (PC):</span>
              <span className="text-cyan-400 font-bold">
                {currentPc.toString(16).toUpperCase().padStart(4, '0')}H (Line {sim.program[currentPc]?.lineNumber || '-'})
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Next Instruction:</span>
              <span className="text-emerald-400 font-semibold truncate max-w-[280px]">
                {currentInstr}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-400 pt-1 border-t border-slate-800">
              <span>Accumulated T-States (1MHz):</span>
              <span className="text-amber-400 font-bold">{sim.registers.tStates.toLocaleString()} cycles</span>
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Hardware I/O Bench & Registers */}
        <div className="lg:col-span-7 space-y-4">
          {/* CPU Register File */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide flex items-center gap-1.5">
                <Cpu className="w-4 h-4" />
                Z80 Internal Registers
              </span>
              <span className="text-[11px] text-slate-400 font-mono">16-bit Architecture</span>
            </div>

            {/* 8-bit Main Register Pairs */}
            <div className="grid grid-cols-4 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Accumulator (A)</div>
                <div className="text-base text-cyan-400 font-bold">
                  {sim.registers.a.toString(16).toUpperCase().padStart(2, '0')}H
                </div>
                <div className="text-[10px] text-slate-500 font-sans">Dec: {sim.registers.a}</div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Pair BC</div>
                <div className="text-base text-cyan-400 font-bold">
                  {sim.getBC().toString(16).toUpperCase().padStart(4, '0')}H
                </div>
                <div className="text-[10px] text-slate-500 font-sans">B:{sim.registers.b.toString(16).toUpperCase().padStart(2, '0')} C:{sim.registers.c.toString(16).toUpperCase().padStart(2, '0')}</div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Pair DE</div>
                <div className="text-base text-cyan-400 font-bold">
                  {sim.getDE().toString(16).toUpperCase().padStart(4, '0')}H
                </div>
                <div className="text-[10px] text-slate-500 font-sans">D:{sim.registers.d.toString(16).toUpperCase().padStart(2, '0')} E:{sim.registers.e.toString(16).toUpperCase().padStart(2, '0')}</div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Pair HL (Pointer)</div>
                <div className="text-base text-cyan-400 font-bold">
                  {sim.getHL().toString(16).toUpperCase().padStart(4, '0')}H
                </div>
                <div className="text-[10px] text-slate-500 font-sans">H:{sim.registers.h.toString(16).toUpperCase().padStart(2, '0')} L:{sim.registers.l.toString(16).toUpperCase().padStart(2, '0')}</div>
              </div>
            </div>

            {/* 16-Bit Pointers: SP & PC */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">Stack Pointer (SP):</span>
                <span className="text-emerald-400 font-bold text-sm">
                  {sim.registers.sp.toString(16).toUpperCase().padStart(4, '0')}H
                </span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">Program Counter (PC):</span>
                <span className="text-emerald-400 font-bold text-sm">
                  {sim.registers.pc.toString(16).toUpperCase().padStart(4, '0')}H
                </span>
              </div>
            </div>

            {/* Condition Flags */}
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400 text-[11px]">Flags (F):</span>
              <div className="flex gap-2">
                {[
                  { label: 'S', active: flags.s },
                  { label: 'Z', active: flags.z },
                  { label: 'H', active: flags.h },
                  { label: 'P/V', active: flags.pv },
                  { label: 'N', active: flags.n },
                  { label: 'C', active: flags.c },
                ].map((f) => (
                  <span
                    key={f.label}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      f.active ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-slate-900 text-slate-600'
                    }`}
                  >
                    {f.label}: {f.active ? '1' : '0'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Hardware I/O Ports: Port 1 DIP Switches & Port 2 LEDs */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide flex items-center gap-1.5">
                <Sliders className="w-4 h-4" />
                Interactive Peripheral Ports (Exam Q2 &amp; Q7)
              </span>
              <span className="text-xs text-slate-400">Live Bus Signals</span>
            </div>

            {/* Input Port 1 DIP Switches */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300">
                  Input Port 1 (Address 01H - 8-Bit DIP Switches):
                </span>
                <span className="font-mono text-cyan-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  HEX: {sim.ioPorts.port1Input.toString(16).toUpperCase().padStart(2, '0')}H ({sim.ioPorts.port1Input})
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1.5 p-3 bg-slate-950 rounded-lg border border-slate-800">
                {[7, 6, 5, 4, 3, 2, 1, 0].map((bit) => {
                  const isOn = (sim.ioPorts.port1Input & (1 << bit)) !== 0;
                  return (
                    <button
                      key={bit}
                      onClick={() => handleTogglePort1Bit(bit)}
                      className={`flex flex-col items-center justify-center p-2 rounded border transition-all ${
                        isOn
                          ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 shadow-sm'
                          : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <span className="text-[10px] font-mono text-slate-400">D{bit}</span>
                      <span className="text-xs font-bold font-mono mt-1">{isOn ? '1' : '0'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Output Port 2 LEDs */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300">
                  Output Port 2 (Address 02H - LED Display Bank):
                </span>
                <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  HEX: {sim.ioPorts.port2Output.toString(16).toUpperCase().padStart(2, '0')}H ({sim.ioPorts.port2Output})
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1.5 p-3 bg-slate-950 rounded-lg border border-slate-800">
                {[7, 6, 5, 4, 3, 2, 1, 0].map((bit) => {
                  const isOn = (sim.ioPorts.port2Output & (1 << bit)) !== 0;
                  return (
                    <div
                      key={bit}
                      className="flex flex-col items-center justify-center p-2 rounded bg-slate-900 border border-slate-800"
                    >
                      <span className="text-[10px] font-mono text-slate-400">L{bit}</span>
                      <div
                        className={`w-3.5 h-3.5 rounded-full mt-1.5 transition-all ${
                          isOn
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                            : 'bg-slate-800 border border-slate-700'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Memory Hex Viewer & Stack Pointer Inspector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Memory Viewer */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  Memory Inspector
                </span>
                <div className="flex items-center gap-1 font-mono text-xs">
                  <span className="text-slate-500">Addr:</span>
                  <input
                    type="text"
                    maxLength={4}
                    value={memInspectAddr}
                    onChange={(e) => setMemInspectAddr(e.target.value.toUpperCase())}
                    className="w-14 px-1.5 py-0.5 bg-slate-950 border border-slate-700 rounded text-cyan-300 text-center uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 p-2 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px] max-h-36 overflow-y-auto">
                {memSlice.map((m) => (
                  <div key={m.addr} className="p-1 rounded bg-slate-900 text-center">
                    <div className="text-[9px] text-slate-500">{m.hexAddr}</div>
                    <div className={`font-bold ${m.val !== 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                      {m.hexVal}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stack Viewer */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  Stack Space (LIFO)
                </span>
                <span className="font-mono text-emerald-400 text-xs">SP: {sim.registers.sp.toString(16).toUpperCase()}H</span>
              </div>

              <div className="space-y-1 p-2 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs max-h-36 overflow-y-auto">
                {stackItems.map((stk) => (
                  <div
                    key={stk.addr}
                    className={`flex justify-between px-2 py-0.5 rounded text-[11px] ${
                      stk.isTop ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80' : 'text-slate-400'
                    }`}
                  >
                    <span>{stk.hexAddr} {stk.isTop ? '<-- [TOP]' : ''}</span>
                    <span className="font-bold">{stk.val.toString(16).toUpperCase().padStart(4, '0')}H</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hardware Decoupling Subsystems: 74LS138 Workbench & Debounce Analyzer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* 74LS138 Address Decoder Visualizer (Exam Q3 & Q6) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide flex items-center gap-1.5">
              <Cpu className="w-4 h-4" />
              74LS138 3-to-8 Decoder Simulator (Exam Q3 &amp; Q6)
            </span>
            <span className="text-xs text-slate-400">Memory / Port Mapping</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Toggle high address lines (A15-A12) to observe active chip-enable lines driving 2732 EPROM (4KB) or Z80 PIO.
          </p>

          <div className="grid grid-cols-4 gap-2 text-xs font-mono">
            <button
              onClick={() => setAddrBusA15(!addrBusA15)}
              className={`p-2 rounded border text-center transition-colors ${
                addrBusA15 ? 'bg-cyan-950 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              A15: {addrBusA15 ? '1' : '0'}
            </button>
            <button
              onClick={() => setAddrBusA14(!addrBusA14)}
              className={`p-2 rounded border text-center transition-colors ${
                addrBusA14 ? 'bg-cyan-950 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              A14 (C): {addrBusA14 ? '1' : '0'}
            </button>
            <button
              onClick={() => setAddrBusA13(!addrBusA13)}
              className={`p-2 rounded border text-center transition-colors ${
                addrBusA13 ? 'bg-cyan-950 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              A13 (B): {addrBusA13 ? '1' : '0'}
            </button>
            <button
              onClick={() => setAddrBusA12(!addrBusA12)}
              className={`p-2 rounded border text-center transition-colors ${
                addrBusA12 ? 'bg-cyan-950 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              A12 (A): {addrBusA12 ? '1' : '0'}
            </button>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono space-y-1.5">
            <div className="flex justify-between text-slate-400">
              <span>Active Low Output Selected:</span>
              <span className="text-emerald-400 font-bold">
                {decState.activeOutputIndex >= 0 ? `Y${decState.activeOutputIndex}_bar (Active LOW)` : 'None (Disabled)'}
              </span>
            </div>
            {epromInfo && (
              <div className="flex justify-between text-slate-400 border-t border-slate-800 pt-1">
                <span>Decoded 2732 Memory Range:</span>
                <span className="text-cyan-400 font-bold">{epromInfo.startHex} – {epromInfo.endHex}</span>
              </div>
            )}
          </div>
        </div>

        {/* SR Latch Key Debouncer Analyzer (Exam Q5c) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide flex items-center gap-1.5">
              <Activity className="w-4 h-4" />
              NAND-Gate Key Debouncer Waveform (Exam Q5c)
            </span>
            <span className="text-xs text-slate-400">Contact Chatter vs Latch</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Click &quot;Press Mechanical Key&quot; to see real contact chatter oscillations filtered into a clean latch transition.
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={handleTriggerDebounce}
              disabled={isBouncing}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4" />
              {isBouncing ? 'Bouncing (Chatter)...' : 'Press Mechanical Key'}
            </button>

            <button
              onClick={handleResetDebounce}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition-colors"
            >
              Reset Switch
            </button>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2 font-mono text-xs">
            <div className="flex justify-between items-center">
              <span className="text-amber-400">Raw Mechanical Switch Signal:</span>
              <span className={`px-2 py-0.5 rounded font-bold ${debounceRaw === 1 ? 'bg-amber-950 text-amber-300' : 'bg-slate-900 text-slate-500'}`}>
                {debounceRaw === 1 ? 'LOGIC 1 (BOUNCE)' : 'LOGIC 0'}
              </span>
            </div>
            <div className="flex justify-between items-center border-t border-slate-800 pt-1.5">
              <span className="text-emerald-400 font-semibold">Cross-Coupled NAND Output (Q):</span>
              <span className={`px-2 py-0.5 rounded font-bold ${debounceLatched === 1 ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-900 text-slate-500'}`}>
                {debounceLatched === 1 ? 'LATCHED CLEAN 1' : 'CLEAN 0'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
