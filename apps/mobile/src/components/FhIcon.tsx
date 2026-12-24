import React from 'react';
import Svg, {
  Circle,
  Line,
  Path,
  Polygon,
  Polyline,
  Rect,
} from 'react-native-svg';
import { ICONS } from '@freshlyhub/icons';
import type { IconName, IconNode } from '@freshlyhub/icons';

export interface FhIconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
}

function resolveColor(val: string | number | undefined, fallback: string): string {
  if (val === undefined) return fallback;
  if (val === 'currentColor') return fallback;
  if (val === 'none') return 'none';
  return String(val);
}

function renderNode(
  node: IconNode,
  index: number,
  color: string,
  strokeWidth: number,
  overrideFill?: string
) {
  const { attrs } = node;
  const stroke = resolveColor(attrs.stroke, color);
  const fill = overrideFill ?? resolveColor(attrs.fill, 'none');
  const dashArray = attrs.strokeDasharray ? String(attrs.strokeDasharray) : undefined;

  const common = {
    stroke,
    strokeWidth: stroke === 'none' ? 0 : strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill,
    ...(dashArray ? { strokeDasharray: dashArray } : {}),
  };

  switch (node.tag) {
    case 'path':
      return <Path key={index} d={String(attrs.d)} {...common} />;
    case 'circle':
      return (
        <Circle
          key={index}
          cx={Number(attrs.cx)}
          cy={Number(attrs.cy)}
          r={Number(attrs.r)}
          {...common}
        />
      );
    case 'rect':
      return (
        <Rect
          key={index}
          x={Number(attrs.x)}
          y={Number(attrs.y)}
          width={Number(attrs.width)}
          height={Number(attrs.height)}
          rx={attrs.rx !== undefined ? Number(attrs.rx) : undefined}
          {...common}
        />
      );
    case 'line':
      return (
        <Line
          key={index}
          x1={Number(attrs.x1)}
          y1={Number(attrs.y1)}
          x2={Number(attrs.x2)}
          y2={Number(attrs.y2)}
          {...common}
        />
      );
    case 'polyline':
      return <Polyline key={index} points={String(attrs.points)} {...common} />;
    case 'polygon':
      return <Polygon key={index} points={String(attrs.points)} {...common} />;
    default:
      return null;
  }
}

/**
 * Renders any of the 74 bespoke FreshlyHub 2.0 icons natively via react-native-svg.
 * Zero Lucide icons. Zero emojis.
 */
export const FhIcon: React.FC<FhIconProps> = ({
  name,
  size = 20,
  color = '#141A16',
  strokeWidth,
  fill,
}) => {
  const def = ICONS[name] ?? ICONS['info'];
  const sw = strokeWidth ?? def.strokeWidth;

  return (
    <Svg width={size} height={size} viewBox={def.viewBox} fill="none">
      {def.nodes.map((node, i) => renderNode(node, i, color, sw, fill))}
    </Svg>
  );
};
