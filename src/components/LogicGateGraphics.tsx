export function LogicGateLogo({ className = 'w-6 h-6', color = '#0B5B46' }) {
  return (
    <svg viewBox="0 0 36 28" className={className} aria-hidden="true">
      <line x1="2" y1="9" x2="10" y2="9" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <line x1="2" y1="19" x2="10" y2="19" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M10,4 L18,4 A10,10 0 0,1 18,24 L10,24 Z"
        fill="none"
        stroke={color}
        strokeWidth="2.8"
      />
      <line x1="28" y1="14" x2="34" y2="14" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}



// ============================================================================
// 1. VECTOR SVG COMPONENTS (74xx 14-PIN DIP ICs & LOGIC GATE SYMBOLS)
// ============================================================================

/**
 * Renders an authentic 14-pin DIP IC Pinout Diagram matching the datasheet style:
 * Emerald green pin boxes (1-14), Vcc/GND labels, left-side semicircular notch,
 * and warm gold internal logic gate symbols with crisp schematic wiring.
 */
export const IcPinDiagramSVG = ({ type = '7408', interactivePin = null, onPinClick = undefined }) => {
  const specs = {
    '7404': { code: '5404 / 7404', name: 'Hex Inverter (NOT)', gates: 6 },
    '7400': { code: '5400 / 7400', name: 'Quad 2-Input NAND Gate', gates: 4 },
    '7408': { code: '5408 / 7408', name: 'Quad 2-Input AND Gate', gates: 4 },
    '7432': { code: '5432 / 7432', name: 'Quad 2-Input OR Gate', gates: 4 },
    '7402': { code: '5402 / 7402', name: 'Quad 2-Input NOR Gate', gates: 4 },
    '7486': { code: '5486 / 7486', name: 'Quad 2-Input XOR Gate', gates: 4 },
  };

  const info = specs[type] || specs['7408'];

  // Pin centers: Top row (14 down to 8), Bottom row (1 up to 7)
  const topPins = [14, 13, 12, 11, 10, 9, 8];
  const botPins = [1, 2, 3, 4, 5, 6, 7];
  const pinX = (idx) => 38 + idx * 54; // idx 0..6 -> x = 38, 92, 146, 200, 254, 308, 362

  // Helper to render a single internal gate symbol in gold (#CFA446)
  const renderGateShape = (gateType, x, y, scale = 1) => {
    const fill = '#CFA446';
    const stroke = '#8F6B1E';
    if (gateType === '7404') {
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <polygon points="0,-11 22,0 0,11" fill={fill} stroke={stroke} strokeWidth="1.2" />
          <circle cx="25" cy="0" r="3" fill="#F6F8F6" stroke="#1E293B" strokeWidth="1.5" />
        </g>
      );
    }
    if (gateType === '7408' || gateType === '7400') {
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M0,-13 L15,-13 A13,13 0 0,1 15,13 L0,13 Z" fill={fill} stroke={stroke} strokeWidth="1.2" />
          {gateType === '7400' && (
            <circle cx="31" cy="0" r="3" fill="#F6F8F6" stroke="#1E293B" strokeWidth="1.5" />
          )}
        </g>
      );
    }
    if (gateType === '7432' || gateType === '7402') {
      // Note: 7402 NOR gates face left in standard datasheet diagrams!
      const isNor = gateType === '7402';
      return (
        <g transform={`translate(${x},${y}) scale(${isNor ? -scale : scale}, ${scale})`}>
          <path d="M-2,-13 Q6,0 -2,13 Q16,13 28,0 Q16,-13 -2,-13 Z" fill={fill} stroke={stroke} strokeWidth="1.2" />
          {isNor && (
            <circle cx="31" cy="0" r="3" fill="#F6F8F6" stroke="#1E293B" strokeWidth="1.5" />
          )}
        </g>
      );
    }
    if (gateType === '7486') {
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M-5,-13 Q3,0 -5,13" fill="none" stroke={stroke} strokeWidth="1.8" />
          <path d="M0,-13 Q8,0 0,13 Q18,13 30,0 Q18,-13 0,-13 Z" fill={fill} stroke={stroke} strokeWidth="1.2" />
        </g>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center select-none">
      <div className="text-center mb-1.5">
        <span className="text-xs font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#0B5B46]/10 text-[#0B5B46] dark:bg-emerald-500/20 dark:text-emerald-300">
          {info.code} — {info.name}
        </span>
      </div>
      <svg
        viewBox="0 0 400 220"
        className="w-full max-w-[380px] h-auto drop-shadow-sm"
        role="img"
        aria-label={`${info.code} ${info.name} Pin Diagram`}
      >
        {/* Top Pins (14 to 8) */}
        {topPins.map((pin, idx) => {
          const x = pinX(idx);
          const isSelected = interactivePin === pin;
          return (
            <g
              key={pin}
              onClick={() => onPinClick && onPinClick(pin)}
              className={onPinClick ? 'cursor-pointer hover:opacity-85' : ''}
            >
              <rect
                x={x - 16}
                y={8}
                width="32"
                height="22"
                rx="2"
                fill={isSelected ? '#CFA446' : '#0B6E53'}
                stroke="#074434"
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={23}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="11"
                fontWeight="700"
                fontFamily="monospace"
              >
                {pin}
              </text>
            </g>
          );
        })}

        {/* Bottom Pins (1 to 7) */}
        {botPins.map((pin, idx) => {
          const x = pinX(idx);
          const isSelected = interactivePin === pin;
          return (
            <g
              key={pin}
              onClick={() => onPinClick && onPinClick(pin)}
              className={onPinClick ? 'cursor-pointer hover:opacity-85' : ''}
            >
              <rect
                x={x - 16}
                y={190}
                width="32"
                height="22"
                rx="2"
                fill={isSelected ? '#CFA446' : '#0B6E53'}
                stroke="#074434"
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={205}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="11"
                fontWeight="700"
                fontFamily="monospace"
              >
                {pin}
              </text>
            </g>
          );
        })}

        {/* Main DIP Chip Body */}
        <rect
          x="14"
          y="30"
          width="372"
          height="160"
          rx="4"
          fill="#F4F6F3"
          stroke="#0B6E53"
          strokeWidth="2.5"
        />

        {/* Left-side Semicircular Orientation Notch */}
        <path
          d="M 14 94 A 16 16 0 0 1 14 126 Z"
          fill="#0F172A"
        />

        {/* Power Labels */}
        <text x="38" y="47" textAnchor="middle" fill="#1E293B" fontSize="10" fontWeight="700">
          Vcc
        </text>
        <text x="362" y="182" textAnchor="middle" fill="#1E293B" fontSize="10" fontWeight="700">
          GND
        </text>

        {/* Internal Wiring & Gates */}
        {type === '7404' ? (
          /* Hex Inverter (6 NOT gates): (1->2), (3->4), (5->6) on bottom; (13->12), (11->10), (9->8) on top */
          <g stroke="#475569" strokeWidth="1.4" fill="none">
            {/* Bottom 3 inverters */}
            {[0, 2, 4].map((idx) => {
              const xIn = pinX(idx);
              const xOut = pinX(idx + 1);
              return (
                <g key={`bot-${idx}`}>
                  <polyline points={`${xIn},190 ${xIn},146 ${xIn + 8},146`} />
                  <polyline points={`${xOut - 10},146 ${xOut},146 ${xOut},190`} />
                  {renderGateShape('7404', xIn + 8, 146, 0.95)}
                </g>
              );
            })}
            {/* Top 3 inverters */}
            {[1, 3, 5].map((idx) => {
              const xIn = pinX(idx);
              const xOut = pinX(idx + 1);
              return (
                <g key={`top-${idx}`}>
                  <polyline points={`${xIn},30 ${xIn},74 ${xIn + 8},74`} />
                  <polyline points={`${xOut - 10},74 ${xOut},74 ${xOut},30`} />
                  {renderGateShape('7404', xIn + 8, 74, 0.95)}
                </g>
              );
            })}
          </g>
        ) : type === '7402' ? (
          /* Quad NOR (7402): Outputs on 1, 4, 10, 13; Inputs on (2,3), (5,6), (8,9), (11,12) */
          <g stroke="#475569" strokeWidth="1.4" fill="none">
            {/* Bottom-left NOR: out=1, in=2,3 */}
            <polyline points="38,190 38,144 52,144" />
            <polyline points="92,190 92,152 80,152" />
            <polyline points="146,190 146,136 80,136" />
            {renderGateShape('7402', 82, 144, 0.95)}

            {/* Bottom-right NOR: out=4, in=5,6 */}
            <polyline points="200,190 200,144 214,144" />
            <polyline points="254,190 254,152 242,152" />
            <polyline points="308,190 308,136 242,136" />
            {renderGateShape('7402', 244, 144, 0.95)}

            {/* Top-left NOR: out=13, in=12,11 */}
            <polyline points="92,30 92,76 106,76" />
            <polyline points="146,30 146,68 134,68" />
            <polyline points="200,30 200,84 134,84" />
            {renderGateShape('7402', 136, 76, 0.95)}

            {/* Top-right NOR: out=10, in=9,8 */}
            <polyline points="254,30 254,76 268,76" />
            <polyline points="308,30 308,68 296,68" />
            <polyline points="362,30 362,84 296,84" />
            {renderGateShape('7402', 298, 76, 0.95)}
          </g>
        ) : (
          /* Standard Quad Gates (7400, 7408, 7432, 7486): In=(1,2)->Out=3, In=(4,5)->Out=6, In=(13,12)->Out=11, In=(10,9)->Out=8 */
          <g stroke="#475569" strokeWidth="1.4" fill="none">
            {/* Bottom-left gate: in=1,2 out=3 */}
            <polyline points="38,190 38,136 68,136" />
            <polyline points="92,190 92,152 68,152" />
            <polyline points="100,144 146,144 146,190" />
            {renderGateShape(type, 68, 144, 0.95)}

            {/* Bottom-right gate: in=4,5 out=6 */}
            <polyline points="200,190 200,136 230,136" />
            <polyline points="254,190 254,152 230,152" />
            <polyline points="262,144 308,144 308,190" />
            {renderGateShape(type, 230, 144, 0.95)}

            {/* Top-left gate: in=13,12 out=11 */}
            <polyline points="92,30 92,84 122,84" />
            <polyline points="146,30 146,68 122,68" />
            <polyline points="154,76 200,76 200,30" />
            {renderGateShape(type, 122, 76, 0.95)}

            {/* Top-right gate: in=10,9 out=8 */}
            <polyline points="254,30 254,84 284,84" />
            <polyline points="308,30 308,68 284,68" />
            <polyline points="316,76 362,76 362,30" />
            {renderGateShape(type, 284, 76, 0.95)}
          </g>
        )}
      </svg>
    </div>
  );
};



