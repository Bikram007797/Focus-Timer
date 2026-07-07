import { useState, useEffect, useRef, PointerEvent, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Square,
  Volume2,
  VolumeX,
  Sparkles,
  HelpCircle,
  Info,
  X,
  CheckCircle2,
  AlertTriangle,
  History,
  Trees,
  Award
} from 'lucide-react';

import { TreeType, TreeStage, PlantedTree, SessionLog, TREE_DEFINITIONS } from './types';
import AnimatedTree from './components/AnimatedTree';
import Dashboard from './components/Dashboard';
import TreeCustomizer from './components/TreeCustomizer';
import ForestGrid from './components/ForestGrid';
import HistoryLog from './components/HistoryLog';
import { startAmbientSound, stopAmbientSound, playAlertTune, playTickSound, playUnlockSound, playWitherSound } from './utils/audio';
import {
  getTodayRange,
  getCurrentWeekRange,
  getMonthRange,
  getYearRange,
  formatMonthKeyToReadable,
} from './utils/dateRange';

function RedAppleSVG({ apples }: { apples: number }) {
  return (
    <div className="flex flex-col items-center justify-center relative">
      <motion.div
        initial={{ scale: 0.7, opacity: 0, rotate: -10 }}
        animate={{ 
          scale: [1, 1.05, 1],
          rotate: [0, 2, -2, 0],
          opacity: 1 
        }}
        transition={{
          scale: {
            repeat: Infinity,
            duration: 3,
            ease: "easeInOut"
          },
          rotate: {
            repeat: Infinity,
            duration: 4,
            ease: "easeInOut"
          },
          opacity: { duration: 0.4 }
        }}
        className="w-24 h-24 flex items-center justify-center relative select-none pointer-events-none"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_4px_12px_rgba(239,68,68,0.35)] overflow-visible">
          <defs>
            <radialGradient id="appleGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="50%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#BE123C" />
            </radialGradient>
            <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
            <linearGradient id="stemGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Stem */}
          <path
            d="M 50,32 C 50,18 60,16 60,16"
            stroke="url(#stemGrad)"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Leaf */}
          <path
            d="M 50,25 C 45,15 55,8 65,12 C 65,12 60,22 50,25 Z"
            fill="url(#leafGrad)"
            stroke="#166534"
            strokeWidth="1"
          />

          {/* Apple main body */}
          <path
            d="M 50,32 
               C 38,30 22,34 21,52 
               C 20,70 38,84 48,84 
               C 50,84 50,82 52,82
               C 54,82 54,84 56,84
               C 66,84 84,70 83,52
               C 82,34 66,30 54,32
               Z"
            fill="url(#appleGrad)"
            filter="url(#glow)"
          />

          {/* Highlight shine */}
          <path
            d="M 32,42 C 27,48 27,58 32,64"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity="0.4"
          />
        </svg>

        {/* Tiny sparkling ambient particles */}
        <div className="absolute top-1 right-2 w-1.5 h-1.5 bg-rose-300 rounded-full animate-ping" />
        <div className="absolute bottom-2 left-1 w-2 h-2 bg-yellow-200 rounded-full animate-pulse" />
      </motion.div>

      {/* Elegant badge below the apple showing current earned apples */}
      <motion.div
        initial={{ y: 5, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute -bottom-5 bg-red-50 text-red-700 px-3 py-1 rounded-full border border-red-200 text-[11px] font-bold shadow-sm flex items-center gap-1 font-mono tracking-tight whitespace-nowrap"
      >
        <span>🍎</span>
        <span>+{apples} earned</span>
      </motion.div>
    </div>
  );
}

