import { memo } from "react";
import { hasOverlap, layerPath, layerTransform, type Layer } from "@/lib/layer";
import { cssColor, type PaletteColor } from "@/lib/palette";

interface LayerShapeProps {
  layer: Layer;
  index: number;
  below: Layer[];
}

const sameLayers = (a: Layer[], b: Layer[]) =>
  a.length === b.length && a.every((layer, i) => layer === b[i]);

export const LayerShape = memo(
  function LayerShape({ layer, index, below }: LayerShapeProps) {
    const path = layerPath(layer);
    const transform = layerTransform(layer);
    const groupStyle = layer.opacity !== undefined ? { opacity: layer.opacity } : undefined;
    const shape = (
      <path
        d={path}
        transform={transform}
        data-id={layer.id}
        className="cursor-grab active:cursor-grabbing"
        style={{ fill: cssColor(layer.fill) }}
      />
    );

    if (!hasOverlap(layer, index) || !below.length) return <g style={groupStyle}>{shape}</g>;

    const clipId = `clip-${layer.id}`;

    return (
      <g style={groupStyle}>
        <defs>
          {/* clipPath, not mask: SVG masks can stall Chrome's compositor for a minute mid-drag. */}
          <clipPath id={clipId}>
            <path d={path} transform={transform} />
          </clipPath>
        </defs>
        {shape}
        <g
          clipPath={`url(#${clipId})`}
          className="pointer-events-none"
          style={{ fill: cssColor(layer.overlap as PaletteColor) }}
        >
          {below.map((b) => (
            <path key={b.id} d={layerPath(b)} transform={layerTransform(b)} />
          ))}
        </g>
      </g>
    );
  },
  (prev, next) =>
    prev.layer === next.layer && prev.index === next.index && sameLayers(prev.below, next.below),
);
