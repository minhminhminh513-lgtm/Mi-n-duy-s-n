import { useId } from 'react';

interface ChibiPawn3DProps {
  characterId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  active?: boolean;
  walking?: boolean;
  className?: string;
}

export interface ChibiLook {
  robeTop: string;
  robeBottom: string;
  sash: string;
  hair: string;
  hat: 'non_la' | 'khan_dong' | 'hair_bun' | 'beret' | 'headband' | 'straw_hat' | 'ribbon' | 'cap';
  hatColor: string;
  baseRim: string;
  glowColor: string;
  skin: string;
  prop:
    | 'vase'
    | 'silk'
    | 'non_la_prop'
    | 'scroll_brush'
    | 'bronze_urn'
    | 'bamboo_basket'
    | 'lantern'
    | 'mallet_chisel'
    | 'gem_ring'
    | 'tea_set'
    | 'lacquer_box'
    | 'woven_mat'
    | 'embroidery_hoop'
    | 'cake_tray'
    | 'festival_drum';
}

export function getChibiLook(characterId: string): ChibiLook {
  return CHIBI_LOOKS[characterId] || CHIBI_LOOKS.tho_gom;
}

// Soft, refined Vietnamese heritage palette — calm, cozy, easy on the eyes
export const CHIBI_ACCENT_MAP: Record<string, string> = {
  tho_gom: '#6E94B5',
  nghe_nhan_lua: '#C28296',
  tho_non: '#71A38F',
  hoa_si_tranh: '#CCB06B',
  tho_duc_dong: '#C48A62',
  tho_may_tre: '#92AD70',
  tho_den_long: '#C2746C',
  tho_moc: '#8E7FA8',
  tho_kim_hoan: '#CBB676',
  tho_tra: '#689E8E',
  tho_son_mai: '#B06A80',
  tho_det_chieu: '#C4955A',
  tho_theu: '#AD88B3',
  tho_banh: '#7EA888',
  tho_trong: '#C47D6A',
};

