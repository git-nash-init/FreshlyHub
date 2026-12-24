import React from 'react';
import { ICONS, type IconName } from '@freshlyhub/icons';

interface IconProps {
  name: IconName | string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
  title?: string;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  color = 'currentColor',
  strokeWidth,
  className,
  title,
}) => {
  const def = ICONS[name as IconName] ?? ICONS.info;
  const sw = strokeWidth ?? def.strokeWidth;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={def.viewBox}
      fill="none"
      stroke={color}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title ? <title>{title}</title> : null}
      {def.nodes.map((node, idx) => {
        const key = `${def.name}-${idx}`;
        switch (node.tag) {
          case 'path':
            return <path key={key} {...(node.attrs as React.SVGProps<SVGPathElement>)} />;
          case 'circle':
            return <circle key={key} {...(node.attrs as React.SVGProps<SVGCircleElement>)} />;
          case 'rect':
            return <rect key={key} {...(node.attrs as React.SVGProps<SVGRectElement>)} />;
          case 'line':
            return <line key={key} {...(node.attrs as React.SVGProps<SVGLineElement>)} />;
          case 'polyline':
            return <polyline key={key} {...(node.attrs as React.SVGProps<SVGPolylineElement>)} />;
          case 'polygon':
            return <polygon key={key} {...(node.attrs as React.SVGProps<SVGPolygonElement>)} />;
          default:
            return null;
        }
      })}
    </svg>
  );
};
