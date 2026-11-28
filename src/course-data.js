export const INITIAL_USERS = [
  {
    id: 'TUPC-26-0101',
    fullName: 'Juan Dela Cruz',
    email: 'juan.delacruz@gsfe.tupcavite.edu.ph',
    role: 'student',
    isActivated: true,
    retakeGrants: 0,
  },
  {
    id: 'TUPC-26-0102',
    fullName: 'Maria Clara Santos',
    email: 'mariaclara.santos@gsfe.tupcavite.edu.ph',
    role: 'student',
    isActivated: false, // Pre-seeded unactivated account for Sign Up demo
    retakeGrants: 0,
  },
  {
    id: 'TUPC-26-0103',
    fullName: 'Jose Rizalino',
    email: 'jose.rizalino@gsfe.tupcavite.edu.ph',
    role: 'student',
    isActivated: true,
    retakeGrants: 1,
  },
  {
    id: 'TUPC-26-0104',
    fullName: 'Andres Bonifacio',
    email: 'andres.bonifacio@gsfe.tupcavite.edu.ph',
    role: 'student',
    isActivated: true,
    retakeGrants: 0,
  },
  {
    id: 'PROF-01',
    fullName: 'John Reyes',
    email: 'john.reyes@gsfe.tupcavite.edu.ph',
    role: 'teacher',
    isActivated: true,
    retakeGrants: 0,
  },
];

export const INITIAL_EVENTS = [
  {
    id: 1,
    title: 'Module 1.1 - 1.3 Quizzes Due',
    description: 'Complete all three topic quizzes to unlock the 75-item Final Examination.',
    date: '2026-11-28',
    time: '17:00',
    isAnnouncement: true,
    createdBy: 'Prof. John Reyes',
  },
  {
    id: 2,
    title: '74xx IC Breadboard Lab Check',
    description: 'Review 7408 (AND), 7432 (OR), and 7404 (NOT) pinouts before laboratory session.',
    date: '2026-11-30',
    time: '09:00',
    isAnnouncement: true,
    createdBy: 'Prof. John Reyes',
  },
  {
    id: 3,
    title: 'Final Logic Gates Comprehensive Exam',
    description: '75-item timed assessment. Ensure stable connection; answers auto-save live.',
    date: '2026-12-03',
    time: '13:00',
    isAnnouncement: true,
    createdBy: 'Prof. John Reyes',
  },
];

export const INITIAL_MEMOS = [
  {
    userId: 'TUPC-26-0101',
    lessonTag: 'Module 1.2',
    text: 'Remember: 7402 NOR outputs are on pins 1, 4, 10, 13 (reversed compared to 7400/7408!).',
  },
  {
    userId: 'TUPC-26-0101',
    lessonTag: 'Module 1.3',
    text: 'K-Map column Gray code order is always 00, 01, 11, 10.',
  },
];

export const INITIAL_QUIZ_ATTEMPTS = [
  {
    userId: 'TUPC-26-0101',
    moduleId: 1,
    score: 8,
    total: 10,
    percentage: 80,
    passed: true,
    answers: { 0: 0, 1: 1, 2: 1, 3: 1, 4: 2, 5: 1, 6: 0, 7: 1, 8: 0, 9: 0 },
    takenAt: '2026-11-24 10:00:00',
  },
];