const CHIBI_LOOKS: Record<string, ChibiLook> = {
  tho_gom: {
    robeTop: '#567FA3',
    robeBottom: '#2F4D6B',
    sash: '#E8DFC5',
    hair: '#2B2D3A',
    hat: 'headband',
    hatColor: '#D6BE7B',
    baseRim: '#6E94B5',
    glowColor: '#8FB0CC',
    skin: '#F2D6C1',
    prop: 'vase',
  },
  nghe_nhan_lua: {
    robeTop: '#B56F84',
    robeBottom: '#733D4E',
    sash: '#EDE2CB',
    hair: '#2E232C',
    hat: 'hair_bun',
    hatColor: '#D6BC7A',
    baseRim: '#C28296',
    glowColor: '#D6A3B3',
    skin: '#F5DAC7',
    prop: 'silk',
  },
  tho_non: {
    robeTop: '#5E917D',
    robeBottom: '#35594B',
    sash: '#EDE5D0',
    hair: '#2B272D',
    hat: 'non_la',
    hatColor: '#E3D5AE',
    baseRim: '#71A38F',
    glowColor: '#97BFAD',
    skin: '#F2D7C2',
    prop: 'non_la_prop',
  },
  hoa_si_tranh: {
    robeTop: '#C4A15A',
    robeBottom: '#82642C',
    sash: '#A6564E',
    hair: '#292936',
    hat: 'beret',
    hatColor: '#364659',
    baseRim: '#CCB06B',
    glowColor: '#DEC88E',
    skin: '#F0D3BC',
    prop: 'scroll_brush',
  },
  tho_duc_dong: {
    robeTop: '#B57851',
    robeBottom: '#73462B',
    sash: '#E8DAC0',
    hair: '#292226',
    hat: 'khan_dong',
    hatColor: '#8F4D2F',
    baseRim: '#C48A62',
    glowColor: '#D6A685',
    skin: '#EBCCAF',
    prop: 'bronze_urn',
  },
  tho_may_tre: {
    robeTop: '#7D995D',
    robeBottom: '#4A5E34',
    sash: '#EBE2C8',
    hair: '#292A26',
    hat: 'straw_hat',
    hatColor: '#D9C893',
    baseRim: '#92AD70',
    glowColor: '#B2C795',
    skin: '#F0D5BC',
    prop: 'bamboo_basket',
  },
  tho_den_long: {
    robeTop: '#B36159',
    robeBottom: '#703530',
    sash: '#E6D4A3',
    hair: '#2B222A',
    hat: 'ribbon',
    hatColor: '#CCB272',
    baseRim: '#C2746C',
    glowColor: '#D6968F',
    skin: '#F5DAC6',
    prop: 'lantern',
  },
  tho_moc: {
    robeTop: '#7C6D96',
    robeBottom: '#4D4163',
    sash: '#E6D8B5',
    hair: '#272330',
    hat: 'cap',
    hatColor: '#483866',
    baseRim: '#8E7FA8',
    glowColor: '#B0A3C4',
    skin: '#F2D6C0',
    prop: 'mallet_chisel',
  },
  tho_kim_hoan: {
    robeTop: '#C2AC68',
    robeBottom: '#7D6A35',
    sash: '#EDE8DC',
    hair: '#2B241E',
    hat: 'khan_dong',
    hatColor: '#6E522B',
    baseRim: '#CBB676',
    glowColor: '#DDD09E',
    skin: '#F2D9C4',
    prop: 'gem_ring',
  },
  tho_tra: {
    robeTop: '#568C7D',
    robeBottom: '#31574C',
    sash: '#EAE4D4',
    hair: '#202B27',
    hat: 'non_la',
    hatColor: '#D9E0CC',
    baseRim: '#689E8E',
    glowColor: '#8FBAB0',
    skin: '#F2D8C2',
    prop: 'tea_set',
  },
  tho_son_mai: {
    robeTop: '#9E596F',
    robeBottom: '#612F3F',
    sash: '#DBC38C',
    hair: '#2E2026',
    hat: 'hair_bun',
    hatColor: '#D4BC7E',
    baseRim: '#B06A80',
    glowColor: '#C98FA1',
    skin: '#F5DAC7',
    prop: 'lacquer_box',
  },
  tho_det_chieu: {
    robeTop: '#B8874B',
    robeBottom: '#755024',
    sash: '#EBE4D5',
    hair: '#2B2520',
    hat: 'straw_hat',
    hatColor: '#D9C386',
    baseRim: '#C4955A',
    glowColor: '#D9B282',
    skin: '#EDD0B5',
    prop: 'woven_mat',
  },
  tho_theu: {
    robeTop: '#9973A1',
    robeBottom: '#5D4063',
    sash: '#EDE3D5',
    hair: '#2C222E',
    hat: 'ribbon',
    hatColor: '#C78EA6',
    baseRim: '#AD88B3',
    glowColor: '#C8AACD',
    skin: '#F5DAC8',
    prop: 'embroidery_hoop',
  },
  tho_banh: {
    robeTop: '#6B9675',
    robeBottom: '#3E6146',
    sash: '#EDE3C7',
    hair: '#232B24',
    hat: 'headband',
    hatColor: '#BF736D',
    baseRim: '#7EA888',
    glowColor: '#A3C4AA',
    skin: '#F2D7C2',
    prop: 'cake_tray',
  },
  tho_trong: {
    robeTop: '#B56B59',
    robeBottom: '#733D30',
    sash: '#E6D19E',
    hair: '#2E2220',
    hat: 'cap',
    hatColor: '#753330',
    baseRim: '#C47D6A',
    glowColor: '#D69B8B',
    skin: '#EED3BC',
    prop: 'festival_drum',
  },
};

const SCALE_MAP = {
  xs: 'w-9 h-11',
  sm: 'w-12 h-14',
  md: 'w-14 h-16',
  lg: 'w-20 h-24',
  xl: 'w-24 h-28',
};

/**
 * High-contrast, jewel-tone bling 3D-shaded Chibi Vietnamese craft artisan figurines
 * with crisp white silhouette edges, glowing pedestals, and animated sparkle gleams.
 */
