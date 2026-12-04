import { ExamQuestion } from '../types/course';

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'exam-2024-q1',
    examTitle: 'Moi University Examination 2023/2024',
    year: '2023/2024',
    questionNumber: 1,
    title: 'Stack Architecture, Subroutine Calling & Register Swapping',
    totalMarks: 14,
    introText: 'Answer any five out of seven questions. All questions carry equal marks (14 marks each).',
    parts: [
      {
        partId: 'q1a',
        label: '(a) Definitions: Stack & Subroutine',
        marks: 2,
        questionText: 'Define the following:\n(i) Stack (1 mark)\n(ii) Subroutine (1 mark)',
        modelSolution: `(i) Stack: A Last-In, First-Out (LIFO) reserved block of read/write (RAM) memory used for temporary storage of return addresses during CALL/subroutine execution, interrupt handling, and temporary preservation of register contents via PUSH and POP instructions. The top of the stack is tracked by the 16-bit Stack Pointer (SP) register, which decrements as items are pushed and increments as items are popped.\n\n(ii) Subroutine: An independent, reusable sequence of assembly instructions written once to perform a specific, self-contained task. It is invoked from any location in the main program via a CALL instruction and terminates with a RET (Return) instruction, which restores program flow back to the instruction immediately following the CALL.`,
        rubricCriteria: [
          'Stack defined as LIFO data structure in RAM pointed to by SP (1 mark).',
          'Subroutine defined as reusable code block called via CALL and returning via RET (1 mark).'
        ]
      },
      {
        partId: 'q1b',
        label: '(b) Sequence of Subroutine Execution',
        marks: 4,
        questionText: 'Explain the sequence of program execution when a subroutine is called and executed. (4 marks)',
        modelSolution: `When a subroutine is called and executed, the microprocessor follows this precise hardware sequence:
1. CALL Instruction Fetch: The CPU fetches the 3-byte CALL operand containing the 16-bit subroutine target address.
2. Return Address Pushed to Stack: The address of the next instruction (PC + 3) is placed onto the stack. The Stack Pointer (SP) is decremented by 1, and the high-order byte of the PC is stored at (SP). SP is decremented again by 1, and the low-order byte of the PC is stored at (SP).
3. Jump to Subroutine: The 16-bit target subroutine address from the operand is loaded into the Program Counter (PC), transferring control to the first instruction of the subroutine.
4. Subroutine Execution: The microprocessor sequentially executes the subroutine instructions.
5. Return (RET) Instruction: When the RET opcode is encountered:
   - The low byte is read from memory location (SP) into the lower half of PC, and SP is incremented by 1.
   - The high byte is read from memory location (SP) into the higher half of PC, and SP is incremented by 1.
6. Resume Main Program: Program counter now holds the original return address, resuming execution of the main program immediately after the CALL.`,
        rubricCriteria: [
          'Pushing return address (PC+3) onto stack with SP decrement by 2 (1.5 marks).',
          'Loading PC with subroutine start address (1 mark).',
          'Executing subroutine instructions (0.5 mark).',
          'Popping return address from stack to PC with SP increment by 2 upon RET (1 mark).'
        ]
      },
      {
        partId: 'q1c',
        label: '(c) Memory Swap Program using Stack and HL/BC',
        marks: 5,
        questionText: 'The R/W memory of the system ranges from 2000H to 23FFH. Using the stack, write a Z80 program to exchange the contents of memory locations 22A2H and 2110H using register pairs HL and BC. (5 marks)',
        defaultAnswer: `; Z80 Program to exchange contents of 22A2H and 2110H
; Memory range: 2000H to 23FFH
        LD SP, 23FFH      ; Initialize stack pointer to top of RAM
        LD HL, (22A2H)    ; Load contents of 22A2H into HL
        LD BC, (2110H)    ; Load contents of 2110H into BC
        PUSH HL           ; Push HL contents onto stack
        PUSH BC           ; Push BC contents onto stack
        POP HL            ; Pop BC value into HL (now holds 2110H data)
        POP BC            ; Pop HL value into BC (now holds 22A2H data)
        LD (22A2H), HL    ; Store original 2110H data into 22A2H
        LD (2110H), BC    ; Store original 22A2H data into 2110H
        HALT`,
        modelSolution: `Method A: 16-Bit Word Exchange (or 8-bit byte exchange) using Stack:
\`\`\`assembly
        ORG 2000H
        LD SP, 23FFH      ; Initialize Stack Pointer to top of RAM (2000H - 23FFH)
        LD HL, (22A2H)    ; Load data from 22A2H into HL
        LD BC, (2110H)    ; Load data from 2110H into BC
        PUSH HL           ; Save 22A2H data on stack
        PUSH BC           ; Save 2110H data on stack
        POP HL            ; Pop former BC data into HL
        POP BC            ; Pop former HL data into BC
        LD (22A2H), HL    ; Write swapped data back to 22A2H
        LD (2110H), BC    ; Write swapped data back to 2110H
        HALT
\`\`\`
Method B: 8-Bit Byte Exchange using HL, BC pointers and PUSH/POP:
\`\`\`assembly
        LD SP, 23FFH
        LD HL, 22A2H      ; HL points to 22A2H
        LD BC, 2110H      ; BC points to 2110H
        LD A, (HL)        ; Read byte from 22A2H
        PUSH AF           ; Push byte onto stack
        LD A, (BC)        ; Read byte from 2110H
        LD (HL), A        ; Store byte into 22A2H
        POP AF            ; Retrieve original 22A2H byte from stack
        LD (BC), A        ; Store byte into 2110H
        HALT
\`\`\``,
        rubricCriteria: [
          'Stack pointer initialization within RAM range 2000H-23FFH (1 mark).',
          'Correct addressing of memory locations 22A2H and 2110H (1 mark).',
          'Use of PUSH and POP to swap register/data contents (2 marks).',
          'Writing swapped contents back to reciprocal memory locations (1 mark).'
        ]
      },
      {
        partId: 'q1d',
        label: '(d) Stack Pointer Trace and Memory Contents',
        marks: 3,
        questionText: `Specify the address in the stack pointer and the contents of memory locations 2090H-2099H after the execution of the following instructions:
LD SP, 219AH
XOR A
LD H, A
LD L, A
LD B, 05H
LOOP: PUSH HL
DEC B
JP NZ, LOOP (3 marks)`,
        defaultAnswer: `Final Stack Pointer address: SP = 2190H

Memory Contents:
Address: 2190H = 00H
Address: 2191H = 00H
Address: 2192H = 00H
Address: 2193H = 00H
Address: 2194H = 00H
Address: 2195H = 00H
Address: 2196H = 00H
Address: 2197H = 00H
Address: 2198H = 00H
Address: 2199H = 00H

(Locations 2090H-2099H remain unwritten/unchanged by the stack since SP started at 219AH and decremented to 2190H).`,
        modelSolution: `Step-by-Step Instruction Trace:
1. \`LD SP, 219AH\` -> Stack Pointer set to 219AH.
2. \`XOR A\` -> Accumulator A is cleared to 00H, flags updated.
3. \`LD H, A\` -> H = 00H.
4. \`LD L, A\` -> L = 00H (therefore register pair HL = 0000H).
5. \`LD B, 05H\` -> Counter register B initialized to 5.
6. The loop executes 5 times:
   - Each \`PUSH HL\` decrements SP by 2 and writes 2 bytes (H=00H at SP-1, L=00H at SP-2).
   - Iteration 1: SP decrements from 219AH to 2198H. Memory 2199H = 00H, 2198H = 00H.
   - Iteration 2: SP decrements to 2196H. Memory 2197H = 00H, 2196H = 00H.
   - Iteration 3: SP decrements to 2194H. Memory 2195H = 00H, 2194H = 00H.
   - Iteration 4: SP decrements to 2192H. Memory 2193H = 00H, 2192H = 00H.
   - Iteration 5: SP decrements to 2190H. Memory 2191H = 00H, 2190H = 00H.
   - \`DEC B\` sets B = 0, Zero flag Z = 1; \`JP NZ, LOOP\` falls through.

Final Values:
- Stack Pointer: SP = 2190H (decremented by 10 = 0AH from 219AH).
- Memory locations 2190H through 2199H contain 00H.
- Memory locations 2090H through 2099H:
  *Note on exam paper printing:* If the question intends 2190H-2199H, all ten bytes are 00H. If strictly 2090H-2099H, they remain unaffected (random RAM / unwritten) because stack activity occurred entirely in the 2190H-219AH range.`,
        rubricCriteria: [
          'Correct final Stack Pointer SP = 2190H (1 mark).',
          'Showing that HL = 0000H is pushed 5 times (total 10 bytes) (1 mark).',
          'Specifying memory contents as 00H across the decremented stack range (1 mark).'
        ]
      }
    ]
  },
  {
    id: 'exam-2024-q2',
    examTitle: 'Moi University Examination 2023/2024 & CAT II',
    year: '2023/2024 & 2025 CAT II',
    questionNumber: 2,
    title: 'Input Port Polling, Memory Comparison & 1-Second Delay Output',
    totalMarks: 14,
    introText: `A microprocessor is required to perform the following operation:
(i) Continuously poll input port 1 and read the input data at port 1.
(ii) Compare the 8-bit input with that stored at some memory location (4000H).
(iii) If the input data is the same as that stored in (4000H), display 0FH at output port 2, five times with 1 second intervals, and thereafter go back to step (i).
(iv) If the input data is not the same as that stored in (4000H), display F0H at output port 2, five times with 1 second intervals, and thereafter go back to step (i).`,
    parts: [
      {
        partId: 'q2a',
        label: '(a) Flowchart of the Polling Process',
        marks: 6,
        questionText: 'Draw the flowchart of the process. (6 marks)',
        modelSolution: `Flowchart Structure:
1. START block.
2. Initialize Stack Pointer (LD SP, top of RAM).
3. Read Input Port 1: IN A, (01H).
4. Fetch memory content: LD HL, 4000H; CP (HL).
5. Decision Diamond: Is Input == (4000H)?
   - YES (Equal / Match):
     * Set Pattern = 0FH
     * Set Counter = 5
     * Loop: Output Pattern to Port 2 (OUT (02H), A)
     * Call DELAY_1S subroutine
     * Decrement Counter; If Counter != 0, repeat loop
     * Branch back to Step 3 (Continuous Polling)
   - NO (Not Equal / Mismatch):
     * Set Pattern = F0H
     * Set Counter = 5
     * Loop: Output Pattern to Port 2 (OUT (02H), A)
     * Call DELAY_1S subroutine
     * Decrement Counter; If Counter != 0, repeat loop
     * Branch back to Step 3 (Continuous Polling)`,
        flowchart: [
          'Start -> Initialize SP',
          'Poll Port 1 -> IN A, (01H)',
          'Compare A with contents of (4000H)',
          'Branch: Match -> Output 0FH x 5 (1s delay each)',
          'Branch: Mismatch -> Output F0H x 5 (1s delay each)',
          'Loop back to Poll Port 1 unconditionally'
        ],
        rubricCriteria: [
          'Polling loop reading port 1 and comparing with (4000H) (2 marks).',
          'Decision branch for equal vs not equal (1.5 marks).',
          'Counter loop for 5 iterations with 1s delay call (1.5 marks).',
          'Unconditional return back to continuous polling (1 mark).'
        ]
      },
      {
        partId: 'q2b',
        label: '(b) Z80 Assembly Program with 1MHz Clock Delay Subroutine',
        marks: 8,
        questionText: 'Assuming that the Z80 runs on a 1MHz clock, write a Z80 program for the process. Use a subroutine to implement the delay of approximately 1 second. (8 marks)',
        defaultAnswer: `; ECE 481 - Polling & Output with 1s Delay Subroutine
; Clock frequency = 1 MHz -> 1 T-state = 1 microsecond (1 us)
; 1 second delay = 1,000,000 T-states

        ORG 2000H
        LD SP, 23FFH        ; Initialize stack pointer

POLL:   IN A, (01H)         ; Read 8-bit input from Port 1
        LD HL, 4000H        ; HL points to memory location 4000H
        CP (HL)             ; Compare Accumulator with (4000H)
        JP Z, MATCH         ; If equal (Z=1), jump to MATCH

MISMATCH:
        LD C, 05H           ; Flash counter = 5 times
LOOP_MIS:
        LD A, 0F0H          ; Load mismatch pattern F0H
        OUT (02H), A        ; Output F0H to Port 2
        CALL DELAY_1S       ; 1 second delay
        DEC C               ; Decrement counter
        JP NZ, LOOP_MIS     ; Repeat 5 times
        JP POLL             ; Return to continuous polling

MATCH:
        LD C, 05H           ; Flash counter = 5 times
LOOP_MAT:
        LD A, 00FH          ; Load match pattern 0FH
        OUT (02H), A        ; Output 0FH to Port 2
        CALL DELAY_1S       ; 1 second delay
        DEC C               ; Decrement counter
        JP NZ, LOOP_MAT     ; Repeat 5 times
        JP POLL             ; Return to continuous polling

; Delay Subroutine: Approx 1,000,000 T-states at 1MHz (1 us per T-state)
DELAY_1S:
        PUSH BC             ; (11 T-states) Save registers
        PUSH DE             ; (11 T-states)
        LD B, 0AH           ; Outer loop count = 10
D_OUTER:
        LD DE, 4E20H        ; Inner loop count = 20,000 decimal
D_INNER:
        DEC DE              ; (6 T-states)
        LD A, D             ; (4 T-states)
        OR E                ; (4 T-states)
        JP NZ, D_INNER      ; (10 T-states) -> 24 T-states x 20,000 = 480,000 T-states
        DJNZ D_OUTER        ; (13 T-states)
        POP DE              ; (10 T-states)
        POP BC              ; (10 T-states)
        RET                 ; (10 T-states)`,
        modelSolution: `Complete Z80 Assembly Program:
\`\`\`assembly
        ORG 2000H
        LD SP, 23FFH        ; Initialize Stack Pointer

POLL:   IN A, (01H)         ; Step (i): Read input from port 1
        LD HL, 4000H        ; Pointer to comparison byte
        CP (HL)             ; Step (ii): Compare input with (4000H)
        JP Z, EQUAL         ; Branch if identical

NOTEQUAL:
        LD B, 05H           ; Step (iv): 5 iterations
NE_LOOP:
        LD A, 0F0H          ; Pattern F0H
        OUT (02H), A        ; Display at output port 2
        CALL DELAY_1S       ; Call 1-second delay
        DJNZ NE_LOOP        ; Decrement B and loop if not zero
        JP POLL             ; Loop back to continuous polling

EQUAL:
        LD B, 05H           ; Step (iii): 5 iterations
EQ_LOOP:
        LD A, 0FH           ; Pattern 0FH
        OUT (02H), A        ; Display at output port 2
        CALL DELAY_1S       ; Call 1-second delay
        DJNZ EQ_LOOP        ; Decrement B and loop if not zero
        JP POLL             ; Loop back to continuous polling

; Subroutine DELAY_1S:
; Clock frequency = 1 MHz -> T = 1 / (1 * 10^6) = 1 us
; Delay needed = 1.0 s = 1,000,000 T-states
DELAY_1S:
        PUSH AF             ; 11 T-states
        PUSH BC             ; 11 T-states
        PUSH DE             ; 11 T-states

        LD C, 0AH           ; Outer loop = 10
D_OUT:  LD DE, 4E20H        ; Inner count = 20000 (20000 x 24 T = 480,000 T)
D_IN:   DEC DE              ; 6 T-states
        LD A, D             ; 4 T-states
        OR E                ; 4 T-states
        JP NZ, D_IN         ; 10 T-states (Total inner = 24 T-states)
        DEC C               ; 4 T-states
        JP NZ, D_OUT        ; 10 T-states

        POP DE              ; 10 T-states
        POP BC              ; 10 T-states
        POP AF              ; 10 T-states
        RET                 ; 10 T-states
\`\`\`
Timing Calculation Explanation:
- Clock frequency = 1MHz, therefore 1 T-state = 1 microsecond.
- To produce 1 second: Total T-states required = 1,000,000.
- Inner loop (\`DEC DE\`, \`LD A, D\`, \`OR E\`, \`JP NZ\`) takes $6 + 4 + 4 + 10 = 24$ T-states.
- With inner count $N_1 = 20,000$ and outer loop $N_2 = 10$, total T-states $\approx 24 \times 20,000 \times 10 = 480,000 \times 2 \approx 1,000,000$ T-states $\times 1\,\mu\text{s} = 1.0\,\text{s}$.`,
        rubricCriteria: [
          'Correct polling loop with IN A, (01H) and comparison with (4000H) (2 marks).',
          'Outputting 0FH and F0H to Port 2 with 5-iteration counter (2 marks).',
          'Delay subroutine implementation with nested counter registers (2 marks).',
          'Precise T-state calculation showing 1,000,000 cycles at 1MHz (2 marks).'
        ]
      }
    ]
  },
  {
    id: 'exam-2024-q3',
    examTitle: 'Moi University Examination 2023/2024',
    year: '2023/2024',
    questionNumber: 3,
    title: 'Memory Interfacing: 2732 EPROM (4096x8) & 74LS138 3-to-8 Decoder',
    totalMarks: 14,
    introText: 'It is desired to interface a 2732 EPROM memory chip to a Z80 microprocessor. The chip comprises of 4096x8 memory registers with chip enable (CE_bar) and output enable (OE_bar) control signals shown in Fig. Qn 3(a). You are required to use a 74LS138 decoder chip to interface the memory to the Z80. The 74LS138 is a 3-to-8 line decoder with 3 enable pins, two of which are active low, and one active high as shown in Fig. Qn 3(b). You may use additional NOT, AND and NAND gates.',
    parts: [
      {
        partId: 'q3a',
        label: '(a) Sequence in which Z80 reads from memory',
        marks: 3,
        questionText: 'Enumerate the sequence in which the Z80 reads from the memory. (3 marks)',
        modelSolution: `The sequence of operations during a Z80 memory read machine cycle (M1 opcode fetch or memory read) is:
1. Address Generation: The Z80 places the 16-bit memory address on the address bus (A0-A15). The address becomes valid early in T1.
2. Memory Request & Read Activation: In T2, the Z80 asserts the active-low Memory Request (MREQ_bar) signal indicating a valid memory operation, and asserts the active-low Read (RD_bar) control line.
3. Address Decoding & Chip Selection: The address lines and MREQ enable the 74LS138 decoder, driving the selected active-low output (e.g. Y0_bar) to the EPROM's Chip Enable (CE_bar) pin. The RD_bar signal is connected to Output Enable (OE_bar).
4. Data Output to Bus: Once CE_bar and OE_bar are both LOW, the 2732 EPROM accesses the internal register specified by A0-A11 and gates the 8-bit stored data onto the data bus (D0-D7).
5. Data Latching: Towards the falling edge of T3, the Z80 latches the data from the data bus into its internal register (e.g., Accumulator or Instruction Register).
6. Cycle Termination: The Z80 de-asserts RD_bar and MREQ_bar (returning them HIGH), causing the EPROM to place its data outputs back into a high-impedance state.`,
        rubricCriteria: [
          'Address placed on A0-A15 during T1 (0.5 mark).',
          'Assertion of MREQ_bar and RD_bar (1 mark).',
          'Activation of CE_bar and OE_bar enabling EPROM data onto D0-D7 (1 mark).',
          'Data latched into Z80 and de-assertion of control lines (0.5 mark).'
        ]
      },
      {
        partId: 'q3b',
        label: '(b) Function Table for the 74LS138 Decoder',
        marks: 3,
        questionText: 'Draw the function table for the 74LS138 decoder. (3 marks)',
        modelSolution: `74LS138 Function (Truth) Table:

Enables: G1 (Active High, Pin 6), G2A_bar (Active Low, Pin 4), G2B_bar (Active Low, Pin 5)
Select Inputs: C (MSB, Pin 3), B (Pin 2), A (LSB, Pin 1)
Outputs: Y0_bar to Y7_bar (Active Low)

| G1 | G2A_bar | G2B_bar | C | B | A | Y0 | Y1 | Y2 | Y3 | Y4 | Y5 | Y6 | Y7 |
|:--:|:-------:|:-------:|:-:|:-:|:-:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| 0  |    X    |    X    | X | X | X | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | (Disabled)
| X  |    1    |    X    | X | X | X | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | (Disabled)
| X  |    X    |    1    | X | X | X | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | (Disabled)
| 1  |    0    |    0    | 0 | 0 | 0 | 0  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | (Y0 Active)
| 1  |    0    |    0    | 0 | 0 | 1 | 1  | 0  | 1  | 1  | 1  | 1  | 1  | 1  | (Y1 Active)
| 1  |    0    |    0    | 0 | 1 | 0 | 1  | 1  | 0  | 1  | 1  | 1  | 1  | 1  | (Y2 Active)
| 1  |    0    |    0    | 0 | 1 | 1 | 1  | 1  | 1  | 0  | 1  | 1  | 1  | 1  | (Y3 Active)
| 1  |    0    |    0    | 1 | 0 | 0 | 1  | 1  | 1  | 1  | 0  | 1  | 1  | 1  | (Y4 Active)
| 1  |    0    |    0    | 1 | 0 | 1 | 1  | 1  | 1  | 1  | 1  | 0  | 1  | 1  | (Y5 Active)
| 1  |    0    |    0    | 1 | 1 | 0 | 1  | 1  | 1  | 1  | 1  | 1  | 0  | 1  | (Y6 Active)
| 1  |    0    |    0    | 1 | 1 | 1 | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 0  | (Y7 Active)`,
        rubricCriteria: [
          'Correct enable conditions (G1=1, G2A=0, G2B=0) (1 mark).',
          'Binary select combinations for C, B, A (000 to 111) (1 mark).',
          'Showing active-low outputs Y0-Y7 (0 when selected, 1 otherwise) (1 mark).'
        ]
      },
      {
        partId: 'q3c',
        label: '(c) Interfacing Steps for 2732 EPROM to Z80',
        marks: 3,
        questionText: 'Explain the necessary steps to be undertaken during the interfacing. (3 marks)',
        modelSolution: `Interfacing Steps:
1. Capacity & Address Line Allocation:
   - 2732 EPROM capacity is 4096 bytes (4KB) = 2^12 x 8 bits.
   - Therefore, 12 address lines (A0 to A11) are connected directly from the Z80 address bus to the 2732 address pins (A0-A11) to address each of the 4096 memory locations within the chip.
2. Decoder Select Line Assignment:
   - Connect the next three higher address lines A12, A13, A14 from the Z80 to the select inputs A, B, C of the 74LS138 decoder (A12 -> A, A13 -> B, A14 -> C).
3. Decoder Enable Connection:
   - Address line A15 is tied to Enable input (or inverted to G2A_bar).
   - Control line MREQ_bar from Z80 is connected to an active-low enable pin (e.g., G2A_bar or G2B_bar) to ensure decoding occurs only during memory cycles (not I/O cycles).
   - Enable G1 is tied to +5V (Vcc) or a high address line.
4. Chip Enable (CE_bar) & Output Enable (OE_bar) Connections:
   - Connect active-low output Y0_bar (or chosen range Y_k) from 74LS138 directly to the CE_bar (Chip Enable) pin of the 2732.
   - Connect the Z80 RD_bar control line directly to the OE_bar/Vpp (Output Enable) pin of the 2732 EPROM.
5. Data Bus Connection:
   - Connect the 8 data output pins (O0-O7 or D0-D7) of the 2732 directly to the Z80 bidirectional data bus (D0-D7).`,
        rubricCriteria: [
          'Allocating A0-A11 for internal 4KB chip addressing (1 mark).',
          'Connecting A12-A14 to decoder select lines A, B, C (1 mark).',
          'Gating MREQ_bar to decoder enable and RD_bar to OE_bar (1 mark).'
        ]
      },
      {
        partId: 'q3d',
        label: '(d) Schematic Diagram of Interfacing Circuit',
        marks: 5,
        questionText: 'Sketch the schematic diagram for the interface. (5 marks)',
        modelSolution: `Schematic Diagram Specification:

1. Z80 CPU Connections:
   - A0 - A11 -----> Connected directly to 2732 EPROM pins A0 - A11
   - A12 ----------> 74LS138 Pin 1 (Select Input A)
   - A13 ----------> 74LS138 Pin 2 (Select Input B)
   - A14 ----------> 74LS138 Pin 3 (Select Input C)
   - A15 ----------> 74LS138 Pin 4 (G2A_bar) [Active Low for 0000H - 7FFFH range]
   - MREQ_bar -----> 74LS138 Pin 5 (G2B_bar) [Active Low Memory Request]
   - +5V (Vcc) ----> 74LS138 Pin 6 (G1 Active High Enable)

2. Decoder Output:
   - 74LS138 Output Y0_bar (Pin 15) ----> 2732 EPROM CE_bar (Pin 18, Chip Enable)
   [Address Range decoded: 0000H - 0FFFH, exactly 4096 bytes]

3. EPROM Control & Data Bus:
   - Z80 RD_bar ---> 2732 OE_bar/Vpp (Pin 20, Output Enable)
   - 2732 O0 - O7 -> Z80 Data Bus D0 - D7
   - 2732 Vcc ----> +5V, GND -----> Ground`,
        schematicDiagram: `
       Z80 CPU                   74LS138 DECODER               2732 EPROM (4K x 8)
   +--------------+             +---------------+             +-----------------+
   |              |             |               |             |                 |
   |      A0 - A11|=============|===============|============>|A0 - A11         |
   |              |             |               |             |                 |
   |           A12|------------>|A (Pin 1)      |             |                 |
   |           A13|------------>|B (Pin 2)      |             |                 |
   |           A14|------------>|C (Pin 3)      |             |                 |
   |              |             |               |             |                 |
   |           A15|------------>|G2A_bar (Pin 4)|             |                 |
   |      MREQ_bar|------------>|G2B_bar (Pin 5)|             |                 |
   |          +5V |------------>|G1 (Pin 6)     |             |                 |
   |              |             |               |             |                 |
   |              |             |   Y0_bar(P15) |------------>|CE_bar           |
   |              |             +---------------+             |                 |
   |        RD_bar|==========================================>|OE_bar / Vpp     |
   |              |                                           |                 |
   |      D0 - D7 |<==========================================|O0 - O7 (Data)   |
   +--------------+                                           +-----------------+
`,
        rubricCriteria: [
          'Correct wiring of A0-A11 from Z80 to 2732 (1 mark).',
          'Wiring of A12, A13, A14 to decoder select lines A, B, C (1 mark).',
          'Proper gating of A15 and MREQ_bar into decoder enables (1.5 marks).',
          'Wiring of Y0_bar to CE_bar, RD_bar to OE_bar, and D0-D7 data bus (1.5 marks).'
        ]
      }
    ]
  },
  {
    id: 'exam-2024-q4',
    examTitle: 'Moi University Examination 2023/2024 & CAT II',
    year: '2023/2024 & 2025 CAT II',
    questionNumber: 4,
    title: 'Interrupt Structures & Hardware RST 30H Insertion Circuit',
    totalMarks: 14,
    introText: 'Interrupt handling in microprocessors, comparison of maskable and non-maskable interrupts, Z80 maskable modes, and hardware vector generation.',
    parts: [
      {
        partId: 'q4a',
        label: '(a) Maskable vs Non-Maskable Interrupts',
        marks: 2,
        questionText: 'Distinguish between maskable and non-maskable interrupts. (2 marks)',
        modelSolution: `1. Maskable Interrupt (INT):
- An interrupt input that can be enabled or disabled (ignored) under software control using assembly instructions (EI - Enable Interrupts, DI - Disable Interrupts).
- Typically used for routine I/O peripheral requests (e.g. keyboard input, serial data ready, timer ticks) where the CPU can defer service without catastrophic loss.

2. Non-Maskable Interrupt (NMI):
- An interrupt pin that CANNOT be disabled or ignored by software; it has the highest priority and always forces the CPU to suspend current execution regardless of the state of the interrupt enable flip-flop.
- Reserved for critical emergency events such as power failure detection, memory parity errors, or hardware watchdog timer timeouts. In the Z80, NMI automatically vectors to fixed address 0066H.`,
        rubricCriteria: [
          'Maskable interrupts can be enabled/disabled by software (EI/DI) (1 mark).',
          'Non-maskable interrupts cannot be disabled and handle critical events (1 mark).'
        ]
      },
      {
        partId: 'q4b',
        label: '(b) Three Modes of Maskable Interrupts in Z80',
        marks: 6,
        questionText: 'Explain the three different modes of maskable interrupts with respect to Z80 microprocessors. (6 marks)',
        modelSolution: `The Z80 supports three distinct maskable interrupt modes set via software instructions IM 0, IM 1, and IM 2:

1. Interrupt Mode 0 (IM 0 - 8080 Compatible Mode):
- The interrupting peripheral must place an executable instruction onto the 8-bit data bus during the Interrupt Acknowledge cycle (when M1 and IORQ are both active LOW).
- Typically, the peripheral inserts a single-byte Restart instruction (RST 00H to RST 38H) or a 3-byte CALL nn instruction.
- The Z80 reads this instruction from the data bus and executes it, branching to the corresponding vector location.

2. Interrupt Mode 1 (IM 1 - Fixed Restart Mode):
- The CPU responds to an active INT signal by automatically performing a restart to a fixed memory address: 0038H.
- The external device DOES NOT need to place any instruction or vector on the data bus.
- Highly cost-effective and simple because no external hardware address gating is required.

3. Interrupt Mode 2 (IM 2 - Vectored Interrupt Mode):
- The most powerful and flexible mode, designed for multi-device peripheral systems (e.g. Z80 PIO, CTC, SIO).
- Vector Address Formation:
  * The programmer initializes the 8-bit Interrupt Vector Register (I) with the high-order byte of the vector table base address (e.g., LD A, 20H; LD I, A).
  * The interrupting peripheral places an 8-bit vector (lower byte) onto the data bus during interrupt acknowledge.
  * The CPU concatenates the I register (high byte) with the bus vector (low byte) to form a 16-bit address pointing into an Interrupt Service Routine (ISR) jump table in memory.
  * The CPU fetches the two consecutive bytes from that table address and loads them into PC to start the specific ISR.`,
        rubricCriteria: [
          'Mode 0: External device supplies instruction on data bus during M1/IORQ (2 marks).',
          'Mode 1: Automatic restart to fixed address 0038H without reading data bus (2 marks).',
          'Mode 2: 16-bit vector table address formed from register I (high) and peripheral byte (low) (2 marks).'
        ]
      },
      {
        partId: 'q4c',
        label: '(c) Circuit Design to Insert RST 30H (Opcode F7H)',
        marks: 6,
        questionText: 'Design a circuit to insert a RST 30H instruction when the MPU is interrupted by a push-button key. The HEX code for RST 30H is F7H. (6 marks)',
        modelSolution: `Design Analysis for RST 30H Insertion:

1. Instruction Binary Representation:
- HEX code = F7H
- Binary = 1111 0111b
- Bit mapping: D7=1, D6=1, D5=1, D4=1, D3=0, D2=1, D1=1, D0=1.
- Only bit D3 is logic LOW (0); all other seven bits (D7-D4, D2-D0) are logic HIGH (1).

2. Interrupt Request Circuit:
- A normally-open push-button switch with an RC or cross-coupled NAND debounce latch triggers an active-low pulse on the Z80 INT pin.
- Alternatively, the push-button clocks a D flip-flop whose Q_bar output pulls the INT line LOW.

3. Interrupt Acknowledge Generation:
- The Z80 acknowledges an interrupt by asserting M1_bar and IORQ_bar simultaneously.
- An OR gate with active-low inputs (or a NOR gate with active-high inputs) produces an active-low INTA_bar (Interrupt Acknowledge) signal:
  INTA_bar = M1_bar OR IORQ_bar.

4. Opcode Gating using Octal Tri-State Buffer (74LS244):
- The 74LS244 has active-low Output Enable inputs (1OE_bar, 2OE_bar) driven by INTA_bar.
- Buffer Inputs connected as follows:
  * Pin 1A1, 1A2, 1A3, 1A4, 2A2, 2A3, 2A4 (corresponding to D7, D6, D5, D4, D2, D1, D0) -> Tied to +5V (Vcc) through 4.7kΩ pull-up resistors (Logic 1).
  * Pin 2A1 (corresponding to D3) -> Tied directly to Ground (GND) (Logic 0).
- Buffer Outputs (1Y1-1Y4, 2Y1-2Y4) connected to Z80 Data Bus lines D0 through D7.
- During normal operation, INTA_bar is HIGH, keeping the buffer outputs in high-impedance (tri-state). When interrupted, INTA_bar goes LOW, driving exactly 1111 0111b (F7H = RST 30H) onto the data bus.`,
        schematicDiagram: `
     +5V
      |
     [4.7k Pull-ups]
      |
      +-----> Inputs D7, D6, D5, D4, D2, D1, D0 (74LS244 Pins: Logic 1)
      |
     GND ---> Input D3 (74LS244 Pin: Logic 0)

   Z80 CPU
   +---------+
   |   M1_bar|----+
   |         |    |---\ OR / NAND
   | IORQ_bar|----+---|/  Gate  \-----> 74LS244 OE_bar (Enable)
   |         |
   | D0 - D7 |<======================= 74LS244 Outputs (F7H = RST 30H)
   |         |
   |  INT_bar|<----------------------- From Push-Button Debounced Switch
   +---------+
`,
        rubricCriteria: [
          'Binary breakdown of F7H showing D3=0 and all other bits=1 (1 mark).',
          'Deriving INTA_bar using M1_bar and IORQ_bar logic (1.5 marks).',
          'Use of tri-state buffer (74LS244) with hardwired inputs to +5V and GND (2 marks).',
          'Push-button debounced trigger connection to INT pin (1.5 marks).'
        ]
      }
    ]
  },
  {
    id: 'exam-2024-q5',
    examTitle: 'Moi University Examination 2023/2024',
    year: '2023/2024',
    questionNumber: 5,
    title: 'I/O Mapping Classification, Address Decoding & Key Debouncing',
    totalMarks: 14,
    introText: 'Analysis of peripheral mapped vs memory mapped I/O, decoding latch addresses with don\'t cares, and mechanical switch bounce suppression.',
    parts: [
      {
        partId: 'q5a',
        label: '(a) Peripheral Mapped vs Memory Mapped I/O',
        marks: 3,
        questionText: 'Distinguish between peripheral mapped I/O and memory mapped I/O. (3 marks)',
        modelSolution: `Comparison Table:

| Feature | Peripheral-Mapped (Isolated) I/O | Memory-Mapped I/O |
|:---|:---|:---|
| Control Signals | Uses IORQ_bar, RD_bar, and WR_bar | Uses MREQ_bar, RD_bar, and WR_bar |
| Instructions | Dedicated I/O instructions only: IN, OUT | Any memory reference instruction: LD, ADD, SUB, CP, etc. |
| Address Space | 8-bit (256 ports) or 16-bit isolated I/O space; does not consume system memory | Shares the 64KB memory space; reduces RAM/ROM capacity |
| Hardware Decoding | Simpler address decoding (often only 8 address lines A0-A7 required) | Full 16-bit address decoding required to avoid overlapping memory |
| Speed / Flexibility | Fast execution; limited addressing modes | Rich addressing modes (indexed, indirect, register indirect) |`,
        rubricCriteria: [
          'Control signals distinction (IORQ vs MREQ) (1 mark).',
          'Instruction set difference (IN/OUT vs memory instructions) (1 mark).',
          'Address space impact (isolated vs shared 64K RAM/ROM space) (1 mark).'
        ]
      },
      {
        partId: 'q5b',
        label: '(b) Circuit Analysis of Figure Qn 5',
        marks: 5,
        questionText: 'Figure Qn 5 shows an I/O interface circuit. Determine, with reasons, whether it is memory mapped or peripheral mapped I/O. What is the port address if all the "don\'t care" address lines are assumed to be logic zero? (5 marks)',
        modelSolution: `Analysis of Figure Qn 5:

1. Mapping Classification:
- The circuit connects an Octal Latch (driving LEDs) via a 3-input NAND gate.
- The three inputs to the NAND gate are:
  1. A15 passed through an inverter (A15_bar).
  2. The control signal WR_bar.
  3. The control signal MREQ_bar (Memory Request).
- Conclusion: Because the circuit is gated by the MREQ_bar (Memory Request) control signal rather than IORQ_bar (I/O Request), it is MEMORY-MAPPED I/O! The CPU treats writing to the latch as a write to a memory address.

2. Port Address Determination:
- For the Octal Latch Enable (LE) to become active HIGH, the output of the active-low NAND gate must be asserted.
- Address line condition:
  * A15 is connected through an inverter to the gate. Therefore, A15 must be logic 0 (so that inverter output is 1).
  * Control signals WR_bar and MREQ_bar must both be active LOW (logic 0).
- Don't care lines: All remaining address lines (A14 through A0) are don't-care lines.
- Setting all don't-care lines to logic zero:
  * A15 = 0
  * A14 - A0 = 0000 0000 0000 000b
  * Binary address = 0000 0000 0000 0000b = 0000H.
- Answer: Port Address = 0000H (or address range 0000H to 7FFFH where A15=0).`,
        rubricCriteria: [
          'Correct classification as Memory-Mapped I/O with justification of MREQ_bar usage (2.5 marks).',
          'Calculating condition A15 = 0 (1 mark).',
          'Determining final port address as 0000H (1.5 marks).'
        ]
      },
      {
        partId: 'q5c',
        label: '(c) Key Debouncing with Cross-Coupled NAND Gates',
        marks: 6,
        questionText: 'What is meant by key debouncing? Using a pair of NAND gates, explain how key bounce can be eliminated. (6 marks)',
        modelSolution: `1. Definition of Key Bounce:
Mechanical push-buttons and switches consist of flexible metallic spring contacts. When pressed or released, the contacts make and break connection intermittently for 5ms to 20ms before settling into a firm steady state. This mechanical chatter produces a train of voltage pulses. Because the microprocessor operates in megahertz, it would interpret each bounce as a separate keypress. Key debouncing is the process of filtering out these transient pulses to deliver a single, clean logic transition to the MPU.

2. Elimination using Cross-Coupled NAND Gates (SR Latch):
- Circuit Configuration:
  * Uses a Single-Pole Double-Throw (SPDT) switch.
  * The moving contact (pole) is tied to Ground (0V).
  * Contact A connects to NAND 1 input with a pull-up resistor to +5V (Vcc).
  * Contact B connects to NAND 2 input with a pull-up resistor to +5V (Vcc).
  * The output of NAND 1 (Q) is fed back into the second input of NAND 2.
  * The output of NAND 2 (Q_bar) is fed back into the second input of NAND 1.

3. Operation & Elimination Mechanism:
- When the switch rests on Contact A, NAND 1 input is pulled to 0V (logic 0). The output Q immediately flips to logic 1.
- Because Q=1, both inputs to NAND 2 are 1, forcing Q_bar to logic 0. This Q_bar=0 latches NAND 1, keeping Q=1.
- When the key is pressed, the pole leaves Contact A and bounces in mid-air. Both inputs temporarily float to 1 (via pull-ups), but the bistable latch retains its state (Q=1).
- The moment the pole makes its FIRST physical touch with Contact B, NAND 2 input drops to 0, instantly forcing Q_bar to 1 and Q to 0.
- Any subsequent bouncing away from Contact B leaves both inputs at 1, which preserves the latched state (Q=0). The bounce has zero effect.`,
        schematicDiagram: `
         +5V            +5V
          |              |
         [10k]          [10k]
          |              |
          +-----o A      +-----o B
                 \ (SPDT)
                  \
                   o Pole (GND)

       Contact A ---------\ NAND 1 /-------- Q (Clean Debounced Output)
                            \     /      |
                             \___/       |
                               ^         |
                               |---------+
                               |
                               +---------+
                               v         |
       Contact B ---------\ NAND 2 /     |
                            \     /------+-- Q_bar
                             \___/
`,
        rubricCriteria: [
          'Definition of mechanical contact bounce and rationale for debouncing (2 marks).',
          'Schematic circuit with cross-coupled NAND gates, SPDT switch, and pull-up resistors (2 marks).',
          'Step-by-step bistable latching explanation showing first-contact latch action (2 marks).'
        ]
      }
    ]
  },
  {
    id: 'exam-2024-q6',
    examTitle: 'Moi University Examination 2023/2024 & CAT II',
    year: '2023/2024 & 2025 CAT II',
    questionNumber: 6,
    title: 'Handshake Signals, Programmable Devices & Z80 PIO Address Decoding',
    totalMarks: 14,
    introText: 'Handshaking mechanisms, hardware requirements of interfacing chips, Z80 PIO modes, and address decoding from Fig. Qn 6.',
    parts: [
      {
        partId: 'q6a',
        label: '(a) Functions of Handshake Signals',
        marks: 2,
        questionText: 'Explain the functions of handshake signals. (2 marks)',
        modelSolution: `Handshake signals coordinate asynchronous data transfers between two digital systems (e.g. microprocessor and peripheral) running at different operating speeds.
Key Functions:
1. Synchronization: Enables the transmitter (e.g. CPU) to announce that valid data is ready on the bus (e.g., STROBE or READY signal), preventing the receiver from reading garbage.
2. Flow Control / Acknowledgement: Enables the receiver to signal back that data has been successfully captured (e.g., ACK or BUSY signal), preventing the transmitter from overwriting data before it is processed.`,
        rubricCriteria: [
          'Synchronization of devices running at different speeds (1 mark).',
          'Data ready and data acknowledged verification (1 mark).'
        ]
      },
      {
        partId: 'q6b',
        label: '(b) Four Requirements for a Programmable Interfacing Device',
        marks: 4,
        questionText: 'State any four requirements for a typical programmable interfacing device. (4 marks)',
        modelSolution: `Four Key Requirements:
1. Internal Data & Control Registers: Must have internal command/mode registers that can be configured by software at runtime (e.g., selecting input/output direction, operating mode, or bit-set/reset).
2. Tri-state Bidirectional Data Bus Buffers: Must feature tri-state data bus lines (D0-D7) so it can interface directly to the shared system data bus without causing bus contention when deselected.
3. Address Decoding / Chip Select Logic: Must provide Chip Enable (CE_bar) and internal register select lines (such as C/D_bar and B/A_bar) to allow the CPU to uniquely address the chip and its internal ports.
4. Handshake and Interrupt Generation Circuitry: Must provide status/handshake lines (Ready, Strobe, Acknowledge) and interrupt request lines (INT) to coordinate asynchronous transfers without tying up the CPU in wait loops.`,
        rubricCriteria: [
          'Programmable command/control registers (1 mark).',
          'Tri-state bidirectional data bus interface (1 mark).',
          'Chip select and register decode logic (1 mark).',
          'Handshake/interrupt control lines (1 mark).'
        ]
      },
      {
        partId: 'q6c',
        label: '(c) Operating Modes of a Z80 PIO and Their Features',
        marks: 4,
        questionText: 'List the operating modes of a Z80 PIO and their features. (4 marks)',
        modelSolution: `The Z80 PIO (Parallel Input/Output) supports four distinct operating modes:

1. Mode 0 - Byte Output Mode:
- The port acts as an 8-bit output port.
- Handshake lines: When the CPU writes data to the port, the PIO asserts READY (ARDY/BRDY) to notify the peripheral. When the peripheral reads the data, it strobes back (ASTB/BSTB), generating an optional CPU interrupt.

2. Mode 1 - Byte Input Mode:
- The port acts as an 8-bit input port.
- Handshake lines: When the peripheral places data on the port, it asserts STROBE. The PIO latches the data, de-asserts READY, and generates an interrupt. Once the CPU reads the port, READY goes high again.

3. Mode 2 - Bidirectional Mode (Port A Only):
- Allows 8-bit bidirectional data transfers using all four handshake lines: Port A lines (ARDY, ASTB) handle output, while Port B handshake lines (BRDY, BSTB) handle input.
- Not available on Port B.

4. Mode 3 - Bit Control (Bit-by-Bit) Mode:
- Allows each of the 8 port lines to be individually programmed as an input or an output via an 8-bit I/O definition word (1 = Input, 0 = Output).
- Handshake lines are disabled in Mode 3, but bit-level interrupts (AND/OR logic mask) can be triggered when monitored inputs reach a specified state.`,
        rubricCriteria: [
          'Mode 0 (Byte Output) with handshake features (1 mark).',
          'Mode 1 (Byte Input) with handshake features (1 mark).',
          'Mode 2 (Bidirectional on Port A only) with 4 handshake lines (1 mark).',
          'Mode 3 (Bit Control / individual pin I/O) without handshake (1 mark).'
        ]
      },
      {
        partId: 'q6d',
        label: '(d) Address Identification for Ports A, B and Control Registers (Fig Qn 6)',
        marks: 4,
        questionText: 'For the schematic shown in Fig. Qn 6, identify the addresses of ports A and B and their control registers. (4 marks)',
        modelSolution: `Address Decoding Analysis of Figure Qn 6:

1. Decoder Input Analysis:
- The 3-to-8 decoder has select inputs connected to Z80 address lines:
  * Select input C (MSD) = A4
  * Select input B = A3
  * Select input A (LSD) = A2
- Output O1 (Pin active LOW) is connected to CE_bar (Chip Enable) of the Z80 PIO.
- For output O1 to be active LOW, the binary select inputs (C, B, A) must be 0 0 1:
  * A4 = 0
  * A3 = 0
  * A2 = 1
- Decoder enable input is connected to A7 (must be active to enable decoder). Assuming don't-care address lines (A7, A6, A5) are zero, or A7=0 depending on whether enable is active-low:
  Base decoded address for O1 with A7-A5=0: A7=0, A6=0, A5=0, A4=0, A3=0, A2=1 -> binary 0000 01xxb = 04H base.

2. PIO Register Select Lines:
- Z80 PIO pins connected to address bus:
  * Address line A1 is connected to C/D_bar (0 = Data, 1 = Control)
  * Address line A0 is connected to B/A_bar (0 = Port A, 1 = Port B)

3. Port Address Calculations:
- Port A Data Register:
  * A7-A2 = 0000 01b, A1 = 0 (Data), A0 = 0 (Port A)
  * Binary: 0000 0100b = 04H
- Port B Data Register:
  * A7-A2 = 0000 01b, A1 = 0 (Data), A0 = 1 (Port B)
  * Binary: 0000 0101b = 05H
- Port A Control Register:
  * A7-A2 = 0000 01b, A1 = 1 (Control), A0 = 0 (Port A)
  * Binary: 0000 0110b = 06H
- Port B Control Register:
  * A7-A2 = 0000 01b, A1 = 1 (Control), A0 = 1 (Port B)
  * Binary: 0000 0111b = 07H

Summary of Port Addresses:
- Port A Data:    04H
- Port B Data:    05H
- Port A Control: 06H
- Port B Control: 07H`,
        rubricCriteria: [
          'Decoder output O1 condition (A4=0, A3=0, A2=1) (1 mark).',
          'Role of A1 (C/D) and A0 (B/A) in register selection (1 mark).',
          'Correct Port A Data (04H) and Port B Data (05H) (1 mark).',
          'Correct Port A Control (06H) and Port B Control (07H) (1 mark).'
        ]
      }
    ]
  },
  {
    id: 'exam-2024-q7',
    examTitle: 'Moi University Examination 2023/2024',
    year: '2023/2024',
    questionNumber: 7,
    title: 'Keypad & 7-Segment Display Interfacing via Z80 PIO',
    totalMarks: 14,
    introText: 'You are required to interface a push-button keypad and seven segment LED display using the Z80 PIO shown in Fig. Qn 7. The PIO ports should be configured as simple input and output without the use of handshake signals.',
    parts: [
      {
        partId: 'q7a',
        label: '(a) Schematic Circuit for the Design',
        marks: 6,
        questionText: 'Sketch the schematic circuit for the design. (6 marks)',
        modelSolution: `Schematic Design Specification:

1. Z80 PIO System Bus Interface:
- Data Bus D0-D7 connected to Z80 Data Bus.
- Control signals: M1_bar, IORQ_bar, RD_bar, CLK connected to Z80 CPU.
- Chip Enable CE_bar driven by address decoder.
- Port Select B/A_bar connected to A0, C/D_bar connected to A1.

2. Port A: Seven Segment LED Display Output (Mode 0 - Simple Output):
- Port A pins A0 through A6 connect to segments a, b, c, d, e, f, g of a common-cathode 7-segment display through seven 330Ω current-limiting resistors.
- Display common cathode pin is tied to Ground (GND).
- Port A pin A7 can be left unconnected or tied to decimal point (dp).

3. Port B: Push-Button Keypad Input (Mode 1 - Simple Input):
- Eight push-buttons (Key 0 through Key 7) are connected to Port B pins B0 through B7.
- Each pin has a 10kΩ pull-up resistor connected to +5V (Vcc).
- When a key is pressed, it shorts that specific port pin directly to Ground (Logic 0). When unpressed, the pull-up holds the pin at Logic 1 (+5V).`,
        schematicDiagram: `
                                   Z80 PIO
                             +-----------------+
  Z80 System Bus             |                 |
  D0 - D7 <=================>| D0 - D7         |
  IORQ_bar ----------------->| IORQ_bar        |
  RD_bar ------------------->| RD_bar          |
  A0 (B/A) ----------------->| B/A             |
  A1 (C/D) ----------------->| C/D             |
  Decoder ------------------>| CE_bar          |
                             |                 |   330 ohm     7-SEGMENT DISPLAY
                             |         Port A0 |---[===]-----> Segment 'a'
                             |         Port A1 |---[===]-----> Segment 'b'
                             |         Port A2 |---[===]-----> Segment 'c'
                             |         Port A3 |---[===]-----> Segment 'd'
                             |         Port A4 |---[===]-----> Segment 'e'
                             |         Port A5 |---[===]-----> Segment 'f'
                             |         Port A6 |---[===]-----> Segment 'g'
                             |                 |               Common Cathode -> GND
      +5V                    |                 |
       |  [10k Pull-ups]     |                 |
       +---[===]---+-------->| Port B0 (Key 0) |
       +---[===]---+-------->| Port B1 (Key 1) |
       +---[===]---+-------->| Port B2 (Key 2) |
       +---[===]---+-------->| Port B3 (Key 3) |
                   |         |                 |
                 [Keys]      +-----------------+
                   |
                  GND (Pressing key pulls pin to 0)
`,
        rubricCriteria: [
          'Correct connection of Z80 system bus (Data, IORQ, RD, CE) to PIO (1.5 marks).',
          'Port A configured as output driving 7-segment display through current limiting resistors (2 marks).',
          'Port B configured as input with push-button keys and pull-up resistors (2 marks).',
          'Common cathode/anode power/ground connections (0.5 mark).'
        ]
      },
      {
        partId: 'q7b',
        label: '(b) Operational Explanation, Lookup Table & Design Considerations',
        marks: 8,
        questionText: 'Explain how, when a key is pressed, its binary value is displayed on a seven segment display. State any assumptions and design considerations to be observed. (8 marks)',
        modelSolution: `Operational Explanation & Algorithm:

1. Port Configuration (Initialization):
- Send control word 0F7H (or 0000 1111b) to Port A Control Register to configure Port A in Mode 0 (Byte Output).
- Send control word 0CFH (or 0100 1111b) to Port B Control Register to configure Port B in Mode 1 (Byte Input).

2. Keypad Polling Routine:
- Read the 8-bit data at Port B using \`IN A, (PORT_B_DATA)\`.
- Because of the pull-up resistors, unpressed lines read 1; a pressed key pulls its line to 0.
- Complement Accumulator (\`CPL\`) or check for zero to detect whether any key is active.
- Decode which bit is 0 (e.g. Bit 0 -> Key 0, Bit 1 -> Key 1, etc.).

3. 7-Segment Lookup Table Conversion:
- The binary key index (0 to 7) is added to the base address of a Seven-Segment Look-up Table stored in memory.
- Common-Cathode Segment Encoding Table (Segments: g f e d c b a):
  * Key 0: 3FH (0011 1111b)
  * Key 1: 06H (0000 0110b)
  * Key 2: 5BH (0101 1011b)
  * Key 3: 4FH (0100 1111b)
  * Key 4: 66H (0110 0110b)
  * Key 5: 6DH (0110 1101b)
  * Key 6: 7DH (0111 1101b)
  * Key 7: 07H (0000 0111b)

4. Display Output:
- Fetch the segment code from the table and output to Port A using \`OUT (PORT_A_DATA), A\`.

5. Design Considerations & Assumptions:
- Current Limiting: LEDs have a forward voltage drop $V_f \approx 1.8\text{V}$ and forward current $I_f \approx 10\text{mA}$. Resistor $R = (5\text{V} - 1.8\text{V}) / 10\text{mA} = 320\Omega \approx 330\Omega$.
- Pull-Up Resistors: 10kΩ pull-up resistors ensure clean CMOS/TTL logic 1 when keys are open.
- Debouncing: A software delay subroutine (e.g. 20ms) must be invoked upon keypress detection to avoid contact bounce flicker.
- Key Lockout: Software must wait until the pressed key is released before accepting the next keypress.`,
        rubricCriteria: [
          'Port mode initialization (Port A output, Port B input) (2 marks).',
          'Keypad polling and active-low detection logic (2 marks).',
          'Seven-segment lookup table for common cathode/anode (2 marks).',
          'Design considerations: current limiting resistors (330 ohm), pull-up resistors (10k), and software debouncing (2 marks).'
        ]
      }
    ]
  }
];

