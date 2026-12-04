import { CourseModule } from '../types/course';

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'unit1',
    unit: 'Unit 1',
    title: 'Architecture & Assembly Language Programming',
    summary: 'Organization of microprocessors, internal register sets, ALU, bus architecture, state transition timing diagrams, and Z80 instruction sets.',
    learningObjectives: [
      'Understand the tri-bus architecture: Address Bus (16-bit unidirectional), Data Bus (8-bit bidirectional), and Control Bus.',
      'Master the Z80 register hierarchy including primary (AF, BC, DE, HL), alternate set (AF\', BC\', DE\', HL\'), index registers (IX, IY), and special registers (SP, PC, I, R).',
      'Analyze machine cycles (M1 opcode fetch, memory read/write, I/O read/write) and timing diagrams at given clock frequencies (e.g. 1MHz, 4MHz).',
      'Write structured Z80 assembly code using stack operations, conditional branching, and precise timing loops.'
    ],
    keyTopics: [
      {
        name: 'Internal Registers & Bus Architecture',
        description: 'The Z80 features an accumulator (A), flag register (F), general-purpose registers (B, C, D, E, H, L), and a duplicate alternate set swapped using EX AF, AF\' and EXX. 16-bit registers include Program Counter (PC), Stack Pointer (SP), and Index Registers (IX, IY).',
        technicalDetails: 'Address bus is 16-bit wide addressing 64KB (0000H - FFFFH). Data bus is 8-bit wide (D0-D7). Control signals include M1 (machine cycle 1), MREQ (memory request), IORQ (I/O request), RD (read), WR (write), and WAIT (wait-state generator).',
        examTips: 'Exam Q1(c) requires swapping contents between two memory addresses using register pairs HL, BC, and the stack without destroying other data.'
      },
      {
        name: 'Stack Operations & Subroutine Execution',
        description: 'The stack operates as a Last-In First-Out (LIFO) data structure in R/W RAM pointed to by the 16-bit SP register. The stack grows downwards (towards lower memory addresses).',
        technicalDetails: 'CALL pushes PC+3 onto the stack (SP decremented by 2; high byte to SP-1, low byte to SP-2) and jumps to the subroutine address. RET pops 2 bytes from the stack into PC and increments SP by 2. PUSH rp decrements SP by 2 and stores the 16-bit register pair.',
        examTips: 'In Exam Q1(d), tracing SP initialized to 219AH and looping PUSH HL 5 times results in final SP = 219AH - 10 = 2190H, with memory 2190H-2199H filled with HL contents.'
      },
      {
        name: 'Instruction Timing & 1-Second Delay Loops',
        description: 'Calculating real-time delays requires counting clock cycles (T-states) for each instruction in a nested loop and multiplying by clock period T = 1 / f.',
        technicalDetails: 'At 1MHz clock frequency, T = 1 µs. A 1-second delay requires exactly 1,000,000 T-states. Outer and inner loop registers (e.g., BC or DE) decrement until zero using DEC and JP NZ or DJNZ.',
        examTips: 'In Exam Q2 / CAT II Q1: Always state the formula: Total Delay = (Total T-States) × (Clock Period T). Show both the inner loop and outer loop calculation.'
      }
    ],
    interactiveTool: 'timing'
  },
  {
    id: 'unit2',
    unit: 'Unit 2',
    title: 'Input-Output Interfacing & Address Decoding',
    summary: 'Programmed I/O vs interrupt-driven I/O, memory-mapped vs peripheral-mapped I/O, address decoding using 74LS138 decoders, and DMA.',
    learningObjectives: [
      'Distinguish between memory-mapped I/O and peripheral-mapped (isolated) I/O in terms of address lines, control signals, and instruction sets.',
      'Design full and partial address decoding circuits using the 74LS138 3-to-8 line decoder.',
      'Explain the need for key debouncing and design bistable SR latch circuits using cross-coupled NAND gates.',
      'Analyze Direct Memory Access (DMA) cycles and bus arbitration (HOLD / HLDA or BUSREQ / BUSACK).'
    ],
    keyTopics: [
      {
        name: 'Memory-Mapped vs Peripheral-Mapped I/O',
        description: 'Peripheral-mapped (isolated) I/O uses separate I/O address space (00H-FFH in 8-bit or 64K in 16-bit) selected via the IORQ control signal and accessed via IN and OUT instructions. Memory-mapped I/O treats I/O ports as standard memory locations using MREQ, accessed with memory instructions (LD, etc.).',
        technicalDetails: 'Peripheral-mapped saves memory address space and simplifies decoding for small systems. Memory-mapped allows full memory instructions and addressing modes but reduces usable RAM/ROM space.',
        examTips: 'In Exam Q5(b), inspect the circuit: since the NAND gate receives MREQ (not IORQ) and WR with inverted A15, it is MEMORY-MAPPED I/O!'
      },
      {
        name: '74LS138 Address Decoder Interfacing',
        description: 'The 74LS138 is a 3-to-8 line decoder featuring three enable inputs: one active-high (G1) and two active-low (G2A_bar, G2B_bar). All three enables must be satisfied for the selected output (Y0_bar to Y7_bar) to go active LOW.',
        technicalDetails: 'When enabled, the binary value on inputs C (MSB), B, A (LSB) activates one of the 8 outputs LOW. For a 2732 EPROM (4KB = 4096 bytes = 1000H), address lines A0-A11 connect directly to the EPROM, and A12-A14 connect to decoder inputs A, B, C.',
        examTips: 'Exam Q3 requires drawing the 74LS138 function table, enumerating memory read steps, and drawing the complete schematic diagram connecting Z80 to 2732 EPROM.'
      },
      {
        name: 'Key Debouncing with Cross-Coupled NAND Gates',
        description: 'Mechanical switches bounce for 5 to 20 ms upon contact closure, generating spurious pulses that the fast microprocessor interprets as multiple keypresses.',
        technicalDetails: 'A single-pole double-throw (SPDT) switch connected to a bistable SR latch formed by two cross-coupled NAND gates eliminates contact bounce. The first contact flip sets or resets the latch immediately; subsequent chatter on the open contact has no effect until the switch physically moves to the opposite pole.',
        examTips: 'Exam Q5(c) specifically tests drawing the two NAND gates with pull-up resistors and truth table showing why bounce is suppressed.'
      }
    ],
    interactiveTool: 'decoder'
  },
  {
    id: 'unit3',
    unit: 'Unit 3',
    title: 'Interfacing Devices & Programmable Peripherals',
    summary: 'Programmable Peripheral Interface (8255), Z80 PIO, Programmable Interval Timer (8253), Keyboard Controller (8279), and Data Converters (ADC/DAC).',
    learningObjectives: [
      'Master the four operating modes of the Z80 PIO: Mode 0 (Byte Output), Mode 1 (Byte Input), Mode 2 (Bidirectional), and Mode 3 (Bit Control).',
      'Decode control and data port addresses for Z80 PIO and 8255 PPI.',
      'Interface matrix keypads and 7-segment displays to parallel ports without handshake signals.',
      'Configure the 8253 timer counter modes and understand ADC0808 start-of-conversion / end-of-conversion handshake.'
    ],
    keyTopics: [
      {
        name: 'Z80 PIO Operating Modes & Port Decoding',
        description: 'The Z80 PIO provides two independent 8-bit ports (Port A and Port B) with handshake lines (ARDY/ASTB, BRDY/BSTB). It supports 4 programmable modes: Mode 0 (Output), Mode 1 (Input), Mode 2 (Bidirectional on Port A only), and Mode 3 (Control Mode - each bit individually set as input or output).',
        technicalDetails: 'Address select pins C/D_bar and B/A_bar select between Port A Data (0,0), Port B Data (0,1), Port A Control (1,0), and Port B Control (1,1).',
        examTips: 'Exam Q6 & CAT II Q3 provide a schematic with a 3-to-8 decoder feeding CE_bar and ask to calculate the addresses for Port A, Port B, and both control registers.'
      },
      {
        name: '7-Segment LED Display & Keypad Interfacing',
        description: 'Interfacing a 7-segment display and push-button keypad via Z80 PIO configured in simple input/output mode (Mode 0 for display output on Port A, Mode 1 for keypad input on Port B).',
        technicalDetails: 'Port B reads push-button states through pull-up resistors. The microprocessor reads the binary key value, translates it via a 7-segment lookup table (common cathode or common anode pattern), and outputs the 7-segment code to Port A driving segments a, b, c, d, e, f, g through current-limiting resistors.',
        examTips: 'Exam Q7 requires a schematic circuit diagram, lookup table, software scanning algorithm, and design assumptions (e.g. current-limiting resistors, pull-up resistors).'
      },
      {
        name: 'Data Converters: ADC0808 & DAC0808',
        description: 'ADC0808 is an 8-bit successive approximation analog-to-digital converter with an 8-channel multiplexer. DAC0808 is an 8-bit digital-to-analog converter using an R-2R ladder.',
        technicalDetails: 'ADC0808 sequence: select channel (A, B, C) -> assert ALE and START pulse -> wait for EOC (End of Conversion) to go high -> assert OE (Output Enable) to read digital data into accumulator.',
        examTips: 'Remember that EOC can be polled using programmed I/O or wired to the Z80 INT pin for interrupt-driven data acquisition.'
      }
    ],
    interactiveTool: 'pio'
  },
  {
    id: 'unit4',
    unit: 'Unit 4',
    title: 'Interrupt Structures & Practical Applications',
    summary: 'Hardware vs software interrupts, Z80 maskable interrupt modes (0, 1, 2), RST instructions, stepper motor control, and industrial bus standards.',
    learningObjectives: [
      'Distinguish between maskable (INT) and non-maskable (NMI) interrupts and explain interrupt response cycles.',
      'Explain the three maskable interrupt modes of the Z80: Mode 0, Mode 1, and Mode 2.',
      'Design a hardware circuit to insert a Restart instruction (e.g., RST 30H / opcode F7H) onto the data bus upon an interrupt.',
      'Analyze stepper motor step excitation sequences and industrial communication buses (RS-232, IEEE-488 GPIB, USB).'
    ],
    keyTopics: [
      {
        name: 'Z80 Maskable Interrupt Modes (Mode 0, 1, 2)',
        description: 'The Z80 supports three distinct software-selected interrupt modes using instructions IM 0, IM 1, and IM 2.',
        technicalDetails: 'Mode 0: 8080-compatible; interrupting device places an instruction (usually RST or CALL) on the data bus during M1/IORQ. Mode 1: Automatic restart; CPU restarts unconditionally to fixed address 0038H without reading the data bus. Mode 2: Vectored interrupt; the interrupting device supplies an 8-bit lower address on the data bus; the CPU combines this with the 8-bit Interrupt Vector Register (I) to form a 16-bit pointer into a table of 16-bit ISR start addresses.',
        examTips: 'Exam Q4(b) and CAT II Q4 carry 6 marks for explaining these three modes clearly with diagrams.'
      },
      {
        name: 'Hardware Circuit for RST 30H Generation',
        description: 'When an external push-button interrupts the MPU in Mode 0, a hardware circuit must gate the opcode for RST 30H (HEX code F7H = 1111 0111b) onto the data bus when M1 and IORQ are both active LOW (Interrupt Acknowledge cycle).',
        technicalDetails: 'Opcode F7H has bit D3 = 0, and all other bits (D7, D6, D5, D4, D2, D1, D0) = 1. The circuit uses an octal tri-state buffer (such as 74LS244) enabled by the active-low signal M1_bar + IORQ_bar. The buffer inputs are wired to Vcc (+5V via pull-ups) for bits that are 1, and GND for bit D3.',
        examTips: 'Exam Q4(c) carries 6 marks: Draw the push-button flip-flop, the INT acknowledge logic gate (IORQ AND M1), and the tri-state buffer driving the data bus.'
      },
      {
        name: 'Stepper Motor & Industrial Bus Standards',
        description: 'Stepper motor interfacing requires a driver (e.g. ULN2003 Darlington array) controlled by 4 output bits. Step sequences include Wave Drive (1-phase on), Full Step (2-phase on: 03H, 06H, 0CH, 09H), and Half Step (8-step: 01H, 03H, 02H, 06H, etc.).',
        technicalDetails: 'Standard buses: RS-232 (serial asynchronous, ±12V levels, baud rate generated by 8253/8251), IEEE-488 GPIB (8-bit parallel instrumentation bus with 3 handshake lines: DAV, NRFD, NDAC), VME Bus (high-performance Eurocard multi-master bus), USB (differential serial D+/D-), and FireWire (IEEE 1394 high-speed isochronous bus).',
        examTips: 'In stepper motor questions, state the lookup table values and calculate rotational speed from step angle and delay between steps.'
      }
    ],
    interactiveTool: 'interrupts'
  }
];
