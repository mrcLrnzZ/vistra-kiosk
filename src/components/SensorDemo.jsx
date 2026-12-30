import './SensorDemo.css';

const OUTLINE = '#1E293B';
const SKIN = '#FFC79A';
const TEAL = '#0F766E';

/** Rounded strokes drawn dark first, then in colour, so they merge into one outlined shape. */
function Shape({ strokes, color = SKIN }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {strokes.map(([d, width]) => <path key={`o${d}`} d={d} stroke={OUTLINE} strokeWidth={width + 8} />)}
      {strokes.map(([d, width]) => <path key={d} d={d} stroke={color} strokeWidth={width} />)}
    </g>
  );
}

function Arm() {
  return (
    <>
      <Shape strokes={[['M0 0V92', 22]]} />
      <Shape strokes={[['M0 0V34', 30]]} color="#fff" />
    </>
  );
}

/** The student from the gesture tutorial. Feet at 0,0 and about 395 tall. */
function Student({ rightArm }) {
  return (
    <g>
      <Shape strokes={[['M-23 -130V-16', 32], ['M23 -130V-16', 32]]} color="#475569" />
      <Shape strokes={[['M-34 -6H-20', 12], ['M20 -6H34', 12]]} color="#64748B" />
      <g transform="translate(-54 -246) rotate(7)"><Arm /></g>
      {!rightArm && <g transform="translate(54 -246) rotate(-7)"><Arm /></g>}
      <Shape strokes={[['M0 -262V-290', 26]]} />
      <path d="M-60 -262Q0 -284 60 -262L52 -118H-52Z" fill="#fff" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-22 -272L0 -246L22 -272" fill="none" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M0 -240V-122" stroke="#166534" strokeWidth="12" />
      <circle cx="-57" cy="-330" r="12" fill={SKIN} stroke={OUTLINE} strokeWidth="4" />
      <circle cx="57" cy="-330" r="12" fill={SKIN} stroke={OUTLINE} strokeWidth="4" />
      <circle cy="-335" r="56" fill={SKIN} stroke={OUTLINE} strokeWidth="4" />
      <path d="M-60 -334C-72 -412 72 -412 60 -334C50 -358 34 -370 14 -368C-8 -364 -44 -372 -60 -334Z" fill={OUTLINE} />
      <ellipse cx="-20" cy="-326" rx="6" ry="9" fill={OUTLINE} />
      <ellipse cx="20" cy="-326" rx="6" ry="9" fill={OUTLINE} />
      <path d="M-13 -302Q0 -290 13 -302" fill="none" stroke={OUTLINE} strokeWidth="4" strokeLinecap="round" />
      {rightArm}
    </g>
  );
}

const Floor = () => <path d="M90 480H710" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />;

const Done = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="demo-appear">
      <circle r="34" fill={TEAL} />
      <path d="M-15 1L-4 12L16 -11" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>
);

const Rings = ({ x, y, r, color }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth="6">
    <circle className="demo-ring" r={r} />
    <circle className="demo-ring demo-late" r={r} />
  </g>
);

const HeightPole = () => (
  <g>
    <Shape strokes={[['M590 474V60H420', 14]]} color="#CBD5E1" />
    <rect x="352" y="42" width="96" height="38" rx="14" fill="#3B82F6" stroke={OUTLINE} strokeWidth="4" />
  </g>
);

const Scale = ({ children }) => (
  <g>
    <rect x="290" y="448" width="220" height="30" rx="12" fill="#6366F1" stroke={OUTLINE} strokeWidth="4" />
    {children}
  </g>
);

function Monitor({ color, children }) {
  return (
    <g>
      <rect x="190" y="30" width="420" height="236" rx="24" fill={OUTLINE} />
      <rect x="206" y="46" width="388" height="204" rx="14" fill="#CCFBF1" />
      <path d="M270 150h70l18-28 26 62 34-96 28 100 18-38h66" fill="none" stroke={TEAL} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="325" y="280" width="150" height="58" rx="20" fill="#fff" stroke={OUTLINE} strokeWidth="4" />
      <circle cx="400" cy="309" r="17" fill={color} />
      {children}
    </g>
  );
}

/** Something to look for: rings around the sensor and a hand pointing up at it. */
const FindSensor = ({ color }) => (
  <Monitor color={color}>
    <Rings x={400} y={309} r={72} color={color} />
    <g className="demo-point">
      <Shape strokes={[['M400 520V460', 46], ['M384 456V384', 18], ['M406 452V436', 18], ['M426 458V444', 18], ['M366 470L356 448', 16]]} />
    </g>
  </Monitor>
);

const OpenHand = () => (
  <>
    <Shape strokes={[
      ['M400 540V478', 62], ['M376 468V408', 18], ['M396 462V392', 18], ['M416 462V396', 18], ['M436 470V414', 17],
      ['M384 474H424', 40], ['M368 500L340 462', 18],
    ]} />
  </>
);

