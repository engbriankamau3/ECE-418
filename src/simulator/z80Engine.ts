import { Z80Registers, Z80Flags, IOPortState } from '../types/course';

export interface InstructionLine {
  lineNumber: number;
  label?: string;
  mnemonic: string;
  operands: string[];
  rawText: string;
  comment?: string;
}

export interface ExecutionLogEntry {
  step: number;
  pc: number;
  instruction: string;
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  h: number;
  l: number;
  sp: number;
  flags: string;
  tStates: number;
  outputPort2?: number;
}

export class Z80Simulator {
  registers: Z80Registers;
  memory: Uint8Array;
  ioPorts: IOPortState;
  program: InstructionLine[] = [];
  labelMap: Map<string, number> = new Map();
  executionLogs: ExecutionLogEntry[] = [];
  stepCount = 0;
  clockFrequencyHz = 1_000_000; // 1MHz default for ECE 481 exam questions
  delayElapsedSeconds = 0;

  constructor() {
    this.memory = new Uint8Array(65536);
    this.registers = this.createInitialRegisters();
    this.ioPorts = {
      port1Input: 0x55,  // default input on Port 1
      port2Output: 0x00, // output on Port 2 (LEDs)
      portA: 0x00,
      portB: 0x00,
      ctrlA: 0x00,
      ctrlB: 0x00,
    };
    this.reset();
  }

  createInitialRegisters(): Z80Registers {
    return {
      a: 0x00,
      f: 0x00,
      b: 0x00,
      c: 0x00,
      d: 0x00,
      e: 0x00,
      h: 0x00,
      l: 0x00,
      pc: 0x0000,
      sp: 0x219A, // Default for Exam Q1(d)
      ix: 0x0000,
      iy: 0x0000,
      i: 0x00,
      r: 0x00,
      a_: 0x00,
      f_: 0x00,
      b_: 0x00,
      c_: 0x00,
      d_: 0x00,
      e_: 0x00,
      h_: 0x00,
      l_: 0x00,
      iff1: false,
      iff2: false,
      im: 1,
      halted: false,
      tStates: 0,
    };
  }

  reset() {
    this.registers = this.createInitialRegisters();
    this.executionLogs = [];
    this.stepCount = 0;
    this.delayElapsedSeconds = 0;
    // Pre-populate memory for exam standard locations
    this.memory[0x4000] = 0x55; // Memory location 4000H used in Exam Q2 & CAT II Q1
    this.memory[0x22A2] = 0xAA; // Memory 22A2H used in Exam Q1(c)
    this.memory[0x2110] = 0x3C; // Memory 2110H used in Exam Q1(c)
  }

  getFlags(): Z80Flags {
    const f = this.registers.f;
    return {
      s: (f & 0x80) !== 0,
      z: (f & 0x40) !== 0,
      y: (f & 0x20) !== 0,
      h: (f & 0x10) !== 0,
      x: (f & 0x08) !== 0,
      pv: (f & 0x04) !== 0,
      n: (f & 0x02) !== 0,
      c: (f & 0x01) !== 0,
    };
  }

  setFlags(flags: Partial<Z80Flags>) {
    let f = this.registers.f;
    const current = this.getFlags();
    const updated = { ...current, ...flags };
    f =
      (updated.s ? 0x80 : 0) |
      (updated.z ? 0x40 : 0) |
      (updated.y ? 0x20 : 0) |
      (updated.h ? 0x10 : 0) |
      (updated.x ? 0x08 : 0) |
      (updated.pv ? 0x04 : 0) |
      (updated.n ? 0x02 : 0) |
      (updated.c ? 0x01 : 0);
    this.registers.f = f;
  }

  get16Bit(high: number, low: number): number {
    return ((high & 0xff) << 8) | (low & 0xff);
  }

  set16Bit(value: number, setHigh: (v: number) => void, setLow: (v: number) => void) {
    setHigh((value >> 8) & 0xff);
    setLow(value & 0xff);
  }

  getBC(): number { return this.get16Bit(this.registers.b, this.registers.c); }
  getDE(): number { return this.get16Bit(this.registers.d, this.registers.e); }
  getHL(): number { return this.get16Bit(this.registers.h, this.registers.l); }

  setBC(val: number) { this.registers.b = (val >> 8) & 0xff; this.registers.c = val & 0xff; }
  setDE(val: number) { this.registers.d = (val >> 8) & 0xff; this.registers.e = val & 0xff; }
  setHL(val: number) { this.registers.h = (val >> 8) & 0xff; this.registers.l = val & 0xff; }