/**
 * Vector SVG Logic Gate Symbol for Lesson 1.1 & Interactive Simulator
 */
export const LogicGateSymbolSVG = ({ gate = 'AND', inputA = 0, inputB = 0, output = 0 }) => {
  const activeColor = '#10B981';
  const inactiveColor = '#64748B';
  const wireA = inputA ? activeColor : inactiveColor;
  const wireB = inputB ? activeColor : inactiveColor;
  const wireOut = output ? activeColor : inactiveColor;

  return (
    <svg viewBox="0 0 220 110" className="w-full max-w-[240px] h-auto">
      {/* Input Wires */}
      {gate === 'NOT' ? (
        <line x1="20" y1="55" x2="72" y2="55" stroke={wireA} strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <>
          <line x1="20" y1="38" x2="75" y2="38" stroke={wireA} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="20" y1="72" x2="75" y2="72" stroke={wireB} strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}

      {/* Output Wire */}
      <line x1="145" y1="55" x2="200" y2="55" stroke={wireOut} strokeWidth="3.5" strokeLinecap="round" />

      {/* Gate Body */}
      {gate === 'AND' && (
        <path d="M72,25 L105,25 A30,30 0 0,1 105,85 L72,85 Z" fill="#0B5B46" stroke="#073D2F" strokeWidth="2.5" />
      )}
      {gate === 'NAND' && (
        <>
          <path d="M72,25 L102,25 A30,30 0 0,1 102,85 L72,85 Z" fill="#0B5B46" stroke="#073D2F" strokeWidth="2.5" />
          <circle cx="139" cy="55" r="6" fill="#CFA446" stroke="#073D2F" strokeWidth="2" />
        </>
      )}
      {gate === 'OR' && (
        <path d="M68,25 Q86,55 68,85 Q115,85 142,55 Q115,25 68,25 Z" fill="#0B5B46" stroke="#073D2F" strokeWidth="2.5" />
      )}
      {gate === 'NOR' && (
        <>
          <path d="M68,25 Q86,55 68,85 Q112,85 135,55 Q112,25 68,25 Z" fill="#0B5B46" stroke="#073D2F" strokeWidth="2.5" />
          <circle cx="141" cy="55" r="6" fill="#CFA446" stroke="#073D2F" strokeWidth="2" />
        </>
      )}
      {gate === 'NOT' && (
        <>
          <polygon points="72,26 132,55 72,84" fill="#0B5B46" stroke="#073D2F" strokeWidth="2.5" />
          <circle cx="139" cy="55" r="6" fill="#CFA446" stroke="#073D2F" strokeWidth="2" />
        </>
      )}
      {gate === 'XOR' && (
        <>
          <path d="M60,25 Q78,55 60,85" fill="none" stroke="#0B5B46" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M70,25 Q88,55 70,85 Q115,85 142,55 Q115,25 70,25 Z" fill="#0B5B46" stroke="#073D2F" strokeWidth="2.5" />
        </>
      )}
      {gate === 'XNOR' && (
        <>
          <path d="M60,25 Q78,55 60,85" fill="none" stroke="#0B5B46" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M70,25 Q88,55 70,85 Q112,85 135,55 Q112,25 70,25 Z" fill="#0B5B46" stroke="#073D2F" strokeWidth="2.5" />
          <circle cx="141" cy="55" r="6" fill="#CFA446" stroke="#073D2F" strokeWidth="2" />
        </>
      )}

      {/* Pin Badges */}
      <text x="12" y="42" fontSize="11" fontWeight="700" fill={wireA}>A={inputA}</text>
      {gate !== 'NOT' && (
        <text x="12" y="76" fontSize="11" fontWeight="700" fill={wireB}>B={inputB}</text>
      )}
      <text x="175" y="46" fontSize="11" fontWeight="700" fill={wireOut}>F={output}</text>
    </svg>
  );
};