export const Z80_INSTRUCTIONS_QUICK_REF = [
  { mnemonic: 'LD r, r\'', desc: 'Copy source register r\' into destination register r', tStates: 4 },
  { mnemonic: 'LD r, n', desc: 'Load 8-bit immediate value n into register r', tStates: 7 },
  { mnemonic: 'LD r, (HL)', desc: 'Load byte from memory pointed to by HL into register r', tStates: 7 },
  { mnemonic: 'LD (HL), r', desc: 'Store byte from register r into memory pointed to by HL', tStates: 7 },
  { mnemonic: 'LD rp, nn', desc: 'Load 16-bit immediate value into register pair rp (BC, DE, HL, SP)', tStates: 10 },
  { mnemonic: 'PUSH rp', desc: 'Decrement SP by 2, copy register pair rp onto top of stack', tStates: 11 },
  { mnemonic: 'POP rp', desc: 'Copy 2 bytes from top of stack into register pair rp, increment SP by 2', tStates: 10 },
  { mnemonic: 'XOR A', desc: 'Logical Exclusive-OR register A with itself (clears A to 00H, sets Z=1, C=0)', tStates: 4 },
  { mnemonic: 'CP (HL)', desc: 'Compare Accumulator with byte in memory at (HL); sets Z if equal', tStates: 7 },
  { mnemonic: 'IN A, (n)', desc: 'Input 8-bit data from peripheral port n into Accumulator', tStates: 11 },
  { mnemonic: 'OUT (n), A', desc: 'Output 8-bit data from Accumulator to peripheral port n', tStates: 11 },
  { mnemonic: 'CALL nn', desc: 'Push return address PC+3 onto stack, jump to subroutine at nn', tStates: 17 },
  { mnemonic: 'RET', desc: 'Pop return address from stack into PC, resume main program', tStates: 10 },
  { mnemonic: 'DJNZ d', desc: 'Decrement register B; if B != 0, jump relative to address + displacement', tStates: '13/8' },
  { mnemonic: 'JP cc, nn', desc: 'Jump to 16-bit address nn if condition cc is true (Z, NZ, C, NC, etc.)', tStates: 10 }
];
