
import React from 'react';
import { DrawingSegment } from '../types';

interface BlueprintViewerProps {
  image: string;
  segments: DrawingSegment[];
  activeType: string | null;
}

export const BlueprintViewer: React.FC<BlueprintViewerProps> = ({ image, segments, activeType }) => {
  const colorMap = {
    dimension: 'stroke-cyan-600 fill-cyan-500/10',
    text: 'stroke-amber-600 fill-amber-500/10',
    graphic: 'stroke-black fill-zinc-900/5',
    callout: 'stroke-rose-600 fill-rose-500/10',
    frame: 'stroke-slate-400 fill-none opacity-30'
  };

  return (
    <div className="relative border border-slate-200 rounded-2xl overflow-hidden bg-white aspect-[1.414/1] shadow-xl text-black">
      <img 
        src={image} 
        alt="Original Blueprint" 
        className="w-full h-full object-contain opacity-80" 
      />
      
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="xMidYMid meet" viewBox="0 0 100 100">
        {segments.map((seg) => {
          const [x, y, w, h] = seg.bbox;
          const isDimmed = activeType && seg.type !== activeType;
          if (isDimmed) return null;

          return (
            <rect
              key={seg.id}
              x={x}
              y={y}
              width={w}
              height={h}
              className={`${colorMap[seg.type as keyof typeof colorMap] || 'stroke-black'} stroke-[0.3] transition-all duration-300`}
            />
          );
        })}
      </svg>
      
      <div className="absolute top-4 left-4 flex gap-4 bg-white/95 backdrop-blur-md px-4 py-2 rounded-lg border border-slate-200 shadow-sm" style={{ fontSize: '10px' }}>
        <div className="flex items-center gap-2 font-bold uppercase">
          <div className="w-2 h-2 rounded-full bg-cyan-600"></div> РАЗМЕРЫ
        </div>
        <div className="flex items-center gap-2 font-bold uppercase">
          <div className="w-2 h-2 rounded-full bg-black"></div> ГРАФИКА
        </div>
        <div className="flex items-center gap-2 font-bold uppercase">
          <div className="w-2 h-2 rounded-full bg-amber-600"></div> ТЕКСТ
        </div>
      </div>
    </div>
  );
};