const PulseSensor = ({ lit }) => (
  <g>
    <rect x="150" y="372" width="330" height="96" rx="30" fill="#fff" stroke={OUTLINE} strokeWidth="4" />
    <rect x="196" y="352" width="130" height="34" rx="16" fill={lit ? '#F43F5E' : '#FDA4AF'} stroke={OUTLINE} strokeWidth="4" />
  </g>
);

const PressingHand = () => (
  <Shape strokes={[
    ['M262 330H420', 34], ['M440 336L640 250', 78], ['M430 346H470', 60], ['M400 366H440', 26], ['M412 388H452', 24],
  ]} />
);

const SCENES = {
  height: [
    <g key="cap">
      <Floor />
      <g transform="translate(380 476) scale(1.12)">
        <Student rightArm={(
          <g transform="translate(54 -246)">
            <g className="demo-cap-arm">
              <Arm />
              {/* Drawn where it sits on the head, then carried by the arm */}
              <g transform="rotate(150) translate(-54 246)">
                <path d="M-62 -354C-62 -424 62 -424 62 -354Z" fill="#14B8A6" stroke={OUTLINE} strokeWidth="4" />
                <Shape strokes={[['M-58 -352H100', 10]]} color="#14B8A6" />
              </g>
            </g>
          </g>
        )} />
      </g>
      <Done x={190} y={130} />
    </g>,
    <g key="stand">
      <Floor />
      <HeightPole />
      <ellipse cx="400" cy="478" rx="96" ry="12" fill="#BFDBFE" />
      <g className="demo-walk"><g className="demo-bob"><g transform="translate(400 472) scale(.86)"><Student /></g></g></g>
      <Done x={520} y={180} />
    </g>,
    <g key="still">
      <Floor />
      <HeightPole />
      <path d="M400 84L330 476H470Z" fill="#93C5FD" opacity=".35" />
      <g transform="translate(400 472) scale(.86)"><Student /></g>
      <path className="demo-line" pathLength="1" d="M250 472V134" stroke="#2563EB" strokeWidth="9" strokeLinecap="round" />
      <path d="M232 472H268M232 134H345" stroke="#2563EB" strokeWidth="7" strokeLinecap="round" />
      <Done x={170} y={300} />
    </g>,
  ],
  weight: [
    <g key="bag">
      <Floor />
      <g transform="translate(350 474)">
        <Student rightArm={<g transform="translate(54 -246)"><g className="demo-bag-arm"><Arm /></g></g>} />
      </g>
      <g className="demo-bag">
        <path d="M478 402C478 366 532 366 532 402" fill="none" stroke={OUTLINE} strokeWidth="9" />
        <rect x="456" y="398" width="98" height="78" rx="18" fill="#FB923C" stroke={OUTLINE} strokeWidth="4" />
        <path d="M458 430H552" stroke={OUTLINE} strokeWidth="4" />
      </g>
      <Done x={620} y={330} />
    </g>,
    <g key="step">
      <Floor />
      <Scale />
      <g className="demo-step-up"><g transform="translate(400 442) scale(.95)"><Student /></g></g>
      <Done x={590} y={200} />
    </g>,
    <g key="settle">
      <Floor />
      <Scale />
      <g transform="translate(400 442) scale(.95)"><Student /></g>
      <g transform="translate(620 230)">
        <circle r="78" fill="#fff" stroke={OUTLINE} strokeWidth="5" />
        <path d="M-50 22A55 55 0 1 1 50 22" fill="none" stroke="#C7D2FE" strokeWidth="14" strokeLinecap="round" />
        <g className="demo-needle"><path d="M0 0V-46" stroke="#4F46E5" strokeWidth="9" strokeLinecap="round" /></g>
        <circle r="9" fill={OUTLINE} />
      </g>
      <Done x={180} y={230} />
    </g>,
  ],
  temperature: [
    <FindSensor key="find" color="#F97316" />,
    <g key="raise">
      <Monitor color="#F97316" />
      <g className="demo-hand-up"><OpenHand /></g>
      <Done x={570} y={400} />
    </g>,
    <g key="hold">
      <Monitor color="#F97316" />
      <Rings x={400} y={309} r={90} color="#F97316" />
      <OpenHand />
      <Done x={570} y={400} />
    </g>,
  ],
  heartAndOxygen: [
    <FindSensor key="find" color="#F43F5E" />,
    <g key="place">
      <PulseSensor />
      <g className="demo-finger"><PressingHand /></g>
      <Done x={180} y={240} />
    </g>,
    <g key="breathe">
      <PulseSensor lit />
      <Rings x={262} y={350} r={80} color="#F43F5E" />
      <PressingHand />
      <g transform="translate(262 170)">
        <g className="demo-pulse">
          <path d="M0 52C-92 -8 -52 -72 0 -32C52 -72 92 -8 0 52Z" fill="#F43F5E" stroke={OUTLINE} strokeWidth="4" />
        </g>
      </g>
    </g>,
  ],
};

/** Looping animation of one preparation step. */
export default function SensorDemo({ sensorId, step, label }) {
  return (
    <svg viewBox="0 0 800 520" className="demo block h-full w-full" role="img" aria-label={label}>
      {SCENES[sensorId][step]}
    </svg>
  );
}
