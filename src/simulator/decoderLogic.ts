import { Decoder74LS138State } from '../types/course';

/**
 * 74LS138 3-to-8 Line Decoder / Demultiplexer Logic Simulator
 *
 * Truth Table:
 * Enable: G1 = 1, G2A_bar = 0, G2B_bar = 0 -> Enabled
 * Select: C (bit 2), B (bit 1), A (bit 0) selects output Y0 to Y7 (Active LOW = 0)
 * All other outputs remain HIGH (1).
 */
export function evaluate74LS138(
  a: boolean,
  b: boolean,
  c: boolean,
  g1: boolean,
  g2a_bar: boolean,
  g2b_bar: boolean
): Decoder74LS138State {
  const enabled = g1 === true && g2a_bar === false && g2b_bar === false;
  const outputs: [boolean, boolean, boolean, boolean, boolean, boolean, boolean, boolean] = [
    true, true, true, true, true, true, true, true
  ];

  let activeIndex = -1;
  if (enabled) {
    const val = (c ? 4 : 0) + (b ? 2 : 0) + (a ? 1 : 0);
    activeIndex = val;
    outputs[val] = false; // Active LOW output
  }

  return {
    a,
    b,
    c,
    g1,
    g2a_bar,
    g2b_bar,
    enabled,
    outputs,
    activeOutputIndex: activeIndex,
  };
}

/**
 * Helper to calculate memory address range for 2732 EPROM (4096 x 8 = 4KB = 1000H bytes)
 * Decoded by 74LS138 output pin Y_k
 */
export function getEpromRangeForOutput(outputIndex: number, baseBlock = 0x0000) {
  const blockSize = 0x1000; // 4096 bytes (4KB)
  const start = baseBlock + outputIndex * blockSize;
  const end = start + blockSize - 1;
  return {
    startHex: start.toString(16).toUpperCase().padStart(4, '0') + 'H',
    endHex: end.toString(16).toUpperCase().padStart(4, '0') + 'H',
    start,
    end,
    sizeKb: 4,
  };
}

/**
 * Question 6 Address Decoding for Z80 PIO:
 * Select inputs: A4, A3, A2 into 3-to-8 decoder (MSD = A4)
 * G1 tied to A7? Let's check Fig. Qn 6:
 * Decoder has select lines A4, A3, A2. Output O1 connects to CE_bar of Z80 PIO.
 * A1 connects to C/D_bar (0 = Data, 1 = Control)
 * A0 connects to B/A_bar (0 = Port A, 1 = Port B)
 * So:
 * Output O1 is selected when A4 A3 A2 = 0 0 1 (binary 1)
 * Don't care address lines (A5, A6, A7 etc.) can be assumed 0.
 *
 * Let's calculate the 4 port addresses:
 * Port A Data:    A4=0, A3=0, A2=1, A1=0, A0=0 -> 0000 0100b = 04H
 * Port B Data:    A4=0, A3=0, A2=1, A1=0, A0=1 -> 0000 0101b = 05H
 * Port A Control: A4=0, A3=0, A2=1, A1=1, A0=0 -> 0000 0110b = 06H
 * Port B Control: A4=0, A3=0, A2=1, A1=1, A0=1 -> 0000 0111b = 07H
 */
export function calculateZ80PioAddresses(baseOffset = 0) {
  // If decoder output O1 is active: A4=0, A3=0, A2=1 (weight = 4)
  const base = baseOffset + 0x04;
  return {
    portAData: { hex: (base + 0).toString(16).toUpperCase().padStart(2, '0') + 'H', val: base + 0, desc: 'Port A Data (C/D=0, B/A=0)' },
    portBData: { hex: (base + 1).toString(16).toUpperCase().padStart(2, '0') + 'H', val: base + 1, desc: 'Port B Data (C/D=0, B/A=1)' },
    portACtrl: { hex: (base + 2).toString(16).toUpperCase().padStart(2, '0') + 'H', val: base + 2, desc: 'Port A Control (C/D=1, B/A=0)' },
    portBCtrl: { hex: (base + 3).toString(16).toUpperCase().padStart(2, '0') + 'H', val: base + 3, desc: 'Port B Control (C/D=1, B/A=1)' },
  };
}

/**
 * Question 5 Address Decoding for Octal Latch:
 * Circuit has A15 inverted into NAND gate with WR_bar and MREQ_bar.
 * Since MREQ_bar is used instead of IORQ_bar, it is MEMORY-MAPPED I/O!
 * A15 must be logic 0 (so inverted is 1), WR must be active (LOW, inverted or active low input),
 * MREQ active (LOW). If all other lines are 0, address is 0000H (or 7FFFH depending on inversion).
 */
export function evaluateOctalLatchCircuit(a15: boolean, wr_bar: boolean, mreq_bar: boolean) {
  // A15 passes through inverter -> A15_inv
  const a15_inv = !a15;
  // NAND gate inputs: A15_inv, WR_bar, MREQ_bar
  // Latch LE (Latch Enable) fires when all inputs enable the gate
  const isMemoryMapped = true; // MREQ signal is used instead of IORQ
  const latchEnabled = a15 === false && wr_bar === false && mreq_bar === false;
  return {
    isMemoryMapped,
    latchEnabled,
    explanation: 'Uses MREQ_bar rather than IORQ_bar, making this memory-mapped I/O. The microprocessor addresses the latch as if it were a memory write location.',
  };
}
