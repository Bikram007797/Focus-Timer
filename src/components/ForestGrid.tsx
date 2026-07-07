import { PlantedTree, TREE_DEFINITIONS } from '../types';
import AnimatedTree from './AnimatedTree';

interface ForestGridProps {
  trees: PlantedTree[];
  onSelectTree?: (tree: PlantedTree) => void;
  periodLabel?: string;
}

export default function ForestGrid({ trees, onSelectTree, periodLabel }: ForestGridProps) {
  const hasTrees = trees.length > 0;

  // Formatting utility for duration
  const formatDuration = (sec: number) => {
    if (sec < 60) return `${sec}s`;
    return `${Math.floor(sec / 60)}m ${sec % 60}s`;
  };

  // Determine optimal layout alignment and grid density
  // Few trees: center-aligned flexbox or sparse grid
  // Many trees: standard packed grid
  const getLayoutClasses = () => {
    if (trees.length <= 3) {
      return 'flex flex-wrap justify-center items-center gap-6 py-4';
    } else if (trees.length <= 8) {
      return 'grid grid-cols-4 gap-4 justify-items-center py-2';
    } else {
      return 'grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-3 justify-items-center py-1';
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold uppercase tracking-wider text-natural-muted">
          Your Forest Clearing {periodLabel ? `• ${periodLabel}` : ''} ({trees.length} {trees.length === 1 ? 'tree' : 'trees'})
        </span>
        {hasTrees && (
          <span className="text-[10px] font-semibold text-natural-muted">
            Tap a tree for details
          </span>
        )}
      </div>

      <div className="relative w-full min-h-[180px] bg-gradient-to-b from-natural-soft to-natural-light/40 rounded-2xl p-4 border border-natural-border shadow-inner flex flex-col justify-center items-center overflow-hidden">
        {/* Abstract meadow landscape background arcs */}
        <div className="absolute inset-0 pointer-events-none opacity-45">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <path d="M-20,150 Q100,100 220,155 T460,160" fill="none" stroke="#8A8A70" strokeWidth="1" opacity="0.3" />
            <path d="M50,180 Q200,140 350,185" fill="none" stroke="#8A8A70" strokeWidth="0.8" opacity="0.3" />
          </svg>
        </div>

        {!hasTrees ? (
          <div className="flex flex-col items-center justify-center text-center p-4 z-10">
            <div className="w-16 h-16 opacity-35 mb-3 grayscale">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <path d="M 50 85 L 50 60 C 50 54, 42 46, 36 42 M 50 56 C 50 50, 58 44, 64 38 M 50 72" stroke="#5d4037" strokeWidth="6" strokeLinecap="round" />
                <circle cx="50" cy="34" r="20" fill="#5A5A40" />
              </svg>
            </div>
            <p className="text-sm font-serif font-semibold text-natural-primary mb-0.5">Your clearing is empty</p>
            <p className="text-[11px] text-natural-muted max-w-[200px] leading-relaxed">Start focusing to plant your very first animated tree!</p>
          </div>
        ) : (
          <div className={`w-full z-10 ${getLayoutClasses()}`}>
            {trees.map((tree) => {
              const def = TREE_DEFINITIONS[tree.type];
              const isFew = trees.length <= 3;
              
              return (
                <div
                  key={tree.id}
                  id={`planted-tree-${tree.id}`}
                  onClick={() => onSelectTree && onSelectTree(tree)}
                  className={`group relative flex flex-col items-center justify-center rounded-xl p-1.5 transition-all duration-200 cursor-pointer hover:bg-natural-light/40 hover:scale-105 active:scale-95`}
                  title={`${def.name} - ${formatDuration(tree.durationSeconds)}`}
                >
                  <AnimatedTree
                    type={tree.type}
                    stage={tree.stage}
                    animate={false}
                    size={isFew ? 'md' : 'sm'}
                    colorOverride={tree.colorOverride}
                  />
                  
                  {/* Subtle hover detail pill */}
                  <div className="absolute -bottom-1 bg-natural-primary text-white text-[9px] font-mono px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap shadow z-20">
                    {formatDuration(tree.durationSeconds)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