export const CURRICULUM_MODULES = [
  {
    id: 1,
    code: '1.1',
    title: 'Introduction to Logic Gates: Symbols & Truth Tables',
    subtitle: 'Basic gates (AND, OR, NOT), universal gates (NAND, NOR), XOR/XNOR, and combinational logic.',
    duration: '15 mins',
    summary:
      'Logic gates are the fundamental building blocks in digital electronics performing Boolean operations on binary inputs HIGH (1) and LOW (0).',
    sections: [
      {
        heading: 'Core & Universal Logic Gates',
        body: 'We work with seven primary logic gates: AND (A·B), OR (A+B), NOT (A\'), NAND ((AB)\'), NOR ((A+B)\'), XOR (A⊕B), and XNOR ((A⊕B)\'). By interconnecting these gates, we construct combinational logic circuits like adders, comparators, multiplexers, and processors.',
      },
      {
        heading: 'Steps to Trace a Combined Logic Circuit',
        bullets: [
          'Label the inputs: Start at the left side with your input variables (such as A, B, and C).',
          'Solve gate by gate: Write the Boolean expression at the output of each gate moving left to right.',
          'Build the truth table: List all 2ⁿ input combinations and fill in intermediate columns before solving final output F.',
          'Check for simpler equivalents: Look for gate combinations yielding the same truth table with fewer chips.',
        ],
      },
      {
        heading: 'Worked Example: F = (A · B) + C',
        body: 'With 3 variables (A, B, C), there are 2³ = 8 input combinations. When A=1, B=0, and C=1: first evaluate A·B = 1·0 = 0, then OR with C: 0 + 1 = 1.',
      },
    ],
  },
  {
    id: 2,
    code: '1.2',
    title: 'Logic Gates: Datasheet Reading & 74xx ICs',
    subtitle: '14-pin DIP configuration, Vcc/GND identification, TTL voltage thresholds (VIH, VIL, VOH, VOL).',
    duration: '20 mins',
    summary:
      'A logic datasheet is an Integrated Circuit (IC) manual published by the manufacturer detailing pin configurations, internal gate wiring, and voltage thresholds.',
    sections: [
      {
        heading: 'How to Read a 14-Pin Logic IC',
        bullets: [
          'Finding Pin 1: Locate the semicircular notch or dot on the left end of the chip. Pin 1 starts at bottom-left, counts right to Pin 7, jumps to Pin 8 at top-right, and counts left to Pin 14 at top-left.',
          'Pin 14 (VCC): Connects to the positive power supply (+5V for standard TTL).',
          'Pin 7 (GND): Connects to circuit ground (0V).',
        ],
      },
      {
        heading: 'Logic Voltage Levels (5V TTL Thresholds)',
        table: [
          { sym: 'VIH', name: 'Input High Voltage', desc: 'Minimum input voltage safely read as logic 1 (HIGH), typically ≥ 2.0 V.' },
          { sym: 'VIL', name: 'Input Low Voltage', desc: 'Maximum input voltage safely read as logic 0 (LOW), typically ≤ 0.8 V.' },
          { sym: 'VOH', name: 'Output High Voltage', desc: 'Voltage produced at an output pin when the gate outputs logic 1 (HIGH).' },
          { sym: 'VOL', name: 'Output Low Voltage', desc: 'Voltage produced at an output pin when the gate outputs logic 0 (LOW).' },
        ],
      },
    ],
  },
  {
    id: 3,
    code: '1.3',
    title: 'Karnaugh Map (K-Map) Simplification',
    subtitle: 'Read truth tables as a grid, group adjacent cells, and turn each group into a simpler Boolean term.',
    duration: '35 mins',
    summary:
      'A Karnaugh Map rearranges a truth table so input combinations that differ by one variable sit next to each other. Grouping those neighbors reveals which variables can be removed from a Boolean expression.',
    sections: [
      {
        heading: '1. What a K-Map shows',
        body: 'A K-Map is a truth table arranged as a grid. Every cell represents exactly one input combination, and the value inside the cell is the function output for that combination.',
        bullets: [
          'With n input variables, the map has 2ⁿ cells: 2 variables give 4 cells, 3 give 8, and 4 give 16.',
          'A 3-variable map uses A for the two rows and BC for the four columns.',
          'The goal is to replace a long list of truth-table rows with a shorter expression that produces the same outputs.',
        ],
      },
      {
        heading: '2. Read the labels: binary order becomes Gray-code order',
        body: 'The columns are ordered 00, 01, 11, 10—not ordinary binary order. This Gray-code arrangement makes each neighboring cell differ in only one input bit.',
        bullets: [
          'For columns BC: 00 → 01 changes C; 01 → 11 changes B; 11 → 10 changes C.',
          'The first and last columns, 00 and 10, are neighbors too: the map wraps around at its edges.',
          'For 3 variables, the minterm order across the A=0 row is m0, m1, m3, m2; across A=1 it is m4, m5, m7, m6.',
          'Example: m6 is binary 110, so A=1 and BC=10. Find row A=1 and column BC=10 to locate it.',
        ],
      },
      {
        heading: '3. Put the truth-table outputs into cells',
        body: 'Minterm numbers are the decimal values of the input bits, with A as the most significant bit. The notation tells you which outputs to place on the map.',
        table: [
          { sym: 'Σm(…)', name: 'Sum of minterms (SOP)', desc: 'Put 1 in each listed minterm cell. Group the 1s, then OR the resulting product terms.' },
          { sym: 'ΠM(…)', name: 'Product of maxterms (POS)', desc: 'Put 0 in each listed maxterm cell. Group the 0s, then AND the resulting sum terms.' },
          { sym: 'X', name: 'Don’t-care input', desc: 'An impossible or unused input combination. Choose 0 or 1 only when it helps make a simpler valid group.' },
        ],
        bullets: [
          'For example, F(A,B,C) = Σm(1,3,4,6) means cells m1, m3, m4, and m6 contain 1; every other cell contains 0.',
          'A minterm is an AND term for one exact input row. A maxterm is an OR term for one exact input row.',
        ],
      },
      {
        heading: '4. Form groups and simplify SOP',
        body: 'Think of a group as a set of neighboring cells where one or more inputs can change without changing the output. Those changing inputs are unnecessary in the simplified term.',
        bullets: [
          'Group 1s in rectangles containing 1, 2, 4, 8, or another power of two cells. A single cell is allowed.',
          'Groups can be horizontal or vertical, never diagonal. A group can wrap across an edge.',
          'Make groups as large as possible while covering every 1. Overlap is allowed when it helps cover all the 1s.',
          'Compare the binary labels in a group: keep variables that stay fixed, and drop variables that change.',
          'Write one product term for each group, then OR the terms together to get Sum of Products (SOP).',
        ],
      },
      {
        heading: '5. Worked example: F(A,B,C) = Σm(1, 3, 4, 6)',
        body: 'Place 1s at m1, m3, m4, and m6. Pair m1 with m3, then pair m4 with m6 across the left and right edges. Each pair removes the input that changes.',
        bullets: [
          'm1 = 001 and m3 = 011: A=0 and C=1 stay fixed; B changes. This pair becomes A′C.',
          'm4 = 100 and m6 = 110: A=1 and C=0 stay fixed; B changes. This wrap-around pair becomes AC′.',
          'OR the two product terms: F = A′C + AC′. B disappears because it changes inside both groups.',
          'Check the result: the expression is 1 exactly for minterms 1, 3, 4, and 6.',
        ],
      },
      {
        heading: '6. POS, maxterms, and don’t-cares',
        body: 'The same grid can simplify a function in Product of Sums form. You change which values you group, but the adjacency rules stay the same.',
        bullets: [
          'For POS, group adjacent 0s instead of 1s. Each group gives one sum term, and you AND the sum terms together.',
          'A don’t-care X may join a group as if it were a 1 for SOP or a 0 for POS, but you do not have to use it.',
          'Never include a definite 0 in an SOP group or a definite 1 in a POS group.',
        ],
      },
      {
        heading: '7. Quick K-Map checklist',
        bullets: [
          'Did I place every listed minterm/maxterm in its correct Gray-code cell?',
          'Does every group contain a power-of-two number of adjacent cells?',
          'Are all required 1s covered for SOP (or 0s for POS), with no forbidden values included?',
          'Did I remove every variable that changes within each group?',
        ],
      },
    ],
  },
];