  parseProgram(source: string): { success: boolean; error?: string } {
    this.program = [];
    this.labelMap.clear();

    const lines = source.split('\n');
    let lineIdx = 0;

    for (let i = 0; i < lines.length; i++) {
      let raw = lines[i].trim();
      if (!raw) continue;

      let comment: string | undefined;
      const commentIdx = raw.indexOf(';');
      if (commentIdx !== -1) {
        comment = raw.substring(commentIdx + 1).trim();
        raw = raw.substring(0, commentIdx).trim();
      }
      if (!raw) continue;

      let label: string | undefined;
      const colonIdx = raw.indexOf(':');
      if (colonIdx !== -1) {
        label = raw.substring(0, colonIdx).trim().toUpperCase();
        raw = raw.substring(colonIdx + 1).trim();
      } else {
        // Check for whitespace label (e.g. LOOP PUSH HL)
        const parts = raw.split(/\s+/);
        if (parts.length > 1 && !this.isKnownMnemonic(parts[0].toUpperCase())) {
          label = parts[0].toUpperCase();
          raw = parts.slice(1).join(' ').trim();
        }
      }

      if (label) {
        this.labelMap.set(label, lineIdx);
      }

      if (!raw) {
        // Label only line
        continue;
      }

      const spaceIdx = raw.search(/\s/);
      let mnemonic = '';
      let operandStr = '';

      if (spaceIdx === -1) {
        mnemonic = raw.toUpperCase();
      } else {
        mnemonic = raw.substring(0, spaceIdx).toUpperCase();
        operandStr = raw.substring(spaceIdx + 1).trim();
      }

      const operands = operandStr
        ? operandStr.split(',').map((op) => op.trim())
        : [];

      this.program.push({
        lineNumber: i + 1,
        label,
        mnemonic,
        operands,
        rawText: lines[i],
        comment,
      });

      lineIdx++;
    }

    this.registers.pc = 0;
    return { success: true };
  }

  isKnownMnemonic(str: string): boolean {
    const mnemonics = [
      'LD', 'PUSH', 'POP', 'EX', 'EXX', 'ADD', 'ADC', 'SUB', 'SBC',
      'AND', 'OR', 'XOR', 'CP', 'INC', 'DEC', 'JP', 'JR', 'DJNZ',
      'CALL', 'RET', 'IN', 'OUT', 'NOP', 'HALT', 'DI', 'EI', 'IM', 'RST'
    ];
    return mnemonics.includes(str);
  }

  parseNumber(str: string): number {
    const cleaned = str.trim().toUpperCase();
    if (cleaned.endsWith('H')) {
      return parseInt(cleaned.slice(0, -1), 16);
    }
    if (cleaned.startsWith('0X')) {
      return parseInt(cleaned.slice(2), 16);
    }
    if (cleaned.endsWith('B')) {
      return parseInt(cleaned.slice(0, -1), 2);
    }
    const num = parseInt(cleaned, 10);
    return isNaN(num) ? 0 : num;
  }

  getRegisterValue(reg: string): number {
    const r = reg.trim().toUpperCase();
    switch (r) {
      case 'A': return this.registers.a;
      case 'B': return this.registers.b;
      case 'C': return this.registers.c;
      case 'D': return this.registers.d;
      case 'E': return this.registers.e;
      case 'H': return this.registers.h;
      case 'L': return this.registers.l;
      case 'BC': return this.getBC();
      case 'DE': return this.getDE();
      case 'HL': return this.getHL();
      case 'SP': return this.registers.sp;
      case 'IX': return this.registers.ix;
      case 'IY': return this.registers.iy;
      default: return 0;
    }
  }

  setRegisterValue(reg: string, val: number) {
    const r = reg.trim().toUpperCase();
    val = val & 0xffff;
    switch (r) {
      case 'A': this.registers.a = val & 0xff; break;
      case 'B': this.registers.b = val & 0xff; break;
      case 'C': this.registers.c = val & 0xff; break;
      case 'D': this.registers.d = val & 0xff; break;
      case 'E': this.registers.e = val & 0xff; break;
      case 'H': this.registers.h = val & 0xff; break;
      case 'L': this.registers.l = val & 0xff; break;
      case 'BC': this.setBC(val); break;
      case 'DE': this.setDE(val); break;
      case 'HL': this.setHL(val); break;
      case 'SP': this.registers.sp = val & 0xffff; break;
      case 'IX': this.registers.ix = val & 0xffff; break;
      case 'IY': this.registers.iy = val & 0xffff; break;
    }
  }

