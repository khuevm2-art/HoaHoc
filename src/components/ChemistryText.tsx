import React from 'react';

export type HighlightColor = 'yellow' | 'blue' | 'rose';

const SUB_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  'ₙ': 'n',
  'ₘ': 'm',
};

const SUP_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '−',
};

const HIGHLIGHT_STYLES: Record<HighlightColor, string> = {
  yellow: 'bg-amber-100/90 border-l-4 border-amber-400 px-2.5 py-1 rounded-r-lg text-slate-900',
  blue: 'bg-sky-100/85 border-l-4 border-sky-500 px-2.5 py-1 rounded-r-lg text-slate-900',
  rose: 'bg-rose-100/85 border-l-4 border-rose-500 px-2.5 py-1 rounded-r-lg text-slate-900',
};

// Tokenizes chemical formulas, Unicode/ASCII subscripts & superscripts, ions, and units into safe React JSX
function renderChemTokens(input: string, keyPrefix = 'c'): React.ReactNode[] {
  // Ordered alternation:
  // 1) Unicode subscripts
  // 2) Unicode superscripts
  // 3) Unit/number powers: cm^-1, cm-1, dm3, 10^-14
  // 4) Explicit caret superscripts: ^2+, ^2-, ^+, ^-, ^0
  // 5) Ion charges like Ca2+, Fe3+, Fe2+, Cu2+, Mg2+, Zn2+, Al3+, Ba2+
  // 6) Element/group followed by numeric subscript (with optional trailing + or -) e.g. CH3, C6H12O6, Cu(OH)2, NH4+
  // 7) Polymer subscript after ) or ]: (C6H10O5)n, [C6H7O2(OH)3]n
  const tokenRegex =
    /([₀₁₂₃₄₅₆₇₈₉ₙₘ]+)|([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)|(\b(?:cm|dm|mm|m)\^?-?\d+\b|\b10\^-?\d+\b)|(\^\d*[+-]|\^-?\d+)|(\b(?:Ca|Mg|Ba|Fe|Cu|Zn|Al|Pb|Cr|Mn|Ag|Na|K|Li|H|OH|Cl|Br|I|F)\d*[+-](?![A-Za-z0-9]))|((?:\)|\]|Cl|Br|Na|Ca|Mg|Ba|Fe|Cu|Zn|Ag|Al|Pb|Si|Mn|Cr|Hg|Au|Pt|Li|Ni|C|H|O|N|S|P|F|I|K)(\d+)([+-])?)|((?:\)|\])([nm])(?![A-Za-z0-9]))/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(input.slice(lastIndex, match.index));
    }

    const k = `${keyPrefix}-${idx++}`;

    if (match[1]) {
      // Unicode subscript
      const converted = match[1]
        .split('')
        .map((ch) => SUB_MAP[ch] || ch)
        .join('');
      nodes.push(
        <sub key={k} className="chem-sub">
          {converted}
        </sub>
      );
    } else if (match[2]) {
      // Unicode superscript
      const converted = match[2]
        .split('')
        .map((ch) => SUP_MAP[ch] || ch)
        .join('');
      nodes.push(
        <sup key={k} className="chem-sup">
          {converted}
        </sup>
      );
    } else if (match[3]) {
      // Scientific unit/power like cm-1, cm^-1, 10^-14
      const raw = match[3];
      const mUnit = raw.match(/^([a-zA-Z0-9]+?)\^?(-?\d+)$/);
      if (mUnit && (raw.includes('^') || raw.includes('-') || /^(?:cm|dm|mm|m)\d+$/.test(raw))) {
        nodes.push(
          <React.Fragment key={k}>
            {mUnit[1]}
            <sup className="chem-sup">{mUnit[2].replace('-', '−')}</sup>
          </React.Fragment>
        );
      } else {
        nodes.push(raw);
      }
    } else if (match[4]) {
      // Explicit caret superscript ^2+, ^2-, ^+, ^-
      nodes.push(
        <sup key={k} className="chem-sup">
          {match[4].slice(1).replace('-', '−')}
        </sup>
      );
    } else if (match[5]) {
      // Metal / common simple ion: Ca2+, Fe3+, OH-, Cl-
      const ionMatch = match[5].match(/^([A-Za-z]+)(\d*[+-])$/);
      if (ionMatch) {
        nodes.push(
          <React.Fragment key={k}>
            {ionMatch[1]}
            <sup className="chem-sup">{ionMatch[2].replace('-', '−')}</sup>
          </React.Fragment>
        );
      } else {
        nodes.push(match[5]);
      }
    } else if (match[6]) {
      // Element or ) / ] + digits + optional charge (e.g. C6, H12, )2, NH4+)
      const sym = match[7];
      const num = match[8];
      const charge = match[9];
      nodes.push(
        <React.Fragment key={k}>
          {sym}
          <sub className="chem-sub">{num}</sub>
          {charge ? <sup className="chem-sup">{charge.replace('-', '−')}</sup> : null}
        </React.Fragment>
      );
    } else if (match[10]) {
      // Polymer ( ... )n or [ ... ]n
      const bracket = match[10][0];
      const subVar = match[11];
      nodes.push(
        <React.Fragment key={k}>
          {bracket}
          <sub className="chem-sub">{subVar}</sub>
        </React.Fragment>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }

  return nodes;
}