export const FLASHCARDS_DATA = [
  { id: 1, mod: '1.1', topic: 'Gate Basics', front: 'What do logic 1 and logic 0 represent?', back: 'Logic 1 represents HIGH and logic 0 represents LOW. In real circuits, each state corresponds to a voltage range.' },
  { id: 2, mod: '1.1', topic: 'Gate Basics', front: 'AND gate: when is its output 1?', back: 'Only when all inputs are 1. Boolean notation: A · B, A * B, or AB. Common IC: 7408.' },
  { id: 3, mod: '1.1', topic: 'Gate Basics', front: 'OR gate: when is its output 1?', back: 'When at least one input is 1. Boolean notation: A + B. Common IC: 7432.' },
  { id: 4, mod: '1.1', topic: 'Gate Basics', front: 'What does a NOT gate do?', back: 'It inverts its single input: 0 becomes 1, and 1 becomes 0. It is also called an inverter. Common IC: 7404.' },
  { id: 5, mod: '1.1', topic: 'Gate Basics', front: 'NAND gate: when is its output 0?', back: 'Only when every input is 1. NAND is the negation of AND. Common IC: 7400.' },
  { id: 6, mod: '1.1', topic: 'Gate Basics', front: 'NOR gate: when is its output 1?', back: 'Only when every input is 0. NOR is the negation of OR. Common IC: 7402.' },
  { id: 7, mod: '1.1', topic: 'Gate Basics', front: 'XOR gate: when is its output 1?', back: 'When the inputs differ—exactly one of two inputs is 1. Boolean notation: A ⊕ B. Common IC: 7486.' },
  { id: 8, mod: '1.1', topic: 'Gate Basics', front: 'XNOR gate: when is its output 1?', back: 'When the inputs match (both 0 or both 1). It is the negation of XOR.' },
  { id: 9, mod: '1.1', topic: 'Combined Logic', front: 'What is combinational logic?', back: 'A circuit made by connecting gate outputs to other gate inputs. Its output depends on the current input combination.' },
  { id: 10, mod: '1.1', topic: 'Combined Logic', front: 'How do you trace a multi-gate circuit?', back: 'Label inputs, evaluate each gate from left to right, record intermediate outputs, then complete the truth table.' },
  { id: 11, mod: '1.1', topic: 'Combined Logic', front: 'Evaluate F = (A · B) + C for A=1, B=0, C=1', back: 'A · B = 1 · 0 = 0, then F = 0 + 1 = 1.' },
  { id: 12, mod: '1.2', topic: 'IC Datasheets', front: 'What information does a logic IC datasheet provide?', back: 'It documents the chip, including its pin arrangement, pin functions, internal logic, and electrical specifications.' },
  { id: 13, mod: '1.2', topic: 'IC Datasheets', front: 'How do you identify pin 1 on a 14-pin DIP?', back: 'Find the notch or dot. With the notched end facing left, pin 1 is bottom-left; count to pin 7, then pin 8 is top-right and counting continues toward pin 14.' },
  { id: 14, mod: '1.2', topic: 'IC Datasheets', front: 'What are the power pins on a standard 14-pin 74xx IC?', back: 'Pin 14 connects to the positive supply (commonly +5 V for standard TTL); pin 7 connects to ground.' },
  { id: 15, mod: '1.2', topic: 'IC Datasheets', front: 'What do VIH and VIL specify?', back: 'VIH is the minimum input voltage safely read as HIGH (typically ≥2.0 V for 5 V TTL). VIL is the maximum input voltage safely read as LOW (typically ≤0.8 V).' },
  { id: 16, mod: '1.2', topic: 'IC Datasheets', front: 'What do VOH and VOL specify?', back: 'VOH describes the output voltage for logic HIGH; VOL describes the output voltage for logic LOW.' },
  { id: 17, mod: '1.2', topic: 'IC Datasheets', front: 'Which gate ICs are listed in the lesson?', back: '7408 AND, 7432 OR, 7404 NOT, 7400 NAND, 7402 NOR, and 7486 XOR. The lesson’s XNOR figure repeats 7486; 7486 is an XOR IC.' },
  { id: 18, mod: '1.3', topic: 'K-Maps', front: 'What are a minterm and a maxterm?', back: 'A minterm is an AND (product) of all variables or their complements. A maxterm is an OR (sum) of all variables or their complements.' },
  { id: 19, mod: '1.3', topic: 'K-Maps', front: 'How are SOP and POS represented on a K-map?', back: 'For SOP, group 1s and OR the resulting product terms. For POS, group 0s and AND the resulting sum terms.' },
  { id: 20, mod: '1.3', topic: 'K-Maps', front: 'What is the 4-column Gray-code order?', back: '00, 01, 11, 10. Neighboring columns differ in only one bit.' },
  { id: 21, mod: '1.3', topic: 'K-Maps', front: 'Which cells can form a K-map group?', back: 'Adjacent horizontal or vertical cells in groups of 1, 2, 4, 8, and so on. Diagonal groups are not valid; groups may overlap and wrap across edges.' },
  { id: 22, mod: '1.3', topic: 'K-Maps', front: 'What is a don’t-care (X) cell?', back: 'An input combination that cannot occur or is invalid. Treat it as 0 or 1—whichever helps make a simpler valid grouping.' },
  { id: 23, mod: '1.3', topic: 'K-Maps', front: 'Which variables remain in a K-map group term?', back: 'Keep variables that stay constant throughout the group; remove variables that change.' },
  { id: 24, mod: '1.3', topic: 'K-Maps', front: 'What is the goal when grouping K-map 1s?', back: 'Cover every 1 with one or more valid power-of-two groups, using large groups and as few groups as practical.' },
  { id: 25, mod: '1.3', topic: 'K-Maps', front: 'Why can the left and right K-map edges be grouped?', back: 'K-map edges wrap around: the first and last columns are adjacent in Gray-code order, as are the top and bottom rows.' },
];