  /**
   * Execute single instruction at current PC
   */
  step(): { done: boolean; error?: string } {
    if (this.registers.pc < 0 || this.registers.pc >= this.program.length) {
      return { done: true };
    }

    const instr = this.program[this.registers.pc];
    const prevPc = this.registers.pc;
    let nextPc = this.registers.pc + 1;
    let cycles = 4;

    const mnemonic = instr.mnemonic;
    const op0 = instr.operands[0] || '';
    const op1 = instr.operands[1] || '';

    try {
      switch (mnemonic) {
        case 'NOP':
          cycles = 4;
          break;

        case 'HALT':
          this.registers.halted = true;
          return { done: true };

        case 'LD': {
          // LD SP, nn
          // LD r, n
          // LD r, r'
          // LD r, (HL)
          // LD (HL), r
          // LD A, (nn)
          // LD (nn), A
          // LD rp, nn
          if (op0.toUpperCase() === 'SP' && !op0.startsWith('(')) {
            const val = this.isRegister(op1) ? this.getRegisterValue(op1) : this.parseNumber(op1);
            this.registers.sp = val & 0xffff;
            cycles = op1.toUpperCase() === 'HL' ? 6 : 10;
          } else if (op0.startsWith('(') && op0.endsWith(')')) {
            const target = op0.slice(1, -1).trim().toUpperCase();
            let addr = 0;
            if (target === 'HL') addr = this.getHL();
            else if (target === 'BC') addr = this.getBC();
            else if (target === 'DE') addr = this.getDE();
            else addr = this.parseNumber(target);

            const val = this.isRegister(op1) ? this.getRegisterValue(op1) : this.parseNumber(op1);
            this.memory[addr & 0xffff] = val & 0xff;
            cycles = target === 'HL' ? 7 : 13;
          } else if (op1.startsWith('(') && op1.endsWith(')')) {
            const src = op1.slice(1, -1).trim().toUpperCase();
            let addr = 0;
            if (src === 'HL') addr = this.getHL();
            else if (src === 'BC') addr = this.getBC();
            else if (src === 'DE') addr = this.getDE();
            else addr = this.parseNumber(src);

            const val = this.memory[addr & 0xffff];
            this.setRegisterValue(op0, val);
            cycles = src === 'HL' ? 7 : 13;
          } else if (this.is16BitRegister(op0)) {
            const val = this.isRegister(op1) ? this.getRegisterValue(op1) : this.parseNumber(op1);
            this.setRegisterValue(op0, val);
            cycles = 10;
          } else {
            // 8-bit LD
            const val = this.isRegister(op1) ? this.getRegisterValue(op1) : this.parseNumber(op1);
            this.setRegisterValue(op0, val);
            cycles = this.isRegister(op1) ? 4 : 7;
          }
          break;
        }

        case 'XOR': {
          const val = this.isRegister(op0) ? this.getRegisterValue(op0) : this.parseNumber(op0);
          this.registers.a = (this.registers.a ^ (val & 0xff)) & 0xff;
          this.updateLogicFlags(this.registers.a);
          cycles = this.isRegister(op0) ? 4 : 7;
          break;
        }

        case 'OR': {
          const val = this.isRegister(op0) ? this.getRegisterValue(op0) : this.parseNumber(op0);
          this.registers.a = (this.registers.a | (val & 0xff)) & 0xff;
          this.updateLogicFlags(this.registers.a);
          cycles = this.isRegister(op0) ? 4 : 7;
          break;
        }

        case 'AND': {
          const val = this.isRegister(op0) ? this.getRegisterValue(op0) : this.parseNumber(op0);
          this.registers.a = (this.registers.a & (val & 0xff)) & 0xff;
          this.updateLogicFlags(this.registers.a);
          cycles = this.isRegister(op0) ? 4 : 7;
          break;
        }

        case 'CP': {
          // Compare A with operand
          let val = 0;
          if (op0.startsWith('(') && op0.endsWith(')')) {
            const src = op0.slice(1, -1).trim().toUpperCase();
            const addr = src === 'HL' ? this.getHL() : this.parseNumber(src);
            val = this.memory[addr & 0xffff];
            cycles = 7;
          } else if (this.isRegister(op0)) {
            val = this.getRegisterValue(op0);
            cycles = 4;
          } else {
            val = this.parseNumber(op0);
            cycles = 7;
          }
          const res = (this.registers.a - val) & 0xff;
          this.setFlags({
            z: res === 0,
            s: (res & 0x80) !== 0,
            c: this.registers.a < val,
            n: true,
          });
          break;
        }

        case 'PUSH': {
          // Decrement SP by 2, write 16-bit register to memory
          const val = this.getRegisterValue(op0);
          const high = (val >> 8) & 0xff;
          const low = val & 0xff;
          this.registers.sp = (this.registers.sp - 2) & 0xffff;
          this.memory[(this.registers.sp + 1) & 0xffff] = high;
          this.memory[this.registers.sp] = low;
          cycles = 11;
          break;
        }

        case 'POP': {
          const low = this.memory[this.registers.sp];
          const high = this.memory[(this.registers.sp + 1) & 0xffff];
          const val = (high << 8) | low;
          this.setRegisterValue(op0, val);
          this.registers.sp = (this.registers.sp + 2) & 0xffff;
          cycles = 10;
          break;
        }

        case 'INC': {
          if (this.is16BitRegister(op0)) {
            const val = (this.getRegisterValue(op0) + 1) & 0xffff;
            this.setRegisterValue(op0, val);
            cycles = 6;
          } else {
            const cur = this.getRegisterValue(op0);
            const val = (cur + 1) & 0xff;
            this.setRegisterValue(op0, val);
            this.setFlags({ z: val === 0, s: (val & 0x80) !== 0, n: false });
            cycles = 4;
          }
          break;
        }

        case 'DEC': {
          if (this.is16BitRegister(op0)) {
            const val = (this.getRegisterValue(op0) - 1) & 0xffff;
            this.setRegisterValue(op0, val);
            cycles = 6;
          } else {
            const cur = this.getRegisterValue(op0);
            const val = (cur - 1) & 0xff;
            this.setRegisterValue(op0, val);
            this.setFlags({ z: val === 0, s: (val & 0x80) !== 0, n: true });
            cycles = 4;
          }
          break;
        }

        case 'ADD': {
          if (op0.toUpperCase() === 'HL') {
            const hl = this.getHL();
            const rp = this.getRegisterValue(op1);
            const sum = hl + rp;
            this.setHL(sum & 0xffff);
            this.setFlags({ c: sum > 0xffff, n: false });
            cycles = 11;
          } else {
            const val = this.isRegister(op1) ? this.getRegisterValue(op1) : this.parseNumber(op1);
            const sum = this.registers.a + val;
            this.registers.a = sum & 0xff;
            this.setFlags({
              z: this.registers.a === 0,
              s: (this.registers.a & 0x80) !== 0,
              c: sum > 0xff,
              n: false,
            });
            cycles = 4;
          }
          break;
        }

        case 'SUB': {
          const val = this.isRegister(op0) ? this.getRegisterValue(op0) : this.parseNumber(op0);
          const diff = this.registers.a - val;
          this.registers.a = diff & 0xff;
          this.setFlags({
            z: this.registers.a === 0,
            s: (this.registers.a & 0x80) !== 0,
            c: diff < 0,
            n: true,
          });
          cycles = 4;
          break;
        }

        case 'EX': {
          if (op0.toUpperCase() === 'DE' && op1.toUpperCase() === 'HL') {
            const tmp = this.getDE();
            this.setDE(this.getHL());
            this.setHL(tmp);
            cycles = 4;
          } else if (op0.toUpperCase() === 'AF' && op1.toUpperCase() === "AF'") {
            const aTmp = this.registers.a;
            const fTmp = this.registers.f;
            this.registers.a = this.registers.a_;
            this.registers.f = this.registers.f_;
            this.registers.a_ = aTmp;
            this.registers.f_ = fTmp;
            cycles = 4;
          }
          break;
        }

        case 'JP': {
          if (instr.operands.length === 1) {
            const target = op0.toUpperCase();
            nextPc = this.resolveTarget(target);
            cycles = 10;
          } else {
            const cond = op0.toUpperCase();
            const target = op1.toUpperCase();
            if (this.checkCondition(cond)) {
              nextPc = this.resolveTarget(target);
            }
            cycles = 10;
          }
          break;
        }

        case 'JR': {
          if (instr.operands.length === 1) {
            nextPc = this.resolveTarget(op0.toUpperCase());
            cycles = 12;
          } else {
            const cond = op0.toUpperCase();
            const target = op1.toUpperCase();
            if (this.checkCondition(cond)) {
              nextPc = this.resolveTarget(target);
              cycles = 12;
            } else {
              cycles = 7;
            }
          }
          break;
        }

        case 'DJNZ': {
          this.registers.b = (this.registers.b - 1) & 0xff;
          if (this.registers.b !== 0) {
            nextPc = this.resolveTarget(op0.toUpperCase());
            cycles = 13;
          } else {
            cycles = 8;
          }
          break;
        }

        case 'CALL': {
          // Push return address PC+1 to stack
          const retAddr = nextPc;
          this.registers.sp = (this.registers.sp - 2) & 0xffff;
          this.memory[(this.registers.sp + 1) & 0xffff] = (retAddr >> 8) & 0xff;
          this.memory[this.registers.sp] = retAddr & 0xff;

          // If standard subroutine like DELAY, simulate 1-second delay
          if (op0.toUpperCase().includes('DELAY')) {
            this.delayElapsedSeconds += 1.0;
            cycles = 1_000_000; // 1M cycles for 1s at 1MHz clock!
          } else {
            cycles = 17;
          }
          nextPc = this.resolveTarget(op0.toUpperCase());
          break;
        }

        case 'RET': {
          const low = this.memory[this.registers.sp];
          const high = this.memory[(this.registers.sp + 1) & 0xffff];
          nextPc = (high << 8) | low;
          this.registers.sp = (this.registers.sp + 2) & 0xffff;
          cycles = 10;
          break;
        }

        case 'IN': {
          // IN A, (port) or IN A, (1)
          let portNum = 1;
          const portStr = (op1 || op0).replace(/[()]/g, '').trim();
          portNum = this.parseNumber(portStr);

          if (portNum === 1) {
            this.registers.a = this.ioPorts.port1Input & 0xff;
          } else {
            this.registers.a = 0x00;
          }
          cycles = 11;
          break;
        }

        case 'OUT': {
          // OUT (port), A or OUT (2), A
          let portNum = 2;
          const portStr = op0.replace(/[()]/g, '').trim();
          portNum = this.parseNumber(portStr);
          const val = this.isRegister(op1) ? this.getRegisterValue(op1) : this.parseNumber(op1);

          if (portNum === 2) {
            this.ioPorts.port2Output = val & 0xff;
          }
          cycles = 11;
          break;
        }

        default:
          cycles = 4;
          break;
      }

      this.registers.tStates += cycles;
      this.registers.pc = nextPc;
      this.stepCount++;

      const flags = this.getFlags();
      const flagStr = `${flags.s ? 'S' : '-'}${flags.z ? 'Z' : '-'}${flags.h ? 'H' : '-'}${flags.pv ? 'P' : '-'}${flags.n ? 'N' : '-'}${flags.c ? 'C' : '-'}`;

      this.executionLogs.push({
        step: this.stepCount,
        pc: prevPc,
        instruction: instr.rawText,
        a: this.registers.a,
        b: this.registers.b,
        c: this.registers.c,
        d: this.registers.d,
        e: this.registers.e,
        h: this.registers.h,
        l: this.registers.l,
        sp: this.registers.sp,
        flags: flagStr,
        tStates: this.registers.tStates,
        outputPort2: this.ioPorts.port2Output,
      });

      if (this.executionLogs.length > 500) {
        this.executionLogs.shift();
      }

      return { done: nextPc >= this.program.length };
    } catch (err: unknown) {
      return { done: true, error: String(err) };
    }
  }