// Semantic keyword highlighting for critical Chemistry exam observations & traps
const CUE_REGEX =
  /(TỪ 2 LIÊN KẾT PEPTIDE TRỞ LÊN|KHÔNG còn nhóm -OH hemiacetal tự do|KHÔNG làm đổi màu|KHÔNG làm mất màu|KHÔNG phản ứng|KHÔNG có tính khử|dipeptide KHÔNG cho màu biuret|không tan trong nước|không phân nhánh|không phân huỷ sinh học|không làm mất màu nước bromine|làm mất màu nước bromine|kết tủa đỏ gạch|kết tủa trắng|dung dịch phức màu xanh lam|dung dịch xanh lam|màu xanh tím đặc trưng|phức màu TÍM|màu TÍM|màu VÀNG|ĐÔNG TỤ|quỳ tím hoá xanh|quỳ tím hoá hồng|quỳ tím chuyển xanh|quỳ tím chuyển hồng|phenolphthalein hoá hồng|tính lưỡng tính|thuận nghịch|một chiều|xà phòng hoá|tráng bạc|nước cứng|lưu hoá cao su|hiện tượng ôi mỡ)/g;

function getCueStyle(phrase: string): string {
  const lower = phrase.toLowerCase();
  if (
    lower.includes('không') ||
    lower.includes('độc') ||
    lower.includes('ôi mỡ') ||
    lower.includes('nước cứng')
  ) {
    return 'bg-rose-100/90 text-rose-900 font-semibold px-1 rounded';
  }
  if (
    lower.includes('màu') ||
    lower.includes('kết tủa') ||
    lower.includes('xanh') ||
    lower.includes('tím') ||
    lower.includes('vàng') ||
    lower.includes('quỳ tím') ||
    lower.includes('phenolphthalein')
  ) {
    return 'bg-amber-100/90 text-amber-950 font-semibold px-1 rounded';
  }
  return 'bg-sky-100/80 text-sky-950 font-semibold px-1 rounded';
}

