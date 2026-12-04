/**
 * ECE 382: MICROPROCESSOR SYSTEMS & ASSEMBLY LANGUAGE PROGRAMMING (3 units)
 * Prerequisite Course Specification & Technical Guide
 */

export interface Ece382Section {
  id: string;
  unitTitle: string;
  summary: string;
  topics: {
    title: string;
    description: string;
    technicalDetails: string;
    practicalExample: string;
  }[];
  interactiveType?: 'machine-cycles' | 'addressing-modes' | 'sram-rom-interfacing' | 'ideal-vs-real';
}

export const ECE_382_PREREQUISITE: {
  courseCode: string;
  courseTitle: string;
  units: number;
  overview: string;
  imagePath: string;
  sections: Ece382Section[];
} = {
  courseCode: 'ECE 382',
  courseTitle: 'Microprocessor Systems & Assembly Language Programming',
  units: 3,
  overview:
    'ECE 382 serves as the fundamental prerequisite to ECE 481, providing the foundational principles of microprocessor architecture, machine instruction cycles, assembly language programming, address decoding, and basic memory and I/O interfacing techniques.',
  imagePath: '/public/assets/aistudio/image_52baea54.png',
  sections: [
    {
      id: 'ece382-arch',
      unitTitle: '1. Microprocessor Architecture',
      summary:
        'The conceptual foundation of the microprocessor: ideal models versus real physical limits, tri-bus topology, CPU internals, ALU, register hierarchies, and state transition graphs.',
      topics: [
        {
          title: 'The Ideal Microprocessor vs. Practical Limitations',
          description:
            'In theoretical computer science, an ideal microprocessor possesses infinite execution speed, zero latency, unbounded bus width, limitless addressable memory, and zero power dissipation.',
          technicalDetails:
            'Practical physical limitations: (1) Pin-Count & Packaging: Physical IC packages (e.g. 40-pin DIP) force address/data bus multiplexing. (2) Propagation Delays: Gate switching times limit maximum clock frequency. (3) Bus Capacitance & Fan-Out: Driving many memory chips causes signal degradation without bus transceivers (74LS245). (4) Thermal Dissipation: High frequency demands cooling and low-power modes.',
          practicalExample:
            'Why 8085/8086 multiplexes AD0-AD7: To fit within a 40-pin package, the lower 8 bits of the address bus share pins with the data bus, requiring an external 74LS373 latch pulsed by ALE (Address Latch Enable).'
        },
        {
          title: 'Tri-Bus Architecture (Address, Data, Control)',
          description:
            'Microprocessors organize external communication along three distinct, synchronized electronic highways.',
          technicalDetails:
            'Address Bus: Unidirectional. N address lines address 2^N unique memory bytes (e.g., 16 bits = 64KB, 20 bits = 1MB). Data Bus: Bidirectional. Width matches native CPU word size (8-bit in Z80/8085, 16-bit in 8086). Control Bus: Miscellaneous control lines indicating direction of transfer and synchronization: RD_bar, WR_bar, MREQ_bar / IO_M_bar, READY/WAIT, RESET, CLK.',
          practicalExample:
            'Calculating addressable space: A 16-bit address bus can access addresses 0000H to FFFFH = 65,536 bytes (64 KB). An 8-bit data bus moves 1 byte per machine cycle.'
        },
        {
          title: 'CPU Internals: Registers, ALU, and Word Flow',
          description:
            'The CPU coordinates data transformations via the Arithmetic Logic Unit (ALU), internal register files, instruction registers, and timing control logic.',
          technicalDetails:
            'Instruction Word Flow: PC places address on address bus -> byte fetched into Instruction Register (IR) -> Instruction Decoder generates micro-operations. Data Word Flow: Operands moved between RAM and Accumulator/Registers through the internal data bus. State Transition: Sequence through FETCH -> DECODE -> EXECUTE -> WAIT (if memory slow) -> HALT / INTERRUPT states.',
          practicalExample:
            'Executing ADD A, B: The instruction code is fetched in M1 (T1-T4). In execute phase, the ALU reads operand from register B and Accumulator A, adds them, stores the sum back into A, and sets Flag register bits (Zero, Carry, Sign).'
        }
      ],
      interactiveType: 'ideal-vs-real'
    },
    {
      id: 'ece382-instructions',
      unitTitle: '2. Instruction Sets, Machine Cycles & Timing Diagrams',
      summary:
        'Addressing modes, flag condition codes, opcode fetch cycles, memory read/write cycles, timing diagrams with wait states, and software tools (assembler, linker, loader, monitor).',
      topics: [
        {
          title: 'Addressing Modes & Status Register',
          description:
            'Addressing modes define how the microprocessor calculates the effective memory or register address of operands.',
          technicalDetails:
            'Common modes: (1) Immediate: Operand is part of instruction (e.g. LD A, 25H). (2) Register Direct: Operands are in internal registers (LD A, B). (3) Direct / Absolute: Memory address specified in instruction (LD A, (4000H)). (4) Register Indirect: Register holds address of operand (LD A, (HL)). (5) Indexed: Address formed by Base Index Register + signed displacement (LD A, (IX+05H)). (6) Relative: PC + signed 8-bit offset (JR NZ, -10).',
          practicalExample:
            'Status Register (Flags): Zero flag (Z=1 if result 0), Sign flag (S=1 if bit 7 is 1), Carry flag (C=1 if addition overflowed 8 bits or subtraction required borrow), Parity/Overflow flag (P/V).'
        },
        {
          title: 'Machine Cycles & Timing Diagrams',
          description:
            'An instruction cycle consists of 1 to 5 machine cycles (M1, M2, M3...), each composed of several clock states (T-states).',
          technicalDetails:
            'M1 (Opcode Fetch): T1 (Address out), T2 (RD asserted, MREQ asserted), T3 (Data read into IR, internal decode), T4 (Execute / refresh). Memory Read: T1 (Address), T2 (RD asserted), T3 (Data latched). Memory Write: T1 (Address), T2 (Data on bus, WR asserted), T3 (WR de-asserted, data written). Wait States (TW): Inserted between T2 and T3 when READY line is pulled low by slow memory.',
          practicalExample:
            'Calculating execution time: If clock = 2MHz (T = 0.5 µs) and an instruction requires M1 (4T) + M2 (3T) = 7 T-states, total execution time = 7 × 0.5 µs = 3.5 µs.'
        },
        {
          title: 'Software Development Tools: Assembler, Compiler, Loader & Monitor',
          description:
            'Software tools bridge human-readable assembly mnemonics to machine-executable binary code stored in ROM.',
          technicalDetails:
            'Assembler: Translates assembly source code (.asm) to machine code object files (.obj), resolving symbolic labels to memory addresses. Compiler: Translates high-level language (C) to machine code. Linker: Combines multiple object modules into a single binary. Loader: Places the binary into target RAM memory. Monitor: A small ROM program that provides a command-line interface for inspecting registers, modifying RAM, and single-stepping execution.',
          practicalExample:
            'Two-Pass Assembler: Pass 1 builds the Symbol Table (maps labels like LOOP to addresses). Pass 2 generates binary opcodes and fills in the forward references from the Symbol Table.'
        }
      ],
      interactiveType: 'machine-cycles'
    },
    {
      id: 'ece382-interfacing',
      unitTitle: '3. Interfacing Techniques, Data Transfers & DMA',
      summary:
        'SRAM and EPROM interfacing, address decoding, CPU-initiated conditional/unconditional transfers, device-initiated interrupts, and Direct Memory Access.',
      topics: [
        {
          title: 'Interfacing Static RAM (SRAM) and EPROM',
          description:
            'Connecting volatile RAM (read/write data) and non-volatile ROM/EPROM (boot firmware, look-up tables) to the microprocessor system bus.',
          technicalDetails:
            'SRAM (e.g. 6116 2Kx8 or 6264 8Kx8): Requires Chip Enable (CE_bar), Output Enable (OE_bar / RD_bar), and Write Enable (WE_bar / WR_bar). EPROM (e.g. 2732 4Kx8): Only requires CE_bar and OE_bar (WE is not used during runtime). Address decoding using 74LS138 or logic gates ensures non-overlapping address maps.',
          practicalExample:
            'Memory Map Design: 0000H - 1FFFH (8KB EPROM for boot program) and 2000H - 3FFFH (8KB SRAM for data variables and stack).'
        },
        {
          title: 'Data Transfer Schemes: Unconditional, Polled & Interrupt-Driven',
          description:
            'Mechanisms by which the CPU coordinates data exchanges with input and output devices.',
          technicalDetails:
            '1. Unconditional Transfer: CPU assumes peripheral is always ready (e.g. simple 7-segment display or LEDs). 2. Conditional (Programmed / Polled) Transfer: CPU repeatedly reads a status register in a busy-wait loop until the device sets a Ready bit. Simple but wastes CPU time. 3. Interrupt-Driven Transfer: Peripheral asserts INT line when ready; CPU finishes current instruction, saves PC to stack, and branches to an Interrupt Service Routine (ISR).',
          practicalExample:
            'Polled vs. Interrupt: In an analog-to-digital converter (ADC), polling repeatedly reads the End-of-Conversion (EOC) pin. In interrupt mode, EOC connects to the CPU INT pin, freeing the CPU to execute math while conversion takes place.'
        },
        {
          title: 'Direct Memory Access (DMA)',
          description:
            'High-speed data transfer mechanism where data moves directly between memory and high-throughput peripherals (disks, network, display) without CPU intervention.',
          technicalDetails:
            'DMA sequence: Peripheral requests service -> DMA Controller (8237/8257) asserts HOLD / BUSREQ to CPU -> CPU floats address, data, and control lines and asserts HLDA / BUSACK -> DMA controller takes control of buses to transfer data at hardware memory speed -> de-asserts HOLD to return bus to CPU. Modes: Burst Transfer (entire block), Cycle Stealing (one byte per CPU cycle).',
          practicalExample:
            'Disk Controller Transfer: Transferring a 512-byte disk sector via DMA takes ~512 bus cycles, compared to ~5,000 cycles if the CPU performed byte-by-byte IN/OUT polling loops.'
        }
      ],
      interactiveType: 'sram-rom-interfacing'
    }
  ]
};