  isRegister(str: string): boolean {
    const list = ['A', 'B', 'C', 'D', 'E', 'H', 'L', 'BC', 'DE', 'HL', 'SP', 'IX', 'IY'];
    return list.includes(str.trim().toUpperCase());
  }

  is16BitRegister(str: string): boolean {
    const list = ['BC', 'DE', 'HL', 'SP', 'IX', 'IY'];
    return list.includes(str.trim().toUpperCase());
  }

  updateLogicFlags(val: number) {
    this.setFlags({
      z: val === 0,
      s: (val & 0x80) !== 0,
      c: false,
      n: false,
      pv: this.calculateParity(val),
    });
  }

  calculateParity(val: number): boolean {
    let count = 0;
    for (let i = 0; i < 8; i++) {
      if ((val & (1 << i)) !== 0) count++;
    }
    return count % 2 === 0;
  }

  resolveTarget(target: string): number {
    if (this.labelMap.has(target)) {
      return this.labelMap.get(target)!;
    }
    const num = parseInt(target, 10);
    return isNaN(num) ? this.registers.pc + 1 : num;
  }

  checkCondition(cond: string): boolean {
    const f = this.getFlags();
    switch (cond) {
      case 'NZ': return !f.z;
      case 'Z': return f.z;
      case 'NC': return !f.c;
      case 'C': return f.c;
      case 'PO': return !f.pv;
      case 'PE': return f.pv;
      case 'P': return !f.s;
      case 'M': return f.s;
      default: return true;
    }
  }
}
