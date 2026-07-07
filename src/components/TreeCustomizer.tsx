import { useState } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { TreeType, TREE_DEFINITIONS } from '../types';
import AnimatedTree from './AnimatedTree';

export const TREE_COSTS: Record<TreeType, number> = {
  pine: 0,
  sakura: 0,
  maple: 10,
  ginkgo: 25,
  willow: 50,
  baobab: 100,
};

interface TreeCustomizerProps {
  selectedType: TreeType;
  onSelectType: (type: TreeType) => void;
  unlockedTypes: TreeType[];
  totalApples: number;
  onUnlockType: (type: TreeType, cost: number) => void;
  disabled?: boolean;
}

export default function TreeCustomizer({
  selectedType,
  onSelectType,
  unlockedTypes,
  totalApples,
  onUnlockType,
  disabled = false,
}: TreeCustomizerProps) {
  const treeList = Object.values(TREE_DEFINITIONS);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelect = (type: TreeType) => {
    if (disabled) return;
    onSelectType(type);
    setErrorMsg(null);
  };

  const handleUnlockClick = (type: TreeType, cost: number) => {
    if (totalApples >= cost) {
      onUnlockType(type, cost);
      setErrorMsg(null);
    } else {
      setErrorMsg(`You need ${cost - totalApples} more apples 🍎 to unlock this!`);
      setTimeout(() => setErrorMsg(null), 3000);
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold uppercase tracking-wider text-natural-muted">
          Choose a Species
        </span>
        <span className="text-[10px] font-bold text-natural-primary bg-natural-light/60 px-2.5 py-0.5 rounded-full border border-natural-border flex items-center gap-1">
          {!unlockedTypes.includes(selectedType) && <Lock className="w-2.5 h-2.5 text-natural-muted" />}
          {TREE_DEFINITIONS[selectedType].name}
        </span>
      </div>

      {/* Grid of Trees */}
      <div className="grid grid-cols-3 gap-2">
        {treeList.map((tree) => {
          const isSelected = tree.type === selectedType;
          const isUnlocked = unlockedTypes.includes(tree.type);
          const cost = TREE_COSTS[tree.type];

          return (
            <button
              key={tree.type}
              id={`tree-select-${tree.type}`}
              onClick={() => handleSelect(tree.type)}
              disabled={disabled}
              className={`relative flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${
                isSelected
                  ? isUnlocked
                    ? 'border-natural-primary bg-natural-light/40 shadow-sm ring-1 ring-natural-primary/20 animate-none'
                    : 'border-red-400 bg-red-50/20 shadow-sm ring-1 ring-red-400/20'
                  : 'border-natural-border bg-white hover:border-natural-muted hover:bg-natural-soft/40 active:bg-natural-light/20'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {/* Miniature Tree Representation */}
              <div className="w-12 h-12 flex items-center justify-center overflow-visible relative">
                <AnimatedTree type={tree.type} stage="mature" animate={false} size="sm" />
                
                {/* Lock Overlay if Locked */}
                {!isUnlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/40 rounded-full backdrop-blur-[0.5px]">
                    <Lock className="w-4 h-4 text-stone-500 stroke-[2.5px]" />
                  </div>
                )}
              </div>

              {/* Tree Species Label */}
              <span className={`text-[10px] font-semibold tracking-tight mt-1 truncate w-full ${
                isSelected ? 'text-natural-primary font-bold' : 'text-natural-muted'
              }`}>
                {tree.name.split(' ')[1] || tree.name}
              </span>

              {/* Cost/Lock Badge */}
              {!isUnlocked && (
                <span className="absolute bottom-1 right-1 text-[8px] font-bold text-red-700 bg-red-50 px-1 py-0.2 rounded border border-red-100 flex items-center gap-0.5">
                  🍎 {cost}
                </span>
              )}

              {/* Selected Dot Indicator */}
              {isSelected && isUnlocked && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-natural-primary rounded-full animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Tree Description Card / Unlock Panel */}
      {unlockedTypes.includes(selectedType) ? (
        <div className="bg-natural-soft border border-natural-border rounded-xl p-3 text-xs text-natural-text transition-all leading-relaxed">
          <strong className="text-natural-primary font-bold font-serif text-sm block mb-0.5">
            {TREE_DEFINITIONS[selectedType].name}
          </strong>
          {TREE_DEFINITIONS[selectedType].description}
        </div>
      ) : (
        <div className="bg-red-50/70 border border-red-100 rounded-xl p-3 text-xs text-natural-text transition-all flex flex-col gap-2 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <strong className="text-red-900 font-bold font-serif text-sm flex items-center gap-1 mb-0.5">
                <Lock className="w-3.5 h-3.5 text-red-700" />
                {TREE_DEFINITIONS[selectedType].name} (Locked)
              </strong>
              <p className="text-red-700/90 text-[11px] leading-relaxed">
                {TREE_DEFINITIONS[selectedType].description}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-red-800 bg-red-100 px-2 py-0.5 rounded-full border border-red-200">
                Cost: 🍎 {TREE_COSTS[selectedType]}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-1">
            <button
              onClick={() => handleUnlockClick(selectedType, TREE_COSTS[selectedType])}
              className={`w-full py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-[0.98] cursor-pointer ${
                totalApples >= TREE_COSTS[selectedType]
                  ? 'bg-red-600 hover:bg-red-700 hover:shadow'
                  : 'bg-stone-300 text-stone-500 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Unlock species for {TREE_COSTS[selectedType]} Apples 🍎
            </button>
            
            {errorMsg ? (
              <span className="text-[10px] font-bold text-red-600 text-center animate-bounce mt-0.5">
                {errorMsg}
              </span>
            ) : (
              <span className="text-[10px] text-stone-500 text-center">
                You currently have <strong className="text-red-800">🍎 {totalApples}</strong> apples in your pantry.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
