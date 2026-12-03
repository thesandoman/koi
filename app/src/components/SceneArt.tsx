import Svg, { Circle, Ellipse, G, Line, Path, Rect } from "react-native-svg";
import { useColors } from "@/theme";

/** A small painted scene for each quiz moment. Flat shapes in the three brand colours, no photos, no people. */
export function SceneArt({ id, height = 128 }: { id: string; height?: number }) {
  const c = useColors();
  const gold = c.leaf, rose = c.rose, ink = c.ink, wash = c.leafSoft, soft = c.bg2, line = c.line;
  const scene = (() => {
    switch (id) {
      case "sunday": return (<G><Circle cx={228} cy={44} r={26} fill={gold} /><Path d="M0 120 C60 80 120 96 170 84 C220 72 260 88 300 80 L300 128 L0 128Z" fill={wash} /><Path d="M0 128 C70 104 140 112 200 102 C250 96 280 104 300 100 L300 128Z" fill={rose} opacity={0.85} /><Line x1={30} y1={118} x2={270} y2={118} stroke={ink} strokeWidth={2} strokeDasharray="6 6" /></G>);
      case "old": return (<G><Rect x={0} y={96} width={300} height={32} fill={wash} />{[20, 80, 140, 200, 250].map((x, i) => (<G key={x}><Rect x={x} y={44 + (i % 2) * 8} width={44} height={56} fill={i % 2 ? rose : ink} /><Path d={`M${x - 4} ${46 + (i % 2) * 8} L${x + 22} ${28 + (i % 2) * 8} L${x + 48} ${46 + (i % 2) * 8}Z`} fill={ink} /><Rect x={x + 8} y={58 + (i % 2) * 8} width={10} height={14} fill={gold} /><Rect x={x + 26} y={58 + (i % 2) * 8} width={10} height={14} fill={gold} /></G>))}</G>);
      case "festival": return (<G><Path d="M0 22 C75 52 225 52 300 22" stroke={ink} strokeWidth={2} fill="none" />{[40, 95, 150, 205, 260].map((x, i) => (<G key={x}><Line x1={x} y1={34 + (i % 2 ? 4 : 0)} x2={x} y2={56} stroke={ink} strokeWidth={1.5} /><Ellipse cx={x} cy={72} rx={15} ry={19} fill={i % 2 ? gold : rose} /><Rect x={x - 5} y={89} width={10} height={6} fill={ink} /></G>))}</G>);
      case "visit": return (<G><Circle cx={60} cy={40} r={20} fill={gold} /><Rect x={0} y={84} width={300} height={44} fill={wash} /><Path d="M0 96 C40 88 70 104 110 96 C150 88 180 104 220 96 C250 90 280 100 300 94" stroke={ink} strokeWidth={2} fill="none" /><Path d="M120 80 L196 80 L184 98 L132 98Z" fill={rose} /><Line x1={158} y1={80} x2={158} y2={52} stroke={ink} strokeWidth={2} /><Path d="M158 54 L186 78 L158 78Z" fill={ink} /></G>);
      case "rain": return (<G><Ellipse cx={110} cy={36} rx={52} ry={20} fill={line} /><Ellipse cx={150} cy={30} rx={40} ry={18} fill={soft} />{Array.from({ length: 14 }).map((_, i) => (<Line key={i} x1={30 + i * 18} y1={64 + (i % 3) * 8} x2={22 + i * 18} y2={80 + (i % 3) * 8} stroke={ink} strokeWidth={2} opacity={0.5} />))}<Path d="M200 98 C200 66 270 66 270 98Z" fill={rose} /><Line x1={235} y1={98} x2={235} y2={118} stroke={ink} strokeWidth={2.5} /></G>);
      case "newhood": return (<G><Rect x={0} y={0} width={300} height={128} fill={wash} opacity={0.6} /><Path d="M20 100 C80 100 70 50 130 56 C190 62 180 100 240 84" stroke={ink} strokeWidth={2.5} fill="none" strokeDasharray="5 6" /><Path d="M240 80 C226 62 222 54 222 44 A18 18 0 1 1 258 44 C258 54 254 62 240 80Z" fill={rose} /><Circle cx={240} cy={44} r={7} fill={c.card} /><Circle cx={20} cy={100} r={7} fill={gold} /></G>);
      case "date": return (<G><Rect x={0} y={96} width={300} height={32} fill={wash} />{[96, 176].map((x, i) => (<G key={x}><Path d={`M${x} 56 L${x + 52} 56 L${x + 46} 98 L${x + 6} 98Z`} fill={i ? gold : ink} /><Path d={`M${x + 52} 64 C${x + 70} 64 ${x + 70} 84 ${x + 49} 84`} stroke={i ? gold : ink} strokeWidth={5} fill="none" /><Path d={`M${x + 16} 46 C${x + 10} 36 ${x + 24} 34 ${x + 20} 24`} stroke={line} strokeWidth={2.5} fill="none" /></G>))}<Path d="M150 28 C142 18 130 28 150 44 C170 28 158 18 150 28Z" fill={rose} /></G>);
      case "evening": return (<G><Rect x={0} y={0} width={300} height={128} fill={ink} opacity={0.92} /><Circle cx={232} cy={34} r={18} fill={gold} /><Circle cx={240} cy={30} r={16} fill={ink} opacity={0.92} />{[30, 70, 120, 160, 210].map((x, i) => (<Circle key={x} cx={x} cy={18 + (i * 13) % 34} r={1.8} fill={c.card} />))}{[0, 50, 96, 150, 205, 250].map((x, i) => (<G key={x}><Rect x={x} y={70 + (i % 3) * 8} width={42} height={58 - (i % 3) * 8} fill={rose} opacity={0.75 + (i % 2) * 0.2} /><Rect x={x + 8} y={80 + (i % 3) * 8} width={7} height={9} fill={gold} /></G>))}</G>);
      case "colleague": return (<G><Rect x={0} y={96} width={300} height={6} fill={ink} /><Line x1={0} y1={104} x2={300} y2={104} stroke={line} strokeWidth={2} /><Rect x={40} y={48} width={220} height={44} rx={10} fill={rose} />{[56, 100, 144, 188, 224].map((x) => <Rect key={x} x={x} y={58} width={28} height={16} rx={3} fill={c.card} />)}<Rect x={40} y={82} width={220} height={5} fill={ink} opacity={0.4} /><Circle cx={70} cy={96} r={5} fill={ink} /><Circle cx={230} cy={96} r={5} fill={ink} /></G>);
      case "weekend": return (<G><Circle cx={70} cy={42} r={22} fill={gold} /><Rect x={0} y={100} width={300} height={28} fill={wash} /><Path d="M190 100 L190 60 L200 60 L200 48 L210 48 L210 34 L216 18 L222 34 L222 48 L232 48 L232 60 L242 60 L242 100Z" fill={ink} /><Rect x={206} y={72} width={12} height={28} fill={gold} /><Path d="M160 100 C160 80 176 72 176 100Z" fill={rose} /></G>);
      default: return <Circle cx={150} cy={64} r={30} fill={gold} />;
    }
  })();
  return (
    <Svg width="100%" height={height} viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice" accessibilityElementsHidden importantForAccessibility="no">
      <Rect x={0} y={0} width={300} height={128} rx={0} fill={soft} />
      {scene}
    </Svg>
  );
}
