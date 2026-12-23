export type DiceTheme = 'lacquer' | 'ivory' | 'jade' | 'cobalt';

export const DICE_THEMES: { id: DiceTheme; label: string }[] = [
  { id: 'lacquer', label: 'Đỏ Sơn Mài' },
  { id: 'ivory', label: 'Trắng Ngà' },
  { id: 'jade', label: 'Ngọc Bích' },
  { id: 'cobalt', label: 'Gốm Men Lam' },
];

const FACE_ROTATION: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(0deg) rotateY(-90deg)',
  3: 'rotateX(-90deg) rotateY(0deg)',
  4: 'rotateX(90deg) rotateY(0deg)',
  5: 'rotateX(0deg) rotateY(90deg)',
  6: 'rotateX(0deg) rotateY(180deg)',
};

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function SingleDie({
  value,
  rolling,
  scatterSide,
  theme,
  size,
}: {
  value: number;
  rolling: boolean;
  scatterSide?: 'left' | 'right';
  theme: DiceTheme;
  size: 'lg' | 'sm';
}) {
  const faces = [1, 2, 3, 4, 5, 6];
  const isSm = size === 'sm';
  const clamped = Math.max(1, Math.min(6, Math.round(value)));
  const motionClass = rolling
    ? scatterSide
      ? scatterSide === 'left'
        ? 'dice-throw-left'
        : 'dice-throw-right'
      : ''
    : scatterSide
      ? scatterSide === 'left'
        ? 'dice-idle-left'
        : 'dice-idle-right'
      : '';

  const getPipClass = (face: number) => {
    if (theme === 'lacquer') return 'dice-pip-white';
    if (theme === 'ivory') return face === 1 || face === 4 ? 'dice-pip-red' : '';
    return 'dice-pip-gold';
  };

  return (
    <div className={`flex flex-col items-center ${motionClass}`}>
      <div
        className={`dice-scene dice-theme-${theme} flex items-center justify-center ${
          isSm ? 'w-[50px] h-[50px]' : 'w-[78px] h-[78px]'
        }`}
      >
        <div
          className={`dice-cube ${isSm ? 'dice-cube-sm' : ''} ${rolling ? 'rolling' : ''}`}
          style={!rolling ? { transform: FACE_ROTATION[clamped] } : undefined}
        >
          {/* Solid interior cross-planes eliminate corner gaps & hollow artifacts */}
          <div className="dice-core" style={{ transform: 'translateZ(0px)' }} />
          <div className="dice-core" style={{ transform: 'rotateY(90deg)' }} />
          <div className="dice-core" style={{ transform: 'rotateX(90deg)' }} />

          {faces.map((face) => (
            <div
              key={face}
              className={`dice-face ${isSm ? 'dice-face-sm' : ''} dice-face-${face}`}
            >
              {Array.from({ length: 9 }).map((_, idx) => {
                const showPip = PIP_LAYOUTS[face].includes(idx);
                return (
                  <div key={idx} className="flex items-center justify-center">
                    {showPip && (
                      <span
                        className={`dice-pip ${isSm ? 'dice-pip-sm' : ''} ${getPipClass(face)}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className={`dice-ground-shadow ${isSm ? 'dice-ground-shadow-sm' : ''}`} />
    </div>
  );
}

interface Dice3DProps {
  values: [number, number];
  rolling: boolean;
  scatterOnRoll?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  interactiveHint?: string;
  size?: 'lg' | 'sm';
  themes?: [DiceTheme, DiceTheme];
}

export function Dice3D({
  values,
  rolling,
  scatterOnRoll = false,
  onClick,
  disabled = false,
  interactiveHint,
  size = 'lg',
  themes = ['lacquer', 'ivory'],
}: Dice3DProps) {
  const isClickable = Boolean(onClick) && !disabled && !rolling;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || rolling}
        aria-label={interactiveHint || `Bấm để tung cả 2 xúc xắc (${values[0]} và ${values[1]})`}
        className={`group flex flex-col items-center justify-center gap-2 bg-transparent border-0 p-2 transition-transform duration-150 focus:outline-none ${
          isClickable ? 'cursor-pointer hover:scale-[1.04] active:scale-[0.96]' : 'cursor-default'
        }`}
      >
        <div
          className={`flex items-center justify-center py-2 ${
            size === 'sm' ? 'gap-5' : 'gap-8 sm:gap-12'
          }`}
        >
          <SingleDie
            value={values[0]}
            rolling={rolling}
            scatterSide={scatterOnRoll ? 'left' : undefined}
            theme={themes[0]}
            size={size}
          />
          <SingleDie
            value={values[1]}
            rolling={rolling}
            scatterSide={scatterOnRoll ? 'right' : undefined}
            theme={themes[1]}
            size={size}
          />
        </div>
        {interactiveHint && !rolling && (
          <span
            className="text-xs sm:text-sm font-black text-[#FFF7DC] px-4 py-1.5 rounded-full bg-[#0D1827]/92 border-2 border-[#FFE066]/80 shadow-xl group-hover:bg-[#1A2F49]"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.75)' }}
          >
            {interactiveHint}
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      className={`flex items-center justify-center py-2 ${size === 'sm' ? 'gap-4' : 'gap-8 sm:gap-12'}`}
      aria-label={`2 xúc xắc: ${values[0]} và ${values[1]}`}
    >
      <SingleDie
        value={values[0]}
        rolling={rolling}
        scatterSide={scatterOnRoll ? 'left' : undefined}
        theme={themes[0]}
        size={size}
      />
      <SingleDie
        value={values[1]}
        rolling={rolling}
        scatterSide={scatterOnRoll ? 'right' : undefined}
        theme={themes[1]}
        size={size}
      />
    </div>
  );
}