export function ChibiPawn3D({
  characterId,
  size = 'md',
  active = false,
  walking = false,
  className = '',
}: ChibiPawn3DProps) {
  const uid = useId().replace(/:/g, '');
  const look = CHIBI_LOOKS[characterId] || CHIBI_LOOKS.tho_gom;
  const gradId = `cp_${uid}`;

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none ${SCALE_MAP[size]} ${
        walking ? 'chibi-hop' : active ? 'chibi-idle' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 96 102"
        className="w-full h-full overflow-visible"
        style={
          active
            ? { filter: `drop-shadow(0 0 8px ${look.glowColor}) drop-shadow(0 5px 8px rgba(0,0,0,0.55))` }
            : undefined
        }
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${gradId}_skin`} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFF7EE" />
            <stop offset="65%" stopColor={look.skin} />
            <stop offset="100%" stopColor="#E6AE84" />
          </radialGradient>
          <linearGradient id={`${gradId}_robe`} x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
            <stop offset="18%" stopColor={look.robeTop} />
            <stop offset="100%" stopColor={look.robeBottom} />
          </linearGradient>
          <linearGradient id={`${gradId}_hat`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor={look.hatColor} />
            <stop offset="100%" stopColor="#CFA042" />
          </linearGradient>
          <radialGradient id={`${gradId}_base`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor={look.glowColor} />
            <stop offset="82%" stopColor={look.baseRim} />
            <stop offset="100%" stopColor="#142336" />
          </radialGradient>
          <radialGradient id={`${gradId}_vase`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#DCEEFF" />
            <stop offset="100%" stopColor="#5C94D4" />
          </radialGradient>
          <radialGradient id={`${gradId}_bronze`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFF7C2" />
            <stop offset="55%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#7A3E00" />
          </radialGradient>
        </defs>

        {/* Ground glowing aura ring */}
        <ellipse
          cx="46"
          cy="94"
          rx={active ? 30 : 25}
          ry={active ? 8.5 : 7}
          fill={look.glowColor}
          opacity={active ? 0.55 : 0.34}
        />

        {/* 3D Bling Pedestal Disk */}
        <path
          d="M22 88 C22 95, 70 95, 70 88 L70 92 C70 99, 22 99, 22 92 Z"
          fill="#0B1626"
        />
        <ellipse
          cx="46"
          cy="88"
          rx="24"
          ry="6.6"
          fill={`url(#${gradId}_base)`}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />

        {/* Dainty glossy shoes peeking flush on pedestal */}
        <ellipse cx="39" cy="87.2" rx="5.2" ry="3.2" fill={look.robeBottom} stroke="#FFFFFF" strokeWidth="1" />
        <ellipse cx="53" cy="87.2" rx="5.2" ry="3.2" fill={look.robeBottom} stroke="#FFFFFF" strokeWidth="1" />

        {/* Slim graceful flared A-line tunic + white lace underskirt */}
        <path
          d="M36 56 C37 51, 55 51, 56 56 L54 66 C59 73, 63 80, 62 84.5 Q46 89 30 84.5 C29 80, 33 73, 38 66 Z"
          fill="#FFF8F4"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
        <path
          d="M36.5 55.5 C37 50, 55 50, 55.5 55.5 L53.5 66 C58.5 72, 62 78.5, 61 82 Q46 86 31 82 C30 78.5, 33.5 72, 38.5 66 Z"
          fill={`url(#${gradId}_robe)`}
          stroke="#FFFFFF"
          strokeWidth="1.4"
        />
        {/* Golden hem piping */}
        <path
          d="M31.5 81.2 Q46 85.4 60.5 81.2"
          fill="none"
          stroke="#FFE89A"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Delicate Collar & Cinched Waist Ribbon Bow */}
        <path
          d="M39.5 53 Q46 58.5 52.5 53"
          fill="none"
          stroke={look.sash}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M37.5 65.5 Q46 68.5 54.5 65.5"
          fill="none"
          stroke={look.sash}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <ellipse cx="42.5" cy="67" rx="3.4" ry="2.2" fill={look.sash} stroke="#FFFFFF" strokeWidth="0.7" transform="rotate(-14 42.5 67)" />
        <ellipse cx="49.5" cy="67" rx="3.4" ry="2.2" fill={look.sash} stroke="#FFFFFF" strokeWidth="0.7" transform="rotate(14 49.5 67)" />
        <circle cx="46" cy="66.8" r="1.9" fill="#FFE066" stroke="#FFFFFF" strokeWidth="0.6" />
        {/* Glossy 5D satin sheen highlight */}
        <path
          d="M39 59 Q37 68 36 77"
          fill="none"
          stroke="rgba(255,255,255,0.58)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Fluffy back hair volume */}
        <ellipse cx="46" cy="39.5" rx="20.5" ry="18.6" fill={look.hair} stroke="#FFFFFF" strokeWidth="1.2" />

        {/* Cute sculpted porcelain 5D face */}
        <ellipse
          cx="46"
          cy="39.5"
          rx="16.8"
          ry="15.8"
          fill={`url(#${gradId}_skin)`}
          stroke="#FFFFFF"
          strokeWidth="1.1"
        />

        {/* Multi-strand swept cute hair bangs & cheek-framing side locks */}
        <path
          d="M28.5 36.5 C29.5 21.5, 62.5 21.5, 63.5 36.5 C59 31.5, 55 29.5, 52 33 C48 29, 44 29, 40 33 C37 29.5, 33 31.5, 28.5 36.5 Z"
          fill={look.hair}
        />
        <path d="M29 36 C27.5 44, 30.5 51, 34 52 C32 45, 32 40, 33 35 Z" fill={look.hair} />
        <path d="M63 36 C64.5 44, 61.5 51, 58 52 C60 45, 60 40, 59 35 Z" fill={look.hair} />
        {/* Glossy silky hair halo sheen */}
        <path d="M34 27 Q46 22.5 58 27" fill="none" stroke="rgba(255,244,255,0.45)" strokeWidth="2.2" strokeLinecap="round" />

        {/* Big Luminous 5D Sparkling Doll Eyes */}
        <ellipse cx="39.2" cy="40.8" rx="3.9" ry="4.4" fill="#1D1224" />
        <ellipse cx="39.2" cy="41.8" rx="2.9" ry="2.6" fill="#5A2D28" opacity="0.65" />
        <circle cx="37.8" cy="39.0" r="1.6" fill="#FFFFFF" />
        <circle cx="40.7" cy="42.8" r="0.85" fill="#FFF9D6" />
        <path d="M34.8 38.4 Q39.2 34.8 43.2 38.2" fill="none" stroke="#180F1E" strokeWidth="1.5" strokeLinecap="round" />

        <ellipse cx="52.8" cy="40.8" rx="3.9" ry="4.4" fill="#1D1224" />
        <ellipse cx="52.8" cy="41.8" rx="2.9" ry="2.6" fill="#5A2D28" opacity="0.65" />
        <circle cx="51.4" cy="39.0" r="1.6" fill="#FFFFFF" />
        <circle cx="54.3" cy="42.8" r="0.85" fill="#FFF9D6" />
        <path d="M48.8 38.2 Q52.8 34.8 57.2 38.4" fill="none" stroke="#180F1E" strokeWidth="1.5" strokeLinecap="round" />

        {/* Soft glowing rosy cheeks & sweet happy smile */}
        <ellipse cx="34.2" cy="45.8" rx="3.8" ry="2.1" fill="#D97E92" opacity="0.46" />
        <ellipse cx="57.8" cy="45.8" rx="3.8" ry="2.1" fill="#D97E92" opacity="0.46" />
        <path
          d="M43.2 46.8 Q46 49.4 48.8 46.8"
          fill="none"
          stroke="#C26476"
          strokeWidth="1.7"
          strokeLinecap="round"
        />

        {/* Headgear per artisan */}
        {look.hat === 'non_la' && (
          <g>
            <path
              d="M14 29 L46 7 L78 29 Q46 36 14 29 Z"
              fill={`url(#${gradId}_hat)`}
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
            <path d="M25 25 Q46 30 67 25" fill="none" stroke="#BA8D2C" strokeWidth="1.1" />
            <path d="M34 19 Q46 22 58 19" fill="none" stroke="#BA8D2C" strokeWidth="1.1" />
          </g>
        )}
        {look.hat === 'straw_hat' && (
          <g>
            <ellipse cx="46" cy="27" rx="26.5" ry="6.8" fill={look.hatColor} stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M30 26 C30 14, 62 14, 62 26 Z" fill="#FFF2A8" stroke="#9A7835" strokeWidth="1" />
            <path d="M31 23 Q46 26 61 23" fill="none" stroke="#397D00" strokeWidth="2.8" />
          </g>
        )}
        {look.hat === 'beret' && (
          <g>
            <ellipse
              cx="47"
              cy="22"
              rx="19"
              ry="7.8"
              fill={look.hatColor}
              stroke="#FFE066"
              strokeWidth="1.4"
              transform="rotate(-8 47 22)"
            />
            <circle cx="49" cy="14" r="2.6" fill="#FFE066" stroke="#FFFFFF" strokeWidth="0.7" />
          </g>
        )}
        {look.hat === 'khan_dong' && (
          <g>
            <path d="M25 29 C25 15, 67 15, 67 29 Q46 33 25 29 Z" fill={look.hatColor} stroke="#FFF0A8" strokeWidth="1.3" />
            <path d="M27 24 Q46 28 65 24" fill="none" stroke="#FFE066" strokeWidth="1.9" />
            <path d="M30 20 Q46 24 62 20" fill="none" stroke="#FFF8D6" strokeWidth="1.4" />
          </g>
        )}
        {look.hat === 'hair_bun' && (
          <g>
            <circle cx="46" cy="17" r="7.8" fill={look.hair} stroke="#FFFFFF" strokeWidth="1" />
            <path d="M34 16 L60 19" stroke="#FFE066" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="61" cy="19" r="3" fill="#FF4174" stroke="#FFFFFF" strokeWidth="0.9" />
          </g>
        )}
        {look.hat === 'headband' && (
          <g>
            <path d="M28 28 Q46 22 64 28" fill="none" stroke={look.hatColor} strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="62" cy="27" r="3" fill="#2AA3FF" stroke="#FFFFFF" strokeWidth="1" />
          </g>
        )}
        {look.hat === 'ribbon' && (
          <g>
            <path d="M27 29 C32 20, 60 20, 65 29" fill="none" stroke={look.hatColor} strokeWidth="3.8" />
            <circle cx="33" cy="23" r="3.4" fill="#FF2D20" stroke="#FFF8D6" strokeWidth="1" />
            <circle cx="59" cy="23" r="3.4" fill="#FF2D20" stroke="#FFF8D6" strokeWidth="1" />
          </g>
        )}
        {look.hat === 'cap' && (
          <g>
            <path d="M26 28 C26 14, 66 14, 66 28 Z" fill={look.hatColor} stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M23 27 Q46 31 70 27" fill="none" stroke="#FFE066" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {/* Hands */}
        <circle cx="66" cy="70" r="4.8" fill={`url(#${gradId}_skin)`} stroke="#FFFFFF" strokeWidth="0.9" />
        <circle cx="26" cy="70" r="4.6" fill={`url(#${gradId}_skin)`} stroke="#FFFFFF" strokeWidth="0.9" />

        {/* Signature craft props */}
        {look.prop === 'vase' && (
          <g transform="translate(65, 49)">
            <ellipse cx="9" cy="18" rx="9.5" ry="11.5" fill={`url(#${gradId}_vase)`} stroke="#0B4696" strokeWidth="1.4" />
            <rect x="5" y="1" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#0B4696" strokeWidth="1.2" />
            <ellipse cx="9" cy="1.5" rx="5.8" ry="2.2" fill="#FFFFFF" stroke="#0B4696" strokeWidth="1" />
            <path d="M3 16 Q9 22 15 16" fill="none" stroke="#1E78FF" strokeWidth="2.1" />
            <circle cx="9" cy="13" r="2.5" fill="#1E78FF" />
          </g>
        )}
        {look.prop === 'silk' && (
          <g>
            <path
              d="M66 64 C78 57, 87 68, 76 78 C69 85, 81 90, 89 86"
              fill="none"
              stroke="#FF2E63"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M66 64 C78 57, 87 68, 76 78 C69 85, 81 90, 89 86"
              fill="none"
              stroke="#FFF3A8"
              strokeWidth="1.9"
              strokeDasharray="4 4"
            />
            <ellipse cx="22" cy="69" rx="7.2" ry="3.4" fill="#FF922B" stroke="#FFFFFF" strokeWidth="0.9" transform="rotate(-20 22 69)" />
          </g>
        )}
        {look.prop === 'non_la_prop' && (
          <g transform="translate(64, 57)">
            <path d="M0 16 L13 1 L26 16 Q13 21 0 16 Z" fill="#FFF8DC" stroke="#00A870" strokeWidth="1.3" />
            <path d="M5 13 Q13 16 21 13" fill="none" stroke="#00A870" strokeWidth="1" />
          </g>
        )}
        {look.prop === 'scroll_brush' && (
          <g>
            <g transform="translate(64, 50)">
              <rect x="0" y="3" width="18" height="23" rx="2" fill="#FFF9DC" stroke="#9A5C00" strokeWidth="1.4" />
              <rect x="-2" y="1" width="22" height="3.8" rx="1.5" fill="#B84A00" />
              <rect x="-2" y="25" width="22" height="3.8" rx="1.5" fill="#B84A00" />
              <circle cx="9" cy="12" r="4.5" fill="#FF3B30" />
              <path d="M4 20 Q9 15 14 20" fill="#00C875" />
            </g>
            <g transform="translate(14, 48) rotate(-22)">
              <rect x="3" y="4" width="3.8" height="24" rx="1.5" fill="#B86B14" stroke="#FFFFFF" strokeWidth="0.7" />
              <path d="M1 5 L8.5 5 L4.7 -3 Z" fill="#1C2838" />
            </g>
          </g>
        )}
        {look.prop === 'bronze_urn' && (
          <g>
            <g transform="translate(64, 55)">
              <line x1="6" y1="20" x2="4" y2="27" stroke="#A64E00" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="16" y1="20" x2="18" y2="27" stroke="#A64E00" strokeWidth="2.6" strokeLinecap="round" />
              <ellipse cx="11" cy="14" rx="10" ry="7.8" fill={`url(#${gradId}_bronze)`} stroke="#FFFFFF" strokeWidth="1" />
              <rect x="3" y="5" width="16" height="4.2" rx="2" fill="#FFD43B" stroke="#7A3E00" strokeWidth="0.9" />
              <circle cx="11" cy="3" r="2.4" fill="#FFF7B0" stroke="#7A3E00" strokeWidth="0.8" />
            </g>
            <g transform="translate(12, 54) rotate(-28)">
              <rect x="4" y="6" width="3.2" height="20" rx="1" fill="#8C4B12" />
              <rect x="0" y="2" width="11" height="6.2" rx="1.5" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="0.8" />
            </g>
          </g>
        )}
        {look.prop === 'bamboo_basket' && (
          <g transform="translate(63, 56)">
            <path d="M2 10 Q12 -3 22 10" fill="none" stroke="#FFF0A8" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M1 10 L23 10 L19 24 L5 24 Z" fill="#FFE066" stroke="#397D00" strokeWidth="1.4" />
            <line x1="3" y1="15" x2="21" y2="15" stroke="#5C9400" strokeWidth="1.1" />
            <line x1="4" y1="20" x2="20" y2="20" stroke="#5C9400" strokeWidth="1.1" />
          </g>
        )}
        {look.prop === 'lantern' && (
          <g>
            <line x1="66" y1="70" x2="77" y2="48" stroke="#FFE066" strokeWidth="2.2" strokeLinecap="round" />
            <g transform="translate(69, 49)">
              <circle cx="8.5" cy="11" r="13" fill="#FFD43B" opacity="0.48" />
              <ellipse cx="8.5" cy="11" rx="9" ry="10.5" fill="#FF2D20" stroke="#FFF6B8" strokeWidth="1.4" />
              <path d="M8.5 1 Q3 11 8.5 21" fill="none" stroke="#FFE066" strokeWidth="1" />
              <path d="M8.5 1 Q14 11 8.5 21" fill="none" stroke="#FFE066" strokeWidth="1" />
              <rect x="5" y="0" width="7" height="2.4" rx="1" fill="#FFD43B" />
              <rect x="5" y="19.5" width="7" height="2.4" rx="1" fill="#FFD43B" />
              <line x1="8.5" y1="22" x2="8.5" y2="29" stroke="#FFE066" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
        )}
        {look.prop === 'mallet_chisel' && (
          <g>
            <g transform="translate(66, 51) rotate(16)">
              <rect x="4" y="6" width="3.8" height="22" rx="1.2" fill="#FFE082" stroke="#4B2F12" strokeWidth="0.8" />
              <rect x="0" y="1" width="12.5" height="8.5" rx="2" fill="#FFA94D" stroke="#FFFFFF" strokeWidth="1.1" />
            </g>
            <g transform="translate(14, 52) rotate(-25)">
              <rect x="3" y="8" width="4.2" height="16" rx="1" fill="#FFE082" />
              <path d="M3 8 L7 8 L6 1 L4 1 Z" fill="#FFFFFF" stroke="#5B1BB8" strokeWidth="0.9" />
            </g>
          </g>
        )}
        {look.prop === 'gem_ring' && (
          <g transform="translate(64, 52)">
            <circle cx="11" cy="17" r="8.5" fill="none" stroke="#FFE047" strokeWidth="4" />
            <circle cx="11" cy="17" r="8.5" fill="none" stroke="#FFF9C4" strokeWidth="1.2" />
            <polygon points="11,1 18,8 11,14 4,8" fill="#00E5FF" stroke="#FFFFFF" strokeWidth="1.1" />
          </g>
        )}
        {look.prop === 'tea_set' && (
          <g transform="translate(62, 54)">
            <ellipse cx="12" cy="16" rx="9.5" ry="7.5" fill="#2EE6A6" stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M21 15 Q27 11 23 20" fill="none" stroke="#0A6E54" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M3 16 Q-2 10 3 9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="12" cy="9" rx="5.5" ry="2.2" fill="#FFE066" stroke="#0A6E54" strokeWidth="0.9" />
            <path d="M9 5 Q11 2 10 0" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.85" />
          </g>
        )}
        {look.prop === 'lacquer_box' && (
          <g transform="translate(63, 55)">
            <rect x="0" y="6" width="21" height="16" rx="3" fill="#8C1030" stroke="#FFE066" strokeWidth="1.6" />
            <rect x="0" y="3" width="21" height="6" rx="2" fill="#C21844" stroke="#FFF6C4" strokeWidth="1.2" />
            <circle cx="10.5" cy="14" r="3.2" fill="#FFE066" />
            <circle cx="5" cy="16" r="1.4" fill="#FFFFFF" />
            <circle cx="16" cy="12" r="1.4" fill="#FFFFFF" />
          </g>
        )}
        {look.prop === 'woven_mat' && (
          <g transform="translate(64, 48) rotate(12)">
            <rect x="2" y="2" width="12" height="28" rx="4" fill="#FFE066" stroke="#B84A00" strokeWidth="1.3" />
            <line x1="2" y1="9" x2="14" y2="9" stroke="#D92B2B" strokeWidth="2.5" />
            <line x1="2" y1="16" x2="14" y2="16" stroke="#0A8754" strokeWidth="2.5" />
            <line x1="2" y1="23" x2="14" y2="23" stroke="#D92B2B" strokeWidth="2.5" />
          </g>
        )}
        {look.prop === 'embroidery_hoop' && (
          <g transform="translate(62, 51)">
            <circle cx="12" cy="13" r="11" fill="#FFF8EE" stroke="#A65E18" strokeWidth="3.2" />
            <path d="M12 6 Q17 13 12 19 Q7 13 12 6 Z" fill="#FF4174" />
            <path d="M6 15 Q12 10 18 15" fill="none" stroke="#00A870" strokeWidth="1.8" />
          </g>
        )}
        {look.prop === 'cake_tray' && (
          <g transform="translate(62, 55)">
            <ellipse cx="12" cy="18" rx="12" ry="5" fill="#FFE066" stroke="#9A5C00" strokeWidth="1.1" />
            <rect x="3" y="6" width="18" height="13" rx="2.5" fill="#2B8A3E" stroke="#FFF9DB" strokeWidth="1.2" />
            <line x1="3" y1="12.5" x2="21" y2="12.5" stroke="#FFE066" strokeWidth="1.8" />
            <line x1="12" y1="6" x2="12" y2="19" stroke="#FFE066" strokeWidth="1.8" />
          </g>
        )}
        {look.prop === 'festival_drum' && (
          <g>
            <g transform="translate(62, 54)">
              <ellipse cx="12" cy="12" rx="11" ry="10.5" fill="#B81D1D" stroke="#FFE066" strokeWidth="1.5" />
              <ellipse cx="12" cy="12" rx="8" ry="7.6" fill="#FFF6DC" stroke="#8C4B12" strokeWidth="1.2" />
              <circle cx="12" cy="12" r="2.8" fill="#D92B2B" />
            </g>
            <g transform="translate(13, 52) rotate(-25)">
              <rect x="3" y="5" width="3" height="20" rx="1" fill="#FFE082" />
              <circle cx="4.5" cy="4" r="3.6" fill="#FF3B30" stroke="#FFF6C4" strokeWidth="0.9" />
            </g>
          </g>
        )}

        {/* Subtle star gleams (animated only on the active pawn to stay silky smooth!) */}
        <g className={active ? 'bling-twinkle' : undefined} transform="translate(18, 22)" opacity={active ? 0.92 : 0.45}>
          <path d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill="#F5EED6" />
        </g>
        {active && (
          <g className="bling-twinkle-delay" transform="translate(80, 26)">
            <path d="M0 -4.8 L1.3 -1.3 L4.8 0 L1.3 1.3 L0 4.8 L-1.3 1.3 L-4.8 0 L-1.3 -1.3 Z" fill="#E8D8A6" />
          </g>
        )}
      </svg>
    </div>
  );
}
