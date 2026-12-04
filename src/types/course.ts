/**
 * ECE 481: Microprocessor Interfacing & Applications
 * Core Domain Types & Data Structures
 */

export interface Z80Flags {
  s: boolean;   // Sign (Bit 7)
  z: boolean;   // Zero (Bit 6)
  y: boolean;   // Bit 5 (undocumented)
  h: boolean;   // Half Carry (Bit 4)
  x: boolean;   // Bit 3 (undocumented)
  pv: boolean;  // Parity / Overflow (Bit 2)
  n: boolean;   // Add / Subtract (Bit 1)
  c: boolean;   // Carry (Bit 0)
}

export interface Z80Registers {
  a: number;    // Accumulator (8-bit)
  f: number;    // Flag register (8-bit)
  b: number;    // 8-bit
  c: number;    // 8-bit
  d: number;    // 8-bit
  e: number;    // 8-bit
  h: number;    // 8-bit
  l: number;    // 8-bit
  pc: number;   // Program Counter (16-bit)
  sp: number;   // Stack Pointer (16-bit)
  ix: number;   // Index Register X (16-bit)
  iy: number;   // Index Register Y (16-bit)
  i: number;    // Interrupt Vector Register (8-bit)
  r: number;    // Memory Refresh Register (8-bit)
  // Alternate register set
  a_: number;
  f_: number;
  b_: number;
  c_: number;
  d_: number;
  e_: number;
  h_: number;
  l_: number;
  iff1: boolean; // Interrupt Flip-Flop 1
  iff2: boolean; // Interrupt Flip-Flop 2
  im: 0 | 1 | 2; // Interrupt Mode (0, 1, 2)
  halted: boolean;
  tStates: number; // Total clock cycles executed
}

export interface Decoder74LS138State {
  a: boolean;     // Select line A (LSB)
  b: boolean;     // Select line B
  c: boolean;     // Select line C (MSB)
  g1: boolean;    // Enable 1 (Active High)
  g2a_bar: boolean; // Enable 2A (Active Low)
  g2b_bar: boolean; // Enable 2B (Active Low)
  enabled: boolean;
  outputs: [boolean, boolean, boolean, boolean, boolean, boolean, boolean, boolean]; // Y0 to Y7 (true = HIGH / inactive, false = LOW / active)
  activeOutputIndex: number; // -1 if disabled, 0-7 if active
}

export interface IOPortState {
  port1Input: number;    // 8-bit value (0-255)
  port2Output: number;   // 8-bit value (0-255)
  portA: number;         // PIO Port A (0-255)
  portB: number;         // PIO Port B (0-255)
  ctrlA: number;
  ctrlB: number;
}

export interface KeyDebounceState {
  switchPosition: 'A' | 'B' | 'TRANSITION';
  bounceCount: number;
  rawSignal: number;     // 1 or 0 with chatter
  latchedQ: number;      // 1 or 0 clean
  latchedQBar: number;   // 0 or 1 clean
  isBouncing: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  unit: string;
  summary: string;
  learningObjectives: string[];
  keyTopics: {
    name: string;
    description: string;
    technicalDetails: string;
    examTips: string;
    circuitNote?: string;
  }[];
  interactiveTool?: 'decoder' | 'pio' | 'interrupts' | 'debouncer' | 'timing';
}

export interface ExamPart {
  partId: string;
  label: string;
  marks: number;
  questionText: string;
  schematicImage?: string;
  defaultAnswer?: string;
  modelSolution: string;
  rubricCriteria: string[];
  flowchart?: string[];
  assemblyCode?: string;
  schematicDiagram?: string;
}

export interface ExamQuestion {
  id: string;
  examTitle: string;
  year: string;
  questionNumber: number;
  title: string;
  totalMarks: number;
  introText?: string;
  figureCaption?: string;
  figureSvg?: string;
  parts: ExamPart[];
}

export interface EvaluationResult {
  score: number;
  maxMarks: number;
  status: 'Full Marks' | 'Partial Credit' | 'Needs Revision';
  summary: string;
  strengths: string[];
  missingPoints: string[];
  modelGuidance: string;
  source?: 'gemini-ai' | 'rubric-engine';
}