export const FLASHCARD_TOPICS = ['Gate Basics', 'Combined Logic', 'IC Datasheets', 'K-Maps'];
export const FLASHCARD_TOPIC_DETAILS = {
  'Gate Basics': {
    title: 'Introduction to Logic Gates',
    module: '1.1',
    description: 'Learn gate behavior, Boolean symbols, and HIGH/LOW outputs.',
  },
  'Combined Logic': {
    title: 'Combined Logic Gates',
    module: '1.1',
    description: 'Trace connected gates and evaluate combined expressions.',
  },
  'IC Datasheets': {
    title: 'Logic Gates: Datasheet Reading',
    module: '1.2',
    description: 'Review 74xx pin layouts, power pins, and voltage levels.',
  },
  'K-Maps': {
    title: 'Karnaugh Map Simplification',
    module: '1.3',
    description: 'Practice Gray-code order, valid groups, SOP, and POS.',
  },
};

// 10-item Quiz Banks directly from the user's Assessment 1.1, 1.2, and 1.3 documents!
export const QUIZ_BANKS = {
  1: [
    {
      id: 'q1-1',
      question: 'In digital electronics and Boolean algebra, what do the values 1 and 0 typically represent?',
      options: ['HIGH and LOW', 'Positive and Negative', 'Input and Output', 'Analog and Digital'],
      correctIndex: 0,
      explanation: 'Digital logic uses HIGH (1) and LOW (0) to represent binary states.',
    },
    {
      id: 'q1-2',
      question: 'Which Boolean expression represents an AND gate with inputs A and B?',
      options: ['A + B', 'A · B (or AB)', "A'", 'A ⊕ B'],
      correctIndex: 1,
      explanation: 'AND operations are written like multiplication, such as A·B, A*B, or AB.',
    },
    {
      id: 'q1-3',
      question: 'When does a 2-input AND gate produce a HIGH (1) output?',
      options: ['Whenever at least one input is 1', 'Only when both inputs are 1', 'Only when both inputs are 0', 'Whenever the two inputs differ'],
      correctIndex: 1,
      explanation: 'An AND gate outputs 1 only when every input is HIGH (1).',
    },
    {
      id: 'q1-4',
      question: 'For a 2-input OR gate, what is the output when Input A = 1 and Input B = 0?',
      options: ['0', '1', 'Undefined', 'Alternating 0 and 1'],
      correctIndex: 1,
      explanation: 'An OR gate outputs 1 if at least one input is 1.',
    },
    {
      id: 'q1-5',
      question: 'Which logic gate has only one input and reverses (inverts) its state at the output?',
      options: ['NAND gate', 'XOR gate', 'NOT gate (logical inverter)', 'NOR gate'],
      correctIndex: 2,
      explanation: 'A NOT gate (inverter) takes one input and flips 0 to 1 or 1 to 0.',
    },
    {
      id: 'q1-6',
      question: 'What is the output of a 2-input NAND gate when Input A = 1 and Input B = 1?',
      options: ['1', '0', '1 then 0', 'Same as an AND gate'],
      correctIndex: 1,
      explanation: 'NAND is the negation of AND; since 1 AND 1 = 1, NAND outputs 0.',
    },
    {
      id: 'q1-7',
      question: 'When does a 2-input NOR gate produce a HIGH (1) output?',
      options: ['Only when both inputs are 0', 'Only when both inputs are 1', 'Whenever at least one input is 1', 'Whenever inputs have opposite values'],
      correctIndex: 0,
      explanation: 'NOR is the opposite of OR; it outputs 1 only when both inputs are 0.',
    },
    {
      id: 'q1-8',
      question: 'How does a 2-input XOR gate behave when both inputs are 1?',
      options: ['Output is 1', 'Output is 0', 'Output becomes an inverter', 'Output equals A + B'],
      correctIndex: 1,
      explanation: 'XOR outputs 1 only when inputs differ, so matching 1s produce 0.',
    },
    {
      id: 'q1-9',
      question: 'Which gate produces a HIGH (1) output when both inputs have the same state (both 0 or both 1)?',
      options: ['AND', 'OR', 'XOR', 'XNOR'],
      correctIndex: 3,
      explanation: 'XNOR is the equivalence gate and outputs 1 when both inputs match.',
    },
    {
      id: 'q1-10',
      question: 'For the combined logic expression F = (A · B) + C, what is F when A = 1, B = 0, and C = 1?',
      options: ['0', '1', '2', 'Cannot be determined'],
      correctIndex: 1,
      explanation: 'A·B = 1·0 = 0, and then 0 + 1 = 1.',
    },
  ],
  2: [
    {
      id: 'q2-1',
      question: 'The ____ (Input High Voltage) is the minimum voltage at an input pin safely read as logic 1 (HIGH), typically at least ____ for 5V TTL.',
      options: ['VIH, 2.0 V', 'VIL, 0.8 V', 'VOH, 5.0 V', 'VOL, 2.5 V'],
      correctIndex: 0,
      explanation: 'VIH (Input High Voltage) is at least 2.0 V for standard 5 V TTL logic.',
    },
    {
      id: 'q2-2',
      question: 'VOH is the output voltage when a gate outputs a _____, while VOL is the output voltage when it outputs a _____.',
      options: ['LOW, HIGH', 'HIGH, LOW', 'VCC, GND', 'VIH, VIL'],
      correctIndex: 1,
      explanation: 'VOH corresponds to Output High (logic 1) and VOL corresponds to Output Low (logic 0).',
    },
    {
      id: 'q2-3',
      icDiagram: '7404',
      question: 'Which logic IC is shown in this 14-pin diagram?',
      options: ['7400 Quad NAND', '7404 Hex Inverter (NOT)', '7408 Quad AND', '7402 Quad NOR'],
      correctIndex: 1,
      explanation: 'Six triangular inverter gates with bubbles indicate the 7404 Hex Inverter IC.',
    },
    {
      id: 'q2-4',
      icDiagram: '7404',
      question: 'In the 7404 Hex Inverter diagram above, what is the pin mode of Pin 6?',
      options: ['VCC', 'GND', 'OUTPUT', 'INPUT'],
      correctIndex: 2,
      explanation: 'Pin 5 feeds the inverter input and Pin 6 is its inverted OUTPUT.',
    },
    {
      id: 'q2-5',
      icDiagram: '7404',
      question: 'In the 7404 Hex Inverter diagram above, what is the pin mode of Pin 9?',
      options: ['VCC', 'GND', 'OUTPUT', 'INPUT'],
      correctIndex: 3,
      explanation: 'On the top row of the 7404, Pin 9 is the INPUT to the inverter whose output is Pin 8.',
    },
    {
      id: 'q2-6',
      icDiagram: '7400',
      question: 'Which Logic Gate IC does this pin diagram belong to?',
      options: ['7400 Quad NAND', '7404 Hex NOT', '7402 Quad NOR', '7408 Quad AND'],
      correctIndex: 0,
      explanation: 'Four D-shaped AND bodies with inversion bubbles on the outputs identify the 7400 Quad NAND IC.',
    },
    {
      id: 'q2-7',
      icDiagram: '7400',
      question: 'In the 7400 Quad NAND diagram above, what is the pin mode of Pin 2?',
      options: ['VCC', 'GND', 'OUTPUT', 'INPUT'],
      correctIndex: 3,
      explanation: 'Pins 1 and 2 are the two INPUTS for the first NAND gate; Pin 3 is the output.',
    },
    {
      id: 'q2-8',
      icDiagram: '7400',
      question: 'In the 7400 Quad NAND diagram above, what is the pin mode of Pin 5?',
      options: ['VCC', 'GND', 'OUTPUT', 'INPUT'],
      correctIndex: 3,
      explanation: 'Pins 4 and 5 are the two INPUTS for the second NAND gate; Pin 6 is the output.',
    },
    {
      id: 'q2-9',
      question: 'A specified IC document published by the manufacturer that acts as the user manual and specification sheet of the chip is a:',
      options: ['Truth Table', 'Karnaugh Map', 'Logic Gate Datasheet', 'Boolean Postulate'],
      correctIndex: 2,
      explanation: 'A Logic Gate Datasheet specifies pinouts, electrical ratings, and truth tables.',
    },
    {
      id: 'q2-10',
      icDiagram: '7408',
      question: 'Which logic IC is shown in this pin diagram (without inversion bubbles)?',
      options: ['7400 Quad NAND', '7404 Hex NOT', '7408 Quad AND', '7432 Quad OR'],
      correctIndex: 2,
      explanation: 'Four flat-backed D-shaped gates without output bubbles represent the 7408 Quad AND IC.',
    },
  ],
  3: [
    {
      id: 'q3-1',
      question: 'What is the main purpose of a Karnaugh Map (K-Map)?',
      options: ['To generate binary numbers', 'To increase logic gate connections', 'To convert analog signals', 'To simplify Boolean expressions'],
      correctIndex: 3,
      explanation: 'K-Maps simplify Boolean expressions graphically so circuits need fewer logic gates.',
    },
    {
      id: 'q3-2',
      question: 'Which symbol represents a Don’t Care Condition in a K-Map?',
      options: ['M', 'm', 'Y', 'X'],
      correctIndex: 3,
      explanation: 'An X denotes a Don’t Care cell whose input combination cannot occur.',
    },
    {
      id: 'q3-3',
      question: 'Which Gray Code sequence is used to label the columns of a 4-column K-map?',
      options: ['11, 00, 01, 10', '00, 01, 10, 11', '00, 10, 01, 11', '00, 01, 11, 10'],
      correctIndex: 3,
      explanation: '00, 01, 11, 10 ensures adjacent columns change by only one variable bit.',
    },
    {
      id: 'q3-4',
      question: 'For a 3-variable K-Map (A, B, C), how many cells should the grid contain?',
      options: ['8 cells', '14 cells', '4 cells', '16 cells'],
      correctIndex: 0,
      explanation: 'A grid with n = 3 variables contains 2³ = 8 cells.',
    },
    {
      id: 'q3-5',
      question: 'Which of the following is a VALID K-Map grouping rule?',
      options: ['Diagonal grouping is allowed', 'Groups can contain 3 or 5 cells', 'Groups may overlap and wrap around edges', 'SOP groups may include 0s'],
      correctIndex: 2,
      explanation: 'Groups must be powers of 2 (1, 2, 4, 8) and may overlap or wrap around edges.',
    },
    {
      id: 'q3-6',
      question: 'True or False: In Sum of Products (SOP) form, the K-Map groups adjacent cells containing 0s.',
      options: ['True', 'False', 'Only for 4 variables', 'Only when X is present'],
      correctIndex: 1,
      explanation: 'False — SOP groups adjacent 1s (minterms); POS groups adjacent 0s (maxterms).',
    },
    {
      id: 'q3-7',
      question: 'What does the Don’t Care Condition (X) represent in a K-map?',
      options: ['A cell that must always be grouped', 'An invalid or impossible input combination', 'A cell that must always contain 0', 'A cell that must always contain 1'],
      correctIndex: 1,
      explanation: 'Don’t Care (X) marks invalid/impossible states that can be treated as 1 or 0 if helpful.',
    },
    {
      id: 'q3-8',
      question: 'For a Product of Sums (POS) K-Map, what value is placed in cells corresponding to maxterms?',
      options: ['Both 0 and 1', '1', '0', 'X'],
      correctIndex: 2,
      explanation: 'Maxterms represent input combinations where the function evaluates to 0.',
    },
    {
      id: 'q3-9',
      question: 'Simplify the 3-variable Boolean function: F(A, B, C) = Σm(1, 3, 5, 7)',
      options: ["A'", 'C', "B'", 'A + C'],
      correctIndex: 1,
      explanation: 'Minterms 1(001), 3(011), 5(101), and 7(111) form a quad where C stays constant at 1 → F = C.',
    },
    {
      id: 'q3-10',
      question: 'Simplify into Product of Sums (POS) form: F(A, B, C) = ΠM(0, 2, 5, 7)',
      options: ["(A + C)(A' + C')", "(A + B)(A' + C)", "(A' + C)(A + C')", "A · C"],
      correctIndex: 0,
      explanation: 'Grouping maxterms M0(000) & M2(010) yields (A+C); grouping M5(101) & M7(111) yields (A\'+C\').',
    },
  ],
};

// Build a 75-item Final Exam pool by combining & cycling through all curriculum questions
export const buildFinalExamQuestions = () => {
  const base = [...QUIZ_BANKS[1], ...QUIZ_BANKS[2], ...QUIZ_BANKS[3]];
  const full75 = [];
  for (let i = 0; i < 75; i++) {
    const src = base[i % base.length];
    full75.push({
      ...src,
      id: `exam-${i + 1}`,
      number: i + 1,
    });
  }
  return full75;
};

export const FINAL_EXAM_QUESTIONS = buildFinalExamQuestions();

// ============================================================================
// 3. HELPER FUNCTIONS (GRADING TIERS & FORMATTING)
// ============================================================================