export default function App() {
  // Timer States
  const [targetDuration, setTargetDuration] = useState<number>(30); // default 30s
  const [elapsed, setElapsed] = useState<number>(0);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);
  const [isAmbientSoundOn, setIsAmbientSoundOn] = useState<boolean>(false);
  const [isSecondsMode, setIsSecondsMode] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Focus Customization
  const [selectedTreeType, setSelectedTreeType] = useState<TreeType>('pine');
  const [unlockedTreeTypes, setUnlockedTreeTypes] = useState<TreeType[]>(['pine', 'sakura']);

  // Forest & Stats States (loaded from localStorage)
  const [plantedTrees, setPlantedTrees] = useState<PlantedTree[]>([]);
  const [sessionLogs, setSessionLogs] = useState<SessionLog[]>([]);
  const [totalSecondsSpent, setTotalSecondsSpent] = useState<number>(0);
  const [totalTreesPlantedCount, setTotalTreesPlantedCount] = useState<number>(0);
  const [totalApplesCount, setTotalApplesCount] = useState<number>(0);

  // Dynamic history and forest filters
  const [historyFilter, setHistoryFilter] = useState<'today' | 'weeks' | 'months' | 'years'>('today');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('');
  const [selectedYearKey, setSelectedYearKey] = useState<string>('');

  // UI Modals / Interactivity
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
  const [selectedPlantedTree, setSelectedPlantedTree] = useState<PlantedTree | null>(null);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [showStopConfirm, setShowStopConfirm] = useState<boolean>(false);
  const [latestSessionResult, setLatestSessionResult] = useState<{
    mainStage: TreeStage;
    bonusCount: number;
    totalDuration: number;
    failed?: boolean;
    penalized?: boolean;
  } | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load state from local storage on mount
  useEffect(() => {
    try {
      const storedTrees = localStorage.getItem('forest_planted_trees');
      const storedLogs = localStorage.getItem('forest_session_logs');
      const storedTotalTime = localStorage.getItem('forest_total_time');
      const storedTotalCount = localStorage.getItem('forest_total_count');
      const storedApples = localStorage.getItem('forest_total_apples');
      const storedUnlocked = localStorage.getItem('forest_unlocked_trees');

      if (storedTrees) setPlantedTrees(JSON.parse(storedTrees));
      if (storedLogs) setSessionLogs(JSON.parse(storedLogs));
      if (storedTotalTime) setTotalSecondsSpent(parseInt(storedTotalTime, 10) || 0);
      if (storedTotalCount) setTotalTreesPlantedCount(parseInt(storedTotalCount, 10) || 0);
      if (storedApples) setTotalApplesCount(parseInt(storedApples, 10) || 0);
      if (storedUnlocked) {
        setUnlockedTreeTypes(JSON.parse(storedUnlocked));
      } else {
        setUnlockedTreeTypes(['pine', 'sakura']);
      }
    } catch (e) {
      console.error('Failed to load forest state from localStorage:', e);
    }
  }, []);

  // Save states helper
  const saveStateToLocalStorage = (
    updatedTrees: PlantedTree[],
    updatedLogs: SessionLog[],
    updatedTime: number,
    updatedCount: number,
    updatedApples: number,
    updatedUnlocked?: TreeType[]
  ) => {
    try {
      localStorage.setItem('forest_planted_trees', JSON.stringify(updatedTrees));
      localStorage.setItem('forest_session_logs', JSON.stringify(updatedLogs));
      localStorage.setItem('forest_total_time', updatedTime.toString());
      localStorage.setItem('forest_total_count', updatedCount.toString());
      localStorage.setItem('forest_total_apples', updatedApples.toString());
      if (updatedUnlocked) {
        localStorage.setItem('forest_unlocked_trees', JSON.stringify(updatedUnlocked));
      }
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
  };

  // Sound control side effects
  useEffect(() => {
    if (isTimerActive && isAmbientSoundOn) {
      startAmbientSound();
    } else {
      stopAmbientSound();
    }
    return () => {
      stopAmbientSound();
    };
  }, [isTimerActive, isAmbientSoundOn]);

  // Handle the ticking timer
  useEffect(() => {
    if (isTimerActive) {
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerActive]);

  // Audio trigger on reaching target or every extra 30 seconds
  useEffect(() => {
    if (!isTimerActive) return;

    if (elapsed === targetDuration) {
      // Just reached target duration! Play 5-second alert tune at 100% volume
      playAlertTune();
    } else if (elapsed > targetDuration) {
      const extraTime = elapsed - targetDuration;
      if (extraTime > 0 && extraTime % 30 === 0) {
        // Just reached another 30 seconds of overtime! Play 5-second alert tune
        playAlertTune();
      }
    }
  }, [elapsed, targetDuration, isTimerActive]);

  // Determine current growing tree's visual stage based on elapsed seconds
  const getCurrentStage = (sec: number): TreeStage => {
    if (sec < 15) return 'seed';
    if (sec < 30) return 'small';
    if (sec < 60) return 'medium';
    return 'mature';
  };

  const currentStage = getCurrentStage(elapsed);

  // Start Focus Session
  const handleStartSession = () => {
    setElapsed(0);
    setIsTimerActive(true);
  };

  // Stop / Finalize session manually
  const handleStopSession = () => {
    setIsTimerActive(false);
    setShowStopConfirm(false);

    const finalElapsed = elapsed;
    const isCompleted = finalElapsed >= targetDuration;
    let mainTreeStage: TreeStage = 'withered';
    let treesCount = 0;
    let applesEarned = 0;
    let penalized = false;

    const updatedTrees = [...plantedTrees];

    if (!isCompleted) {
      // Early stop! The tree is guaranteed to wither
      mainTreeStage = 'withered';
      
      // 1. Add the withered tree to the forest so they see the dead reminder
      const mainTreeId = Math.random().toString(36).substr(2, 9);
      updatedTrees.push({
        id: mainTreeId,
        type: selectedTreeType,
        stage: 'withered',
        durationSeconds: finalElapsed,
        timestamp: Date.now(),
      });

      // 2. Subtract one healthy (non-withered) tree from the forest as a penalty
      const healthyTreeIndex = updatedTrees.findIndex(t => t.stage !== 'withered' && t.id !== mainTreeId);
      if (healthyTreeIndex !== -1) {
        updatedTrees.splice(healthyTreeIndex, 1);
        penalized = true;
      }

      // Play sad wither sound
      playWitherSound();

      // Log the session
      const newLog: SessionLog = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        durationSeconds: finalElapsed,
        treesPlantedCount: 0,
        treeType: selectedTreeType,
        completed: false,
        extraTimeSeconds: 0,
      };

      const updatedLogs = [newLog, ...sessionLogs];
      const updatedTimeSpent = totalSecondsSpent + finalElapsed;
      const updatedTotalPlantedCount = Math.max(0, totalTreesPlantedCount - (penalized ? 1 : 0));

      // Update States
      setPlantedTrees(updatedTrees);
      setSessionLogs(updatedLogs);
      setTotalSecondsSpent(updatedTimeSpent);
      setTotalTreesPlantedCount(updatedTotalPlantedCount);

      // Save
      saveStateToLocalStorage(updatedTrees, updatedLogs, updatedTimeSpent, updatedTotalPlantedCount, totalApplesCount);

      // Show failure outcome modal
      setLatestSessionResult({
        mainStage: 'withered',
        bonusCount: 0,
        totalDuration: finalElapsed,
        failed: true,
        penalized,
      });
      setShowCelebration(true);
    } else {
      // Success!
      if (finalElapsed < 15) {
        mainTreeStage = 'small'; // If they set a small timer like 10s and finished, they get a small tree!
        treesCount = 1;
      } else if (finalElapsed < 30) {
        mainTreeStage = 'small';
        treesCount = 1;
      } else if (finalElapsed < 60) {
        mainTreeStage = 'medium';
        treesCount = 1;
      } else {
        mainTreeStage = 'mature';
        treesCount = 1;
      }

      // Apples earned from overtime (1 apple per extra 30 seconds)
      if (finalElapsed >= 15 && finalElapsed > targetDuration) {
        const overtime = finalElapsed - targetDuration;
        applesEarned = Math.floor(overtime / 30);
      }

      // Add the main successfully grown tree
      const mainTreeId = Math.random().toString(36).substr(2, 9);
      updatedTrees.push({
        id: mainTreeId,
        type: selectedTreeType,
        stage: mainTreeStage,
        durationSeconds: finalElapsed,
        timestamp: Date.now(),
      });

      // Log the session
      const newLog: SessionLog = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        durationSeconds: finalElapsed,
        treesPlantedCount: treesCount,
        treeType: selectedTreeType,
        completed: true,
        extraTimeSeconds: finalElapsed > targetDuration ? finalElapsed - targetDuration : 0,
      };

      const updatedLogs = [newLog, ...sessionLogs];
      const updatedTimeSpent = totalSecondsSpent + finalElapsed;
      const updatedTotalPlantedCount = totalTreesPlantedCount + treesCount;
      const updatedTotalApplesCount = totalApplesCount + applesEarned;

      // Update States
      setPlantedTrees(updatedTrees);
      setSessionLogs(updatedLogs);
      setTotalSecondsSpent(updatedTimeSpent);
      setTotalTreesPlantedCount(updatedTotalPlantedCount);
      setTotalApplesCount(updatedTotalApplesCount);

      // Save
      saveStateToLocalStorage(updatedTrees, updatedLogs, updatedTimeSpent, updatedTotalPlantedCount, updatedTotalApplesCount);

      // Show celebration outcome modal
      setLatestSessionResult({
        mainStage: mainTreeStage,
        bonusCount: applesEarned,
        totalDuration: finalElapsed,
        failed: false,
      });
      setShowCelebration(true);
    }

    // Reset timer
    setElapsed(0);
  };

  // Reset/Clear all logs and forest clearing
  const handleClearHistory = () => {
    setPlantedTrees([]);
    setSessionLogs([]);
    setTotalSecondsSpent(0);
    setTotalTreesPlantedCount(0);
    setTotalApplesCount(0);
    setUnlockedTreeTypes(['pine', 'sakura']);
    setSelectedTreeType('pine');
    localStorage.removeItem('forest_planted_trees');
    localStorage.removeItem('forest_session_logs');
    localStorage.removeItem('forest_total_time');
    localStorage.removeItem('forest_total_count');
    localStorage.removeItem('forest_total_apples');
    localStorage.removeItem('forest_unlocked_trees');
  };

  // Unlock new tree species using earned apples
  const handleUnlockTree = (type: TreeType, cost: number) => {
    if (totalApplesCount >= cost && !unlockedTreeTypes.includes(type)) {
      const updatedApples = totalApplesCount - cost;
      const updatedUnlocked = [...unlockedTreeTypes, type];
      setTotalApplesCount(updatedApples);
      setUnlockedTreeTypes(updatedUnlocked);
      setSelectedTreeType(type);
      playUnlockSound();
      saveStateToLocalStorage(plantedTrees, sessionLogs, totalSecondsSpent, totalTreesPlantedCount, updatedApples, updatedUnlocked);
    }
  };

  // Synchronize target duration when mode switches
  useEffect(() => {
    if (isTimerActive) return;
    if (isSecondsMode) {
      setTargetDuration(30);
    } else {
      setTargetDuration(25 * 60);
    }
    setElapsed(0);
  }, [isSecondsMode, isTimerActive]);

  // Pointer dragging circular dial calculation
  const updateDurationFromEvent = (clientX: number, clientY: number, container: HTMLElement | SVGElement) => {
    const rect = container.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;

    const angle = Math.atan2(dy, dx);
    let angleFromTop = angle + Math.PI / 2;
    if (angleFromTop < 0) {
      angleFromTop += 2 * Math.PI;
    }

    const fraction = angleFromTop / (2 * Math.PI);

    let finalVal = 0;
    if (isSecondsMode) {
      // 10s to 120s (range of 110s), step of 5s
      const rawSec = 10 + fraction * 110;
      const snappedSec = Math.round(rawSec / 5) * 5;
      finalVal = Math.max(10, Math.min(120, snappedSec));
    } else {
      // 5m to 120m (range of 115m), step of 5m
      const rawMin = 5 + fraction * 115;
      const snappedMin = Math.round(rawMin / 5) * 5;
      finalVal = Math.max(5, Math.min(120, snappedMin)) * 60;
    }

    if (finalVal !== targetDuration) {
      setTargetDuration(finalVal);
      playTickSound();
    }
    setElapsed(0);
  };

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (isTimerActive) return;
    setIsDragging(true);
    updateDurationFromEvent(e.clientX, e.clientY, e.currentTarget);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {
      // fallback
    }
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!isDragging || isTimerActive) return;
    updateDurationFromEvent(e.clientX, e.clientY, e.currentTarget);
  };

  const handlePointerUp = (e: PointerEvent<SVGSVGElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (err) {
      // fallback
    }
  };

  const formatMMSS = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculations for dynamic ring offset
  const isOvertime = elapsed > targetDuration;
  const mainTimeLeft = Math.max(0, targetDuration - elapsed);
  const extraTimeElapsed = isOvertime ? elapsed - targetDuration : 0;
  
  const maxDuration = isSecondsMode ? 120 : 7200;
  const progressPercent = isTimerActive
    ? (isOvertime
      ? 100
      : targetDuration > 0
      ? (elapsed / targetDuration) * 100
      : 0)
    : (targetDuration / maxDuration) * 100;

  const strokeDashoffset = 282.7 - (282.7 * progressPercent) / 100;

  // Angle calculations for the drag handle knob
  const currentAnglePercent = isTimerActive
    ? (isOvertime ? 1.0 : (elapsed / targetDuration))
    : (targetDuration / maxDuration);
  
  const knobAngle = (currentAnglePercent * 2 * Math.PI) - Math.PI / 2;
  const knobX = 50 + 45 * Math.cos(knobAngle);
  const knobY = 50 + 45 * Math.sin(knobAngle);

  // Get active range timestamps for synchronization
  const currentRange = useMemo(() => {
    const nowMs = Date.now();
    if (historyFilter === 'today') {
      return getTodayRange(nowMs);
    } else if (historyFilter === 'weeks') {
      return getCurrentWeekRange(nowMs);
    } else if (historyFilter === 'months') {
      const currentMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      const key = selectedMonthKey || currentMonthKey;
      return getMonthRange(key);
    } else {
      const currentYearKey = String(new Date().getFullYear());
      const key = selectedYearKey || currentYearKey;
      return getYearRange(key);
    }
  }, [historyFilter, selectedMonthKey, selectedYearKey]);

  // Filter the trees displayed in the forest view based on active range!
  const filteredTreesForForest = useMemo(() => {
    return plantedTrees.filter(
      (tree) => tree.timestamp >= currentRange.startMs && tree.timestamp < currentRange.endMs
    );
  }, [plantedTrees, currentRange]);

  // Period label for the ForestGrid title
  const periodLabelForForest = useMemo(() => {
    if (historyFilter === 'today') return 'Today';
    if (historyFilter === 'weeks') return 'This Week';
    if (historyFilter === 'months') {
      const currentMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      const key = selectedMonthKey || currentMonthKey;
      return formatMonthKeyToReadable(key);
    }
    const currentYearKey = String(new Date().getFullYear());
    return `${selectedYearKey || currentYearKey}`;
  }, [historyFilter, selectedMonthKey, selectedYearKey]);

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text font-sans flex flex-col items-center sm:py-6 sm:px-4 selection:bg-natural-light selection:text-natural-primary">
      
      {/* Outer Mobile Shell Simulator: Native full-screen on mobile, phone-shaped on desktop */}
      <div className="w-full max-w-md bg-white sm:rounded-[32px] sm:border border-natural-border sm:shadow-lg overflow-hidden flex flex-col min-h-screen sm:min-h-[85vh]">
        
        {/* App Title Bar / Header */}
        <header className="px-5 py-4 bg-white border-b border-natural-border flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <Trees className="w-5 h-5 text-natural-primary" />
              <h1 className="text-xl font-serif font-bold text-natural-primary leading-none">Forest Focus</h1>
            </div>
            <p className="text-[10px] text-natural-muted uppercase tracking-widest font-semibold mt-1">Your Personal Sanctuary</p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              id="sound-toggle-btn"
              onClick={() => setIsAmbientSoundOn(!isAmbientSoundOn)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isAmbientSoundOn
                  ? 'bg-natural-light border-natural-border text-natural-primary'
                  : 'bg-white border-natural-border text-natural-muted hover:text-natural-primary hover:border-natural-muted'
              }`}
              title={isAmbientSoundOn ? "Turn off ambient focus sounds" : "Turn on ambient focus rain"}
            >
              {isAmbientSoundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            
            <button
              id="info-modal-btn"
              onClick={() => setIsInfoModalOpen(true)}
              className="p-2 rounded-xl border border-natural-border bg-white text-natural-muted hover:text-natural-primary hover:border-natural-muted transition-all cursor-pointer"
              title="How it works"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Mobile Body */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5 max-h-[calc(100vh-68px)] sm:max-h-[82vh] bg-natural-soft/30">
          
          {/* Top Dashboard Component */}
          <Dashboard totalSeconds={totalSecondsSpent} totalTrees={totalTreesPlantedCount} totalApples={totalApplesCount} />

          {/* Core Interactive Stage Area */}
          <main className="w-full bg-white rounded-2xl p-5 border border-natural-border shadow-sm flex flex-col items-center gap-4 relative">
            
            {/* Ambient Ambient sound badge if active */}
            {isTimerActive && isAmbientSoundOn && (
              <span className="absolute top-3 right-3 text-[9px] bg-natural-light text-natural-primary font-mono font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse border border-natural-border/50">
                <span className="w-1.5 h-1.5 bg-natural-primary rounded-full inline-block" />
                Rain playing
              </span>
            )}

            {/* Mode Selector Toggle: Sandbox (Seconds) vs Sanctuary (Minutes) */}
            {!isTimerActive && (
              <div className="flex items-center gap-1 bg-natural-light/80 p-1 rounded-xl border border-natural-border self-center shadow-inner mb-2 animate-fade-in">
                <button
                  onClick={() => setIsSecondsMode(true)}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                    isSecondsMode
                      ? 'bg-natural-primary text-white shadow-sm'
                      : 'text-natural-muted hover:text-natural-primary'
                  }`}
                >
                  Sandbox (Seconds)
                </button>
                <button
                  onClick={() => setIsSecondsMode(false)}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                    !isSecondsMode
                      ? 'bg-natural-primary text-white shadow-sm'
                      : 'text-natural-muted hover:text-natural-primary'
                  }`}
                >
                  Sanctuary (Minutes)
                </button>
              </div>
            )}

            {/* Large Circle Timer representation */}
            <div className="relative w-48 h-48 flex items-center justify-center select-none">
              {/* Dynamic Progress Ring (SVG) */}
              <svg
                className={`absolute w-full h-full transform -rotate-90 overflow-visible ${
                  isTimerActive ? '' : 'cursor-grab active:cursor-grabbing touch-none'
                }`}
                viewBox="0 0 100 100"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
              >
                {/* Track circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#F0F0E8"
                  strokeWidth="3.5"
                />
                {/* Active progress circle */}
                <motion.circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke={isOvertime ? '#8A8A70' : '#5A5A40'}
                  strokeWidth="4"
                  strokeDasharray="282.7"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  animate={{ strokeDashoffset }}
                  transition={isDragging ? { duration: 0 } : { ease: 'easeOut', duration: 0.5 }}
                />
                {/* Interactive Drag Handle Knob */}
                {!isTimerActive && (
                  <circle
                    cx={knobX}
                    cy={knobY}
                    r="4"
                    fill="#FFFFFF"
                    stroke="#5A5A40"
                    strokeWidth="2.5"
                    className="shadow-md"
                  />
                )}
              </svg>

              {/* Central Animated Growing Tree Graphic */}
              <div className="absolute inset-0 flex items-center justify-center overflow-visible z-10 pointer-events-none scale-105">
                {isOvertime ? (
                  <RedAppleSVG apples={Math.floor(extraTimeElapsed / 30)} />
                ) : (
                  <AnimatedTree type={selectedTreeType} stage={currentStage} size="lg" />
                )}
              </div>

              {/* Glowing ring effects for overtime */}
              {isOvertime && (
                <div className="absolute inset-0 rounded-full border border-red-500/20 animate-ping opacity-60 pointer-events-none" />
              )}
            </div>

            {/* Digital Timer Clock Display and Status */}
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="text-[10px] font-bold tracking-widest text-natural-muted uppercase">
                {isTimerActive ? (isOvertime ? 'Overtime (Extra Focus)' : 'Focus Session') : 'Ready to Plant'}
              </span>

              <h3 className="text-3xl font-bold font-mono tracking-tight text-natural-text">
                {isOvertime ? `+${formatMMSS(extraTimeElapsed)}` : formatMMSS(mainTimeLeft)}
              </h3>

              {isTimerActive && (
                <p className="text-xs text-natural-muted max-w-[200px] mt-0.5 leading-tight">
                  {isOvertime
                    ? 'Excellent job! You are accumulating extra time and earning extra apples! 🍎'
                    : `Growing a ${TREE_DEFINITIONS[selectedTreeType].name}... Keep focusing!`}
                </p>
              )}
            </div>

            {/* Drag guide description (Hidden during active session to preserve concentration) */}
            {!isTimerActive && (
              <div className="w-full flex flex-col items-center gap-1.5 border-t border-natural-border pt-4 mt-2 animate-fade-in">
                <span className="text-[10px] font-bold text-natural-muted uppercase tracking-wider">
                  Drag Dial to Adjust Time
                </span>
                <p className="text-[10px] text-natural-muted text-center max-w-[220px] leading-relaxed">
                  {isSecondsMode
                    ? "Rotate the circular progress ring clockwise to set your target time between 10 seconds and 2 minutes."
                    : "Rotate the circular progress ring clockwise to set your target time between 5 minutes and 2 hours."}
                </p>
              </div>
            )}

            {/* Action control button */}
            <div className="w-full mt-1.5 flex justify-center">
              {!isTimerActive ? (
                <button
                  id="start-focus-btn"
                  onClick={handleStartSession}
                  className="w-full py-3 bg-natural-primary hover:bg-natural-primary/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow hover:shadow-md transition-all cursor-pointer text-sm tracking-wide"
                >
                  <Play className="w-4 h-4 fill-current text-white" />
                  Begin Focus Session
                </button>
              ) : (
                <button
                  id="stop-focus-btn"
                  onClick={() => setShowStopConfirm(true)}
                  className={`w-full py-3 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow hover:shadow-md transition-all cursor-pointer text-sm tracking-wide ${
                    elapsed < targetDuration
                      ? 'bg-amber-700 hover:bg-amber-850'
                      : 'bg-natural-primary hover:bg-natural-primary/90'
                  }`}
                >
                  <Square className="w-4 h-4 fill-current text-white" />
                  {elapsed < targetDuration ? 'Give Up & Wither' : 'Complete & Collect'}
                </button>
              )}
            </div>
          </main>

          {/* Customizer Panel */}
          <TreeCustomizer
            selectedType={selectedTreeType}
            onSelectType={setSelectedTreeType}
            unlockedTypes={unlockedTreeTypes}
            totalApples={totalApplesCount}
            onUnlockType={handleUnlockTree}
            disabled={isTimerActive}
          />

          {/* Planted Forest Grid */}
          <ForestGrid
            trees={filteredTreesForForest}
            onSelectTree={setSelectedPlantedTree}
            periodLabel={periodLabelForForest}
          />

          {/* Previous History Section */}
          <HistoryLog
            logs={sessionLogs}
            onClearHistory={handleClearHistory}
            activeFilter={historyFilter}
            onFilterChange={setHistoryFilter}
            selectedMonthKey={selectedMonthKey}
            onMonthKeyChange={setSelectedMonthKey}
            selectedYearKey={selectedYearKey}
            onYearKeyChange={setSelectedYearKey}
          />

        </div>

        {/* Simple Footer metadata */}
        <footer className="py-4 bg-white text-center border-t border-natural-border text-[10px] text-natural-muted font-mono uppercase tracking-wider">
          Focus Forest Companion Prototype • 2026
        </footer>
      </div>

      {/* MODAL 1: Info & How it Works */}
      <AnimatePresence>
        {isInfoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full border border-natural-border shadow-2xl relative"
            >
              <button
                id="close-info-btn"
                onClick={() => setIsInfoModalOpen(false)}
                className="absolute top-3 right-3 text-natural-muted hover:text-natural-primary p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <Trees className="w-5 h-5 text-natural-primary" />
                <h4 className="text-lg font-serif font-bold text-natural-primary">Growth Rules & Guide</h4>
              </div>

              <div className="space-y-3.5 text-xs text-natural-text leading-relaxed">
                <p>
                  Forest Focus is a minimalist focus sanctuary that transforms structured focus sessions into stunning, customizable digital trees.
                </p>

                <div className="bg-natural-soft p-3 rounded-xl border border-natural-border space-y-2">
                  <span className="font-bold text-natural-primary block font-serif">Growth Milestones:</span>
                  <ul className="list-disc pl-4 space-y-1 text-natural-text">
                    <li><strong>&lt; 15s elapsed:</strong> Sprout / Seed. Giving up now withers the tree.</li>
                    <li><strong>15s elapsed:</strong> Grows to a <strong>Small Tree</strong>.</li>
                    <li><strong>30s elapsed:</strong> Grows to a <strong>Medium Tree</strong>.</li>
                    <li><strong>60s elapsed:</strong> Grows to a fully <strong>Matured Tree</strong>.</li>
                  </ul>
                </div>

                <div className="bg-red-50/55 p-3 rounded-xl border border-red-100 space-y-1">
                  <span className="font-bold text-red-800 flex items-center gap-1 font-serif">
                    <span>🍎</span>
                    Bonus Overtime & Apple Rewards
                  </span>
                  <p className="text-[11px] text-red-700/90">
                    Once you hit your target timer, keep focusing! For every <strong>extra 30 seconds</strong> you continue, you earn a sweet <strong>Apple</strong> 🍎 as a reward for your intense dedication!
                  </p>
                </div>
              </div>

              <button
                id="confirm-info-btn"
                onClick={() => setIsInfoModalOpen(false)}
                className="w-full mt-4 py-2.5 bg-natural-primary hover:bg-natural-primary/95 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Got it, let's focus!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: Planted Tree Detail View */}
      <AnimatePresence>
        {selectedPlantedTree && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-5 max-w-sm w-full border border-natural-border shadow-2xl relative flex flex-col items-center"
            >
              <button
                id="close-detail-btn"
                onClick={() => setSelectedPlantedTree(null)}
                className="absolute top-3 right-3 text-natural-muted hover:text-natural-primary p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-28 h-28 flex items-center justify-center mb-3">
                <AnimatedTree
                  type={selectedPlantedTree.type}
                  stage={selectedPlantedTree.stage}
                  animate={true}
                  size="lg"
                  colorOverride={selectedPlantedTree.colorOverride}
                />
              </div>

              <span className="text-[10px] font-bold text-natural-primary bg-natural-light/60 px-2.5 py-0.5 rounded-full border border-natural-border uppercase tracking-widest mb-1.5">
                {selectedPlantedTree.stage} species
              </span>

              <h4 className="text-xl font-serif font-bold text-natural-primary mb-1">
                {TREE_DEFINITIONS[selectedPlantedTree.type].name}
              </h4>

              <div className="text-center text-xs text-natural-text mb-4 max-w-[240px] leading-relaxed">
                <p className="font-semibold text-natural-text">
                  Total Focus: {Math.floor(selectedPlantedTree.durationSeconds / 60)}m {selectedPlantedTree.durationSeconds % 60}s
                </p>
                <p className="text-[10px] text-natural-muted mt-1 font-mono">
                  Planted on {new Date(selectedPlantedTree.timestamp).toLocaleString()}
                </p>
              </div>

              <div className="w-full bg-natural-soft p-3 rounded-xl border border-natural-border text-center text-xs italic text-natural-text">
                "{TREE_DEFINITIONS[selectedPlantedTree.type].description}"
              </div>

              <button
                id="close-detail-confirm-btn"
                onClick={() => setSelectedPlantedTree(null)}
                className="w-full mt-4 py-2.5 bg-natural-primary hover:bg-natural-primary/95 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Return to sanctuary
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: Celebration/Outcome Pop-up */}
      <AnimatePresence>
        {showCelebration && latestSessionResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className={`bg-white rounded-2xl p-6 max-w-sm w-full border shadow-2xl relative flex flex-col items-center text-center ${
                latestSessionResult.failed ? 'border-red-200' : 'border-natural-border'
              }`}
            >
              {/* Magical celebration sparkles backdrop (success only) */}
              {!latestSessionResult.failed && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl opacity-20">
                  <div className="absolute top-10 left-10 w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
                  <div className="absolute top-20 right-10 w-3 h-3 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }} />
                  <div className="absolute bottom-16 left-16 w-2.5 h-2.5 bg-teal-400 rounded-full animate-ping" style={{ animationDelay: '0.8s' }} />
                </div>
              )}

              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 border shadow-inner ${
                latestSessionResult.failed ? 'bg-red-50 border-red-100' : 'bg-natural-light border-natural-border'
              }`}>
                {latestSessionResult.failed ? (
                  <AlertTriangle className="w-10 h-10 text-red-600" />
                ) : (
                  <Award className="w-10 h-10 text-natural-primary" />
                )}
              </div>

              <span className={`text-[10px] font-bold tracking-widest uppercase mb-1 ${
                latestSessionResult.failed ? 'text-red-700' : 'text-natural-primary'
              }`}>
                {latestSessionResult.failed ? 'Focus Abandoned' : 'Harvest Successful'}
              </span>

              <h4 className={`text-xl font-serif font-bold mb-2 ${
                latestSessionResult.failed ? 'text-red-900' : 'text-natural-primary'
              }`}>
                {latestSessionResult.failed ? 'Your Tree Withered! 🥀' : 'New Tree Grown!'}
              </h4>

              <div className="w-24 h-24 my-1">
                <AnimatedTree type={selectedTreeType} stage={latestSessionResult.mainStage} size="md" />
              </div>

              <div className="space-y-2 mt-2 mb-4">
                {latestSessionResult.failed ? (
                  <p className="text-xs text-stone-600 max-w-[240px] leading-relaxed">
                    You stopped your timer early! Your focus was broken and your tree withered.
                    {latestSessionResult.penalized ? (
                      <span className="block mt-2 font-bold text-red-700 bg-red-50 p-2 rounded-xl border border-red-100">
                        😢 Penalty: 1 healthy tree was subtracted from your forest!
                      </span>
                    ) : (
                      <span className="block mt-2 text-stone-500 italic">
                        No healthy trees left to lose, but your sanctuary feels empty.
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="text-xs text-natural-text max-w-[240px] leading-relaxed">
                    Congratulations! You focused intensely for{' '}
                    <strong className="text-natural-primary font-bold">
                      {Math.floor(latestSessionResult.totalDuration / 60)}m {latestSessionResult.totalDuration % 60}s
                    </strong>{' '}
                    and successfully rooted a beautiful{' '}
                    <span className="text-natural-primary font-bold">
                      {TREE_DEFINITIONS[selectedTreeType].name}
                    </span>.
                  </p>
                )}

                {latestSessionResult.bonusCount > 0 && !latestSessionResult.failed && (
                  <div className="bg-red-50 border border-red-100 p-2.5 rounded-xl flex items-center justify-center gap-1.5 animate-bounce">
                    <span>🍎</span>
                    <span className="text-xs font-bold text-red-700 leading-none">
                      Earned +{latestSessionResult.bonusCount} Apple{latestSessionResult.bonusCount > 1 ? 's' : ''} for overtime!
                    </span>
                  </div>
                )}
              </div>

              <button
                id="close-celebration-btn"
                onClick={() => {
                  setShowCelebration(false);
                  setLatestSessionResult(null);
                }}
                className={`w-full py-3 text-white font-bold rounded-xl text-xs shadow hover:shadow-md transition-all cursor-pointer ${
                  latestSessionResult.failed
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-natural-primary hover:bg-natural-primary/95'
                }`}
              >
                {latestSessionResult.failed ? "I'll do better next time!" : 'Awesome, check my sanctuary!'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 4: Stop Confirmation View */}
      <AnimatePresence>
        {showStopConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full border border-natural-border shadow-2xl relative flex flex-col items-center text-center"
            >
              <button
                id="close-stop-confirm-btn"
                onClick={() => setShowStopConfirm(false)}
                className="absolute top-3 right-3 text-natural-muted hover:text-natural-primary p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mb-4 border border-amber-100 shadow-inner">
                <AlertTriangle className="w-8 h-8 text-amber-600" />
              </div>

              <h4 className="text-xl font-serif font-bold text-natural-primary mb-2">
                {elapsed < targetDuration ? 'Abandon Focus?' : 'Harvest & Collect?'}
              </h4>

              <p className="text-xs text-natural-text mb-6 max-w-[260px] leading-relaxed">
                {elapsed < targetDuration
                  ? "If you stop now, your tree will wither and die! Are you sure you want to give up on this focus session?"
                  : "Are you ready to complete your session and harvest your fully grown tree? You can also stay in overtime to earn sweet apples 🍎!"}
              </p>

              <div className="flex flex-col gap-2 w-full">
                <button
                  id="confirm-stop-btn"
                  onClick={handleStopSession}
                  className={`w-full py-2.5 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer ${
                    elapsed < targetDuration
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-natural-primary hover:bg-natural-primary/95'
                  }`}
                >
                  {elapsed < targetDuration ? 'Yes, Wither Tree' : 'Yes, Harvest & Collect'}
                </button>
                <button
                  id="cancel-stop-btn"
                  onClick={() => setShowStopConfirm(false)}
                  className="w-full py-2.5 bg-natural-light/60 hover:bg-natural-light text-natural-primary font-bold rounded-xl text-xs border border-natural-border transition-colors cursor-pointer"
                >
                  Keep Focusing
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