function renderHighlightedAndChem(
  segment: string,
  highlightImportant: boolean,
  keyPrefix: string
): React.ReactNode[] {
  if (!highlightImportant) {
    return renderChemTokens(segment, keyPrefix);
  }
  const parts = segment.split(CUE_REGEX);
  return parts.map((part, i) => {
    if (!part) return null;
    if (i % 2 === 1) {
      return (
        <mark key={`${keyPrefix}-m-${i}`} className={getCueStyle(part)}>
          {renderChemTokens(part, `${keyPrefix}-mk-${i}`)}
        </mark>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${i}`}>{renderChemTokens(part, `${keyPrefix}-tk-${i}`)}</React.Fragment>;
  });
}

// Renders reaction arrows, condition pills, chemical formulas, and semantic highlights inline
export const ChemistryInline: React.FC<{
  text: string;
  highlightImportant?: boolean;
  className?: string;
}> = ({ text, highlightImportant = true, className = '' }) => {
  const raw = String(text || '');
  // Split reaction arrows & trailing/inline condition chips like (H₂SO₄, t°), (xúc tác Ni, t°), (enzyme), (ánh sáng, chlorophyll)
  const specialRegex =
    /(⇌|→|↑|↓|\((?:H₂SO₄[^)]*|H2SO4[^)]*|xúc tác[^)]*|enzyme[^)]*|ánh sáng[^)]*|t°)\))/g;

  const tokens = raw.split(specialRegex);

  return (
    <span className={className}>
      {tokens.map((tok, idx) => {
        if (!tok) return null;
        if (tok === '→' || tok === '⇌') {
          return (
            <span
              key={idx}
              className="inline-flex items-center justify-center mx-1.5 px-1.5 py-0.2 rounded bg-blue-50 text-[#1E40AF] font-bold"
            >
              {tok}
            </span>
          );
        }
        if (tok === '↑' || tok === '↓') {
          return (
            <span key={idx} className="font-bold text-[#0284C7] ml-0.5">
              {tok}
            </span>
          );
        }
        if (tok.startsWith('(') && tok.endsWith(')')) {
          return (
            <span
              key={idx}
              className="inline-flex items-center px-2 py-0.5 mx-1 rounded-md bg-sky-50 border border-sky-200 text-sky-900 text-[0.82em] font-sans font-medium"
            >
              {renderChemTokens(tok.slice(1, -1), `cond-${idx}`)}
            </span>
          );
        }
        return (
          <React.Fragment key={idx}>
            {renderHighlightedAndChem(tok, highlightImportant, `seg-${idx}`)}
          </React.Fragment>
        );
      })}
    </span>
  );
};

interface Props {
  text: string;
  className?: string;
  highlightImportant?: boolean;
  highlightKeyPrefix?: string;
  userHighlights?: Record<string, HighlightColor>;
  activePenColor?: HighlightColor | null;
  onToggleLineHighlight?: (lineKey: string) => void;
}

// Safely renders multi-line chemistry text with formulas, headings, reaction blocks, and interactive highlights
export const ChemistryText: React.FC<Props> = ({
  text,
  className = '',
  highlightImportant = true,
  highlightKeyPrefix,
  userHighlights,
  activePenColor = null,
  onToggleLineHighlight,
}) => {
  const lines = String(text || '').split('\n');

  return (
    <div className={`space-y-2 leading-[1.7] ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1.5" />;

        const isHeading = /^[a-d]\)\s+/.test(trimmed) || /^\d+\)\s+/.test(trimmed);
        const isBullet = /^[•\-]\s+/.test(trimmed);
        const isReaction = /[⇌→]/.test(trimmed) && !isHeading;
        const lineKey = highlightKeyPrefix ? `${highlightKeyPrefix}:${idx}` : '';
        const userHl = lineKey && userHighlights ? userHighlights[lineKey] : undefined;
        const interactive = Boolean(activePenColor && onToggleLineHighlight && lineKey);

        return (
          <p
            key={idx}
            onClick={() => {
              if (interactive && onToggleLineHighlight) {
                onToggleLineHighlight(lineKey);
              }
            }}
            title={
              interactive
                ? userHl
                  ? 'Nhấp để bỏ hoặc đổi màu highlight dòng này'
                  : 'Nhấp để highlight dòng này'
                : undefined
            }
            className={`transition-colors ${
              isHeading ? 'font-bold text-[#1E3A8A] pt-2 pb-0.5 text-[1.03em] tracking-tight' : ''
            } ${isBullet ? 'pl-3.5 text-slate-800' : ''} ${
              isReaction
                ? 'font-mono text-[0.92em] bg-slate-50/90 border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-slate-900 overflow-x-auto shadow-2xs'
                : ''
            } ${userHl ? HIGHLIGHT_STYLES[userHl] : ''} ${
              interactive
                ? 'cursor-pointer hover:ring-2 hover:ring-amber-300/80 rounded-lg px-1.5 -mx-1.5'
                : ''
            }`}
          >
            <ChemistryInline text={line} highlightImportant={highlightImportant} />
          </p>
        );
      })}
    </div>
  );
};
