import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ChevronRight, RotateCcw, Info, CheckCircle2, XCircle, Zap, ShieldCheck } from 'lucide-react';

// Default preloaded grids
const PUZZLES = {
  easy: [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
  ],
  hard: [
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 3, 0, 8, 5],
    [0, 0, 1, 0, 2, 0, 0, 0, 0],
    [0, 0, 0, 5, 0, 7, 0, 0, 0],
    [0, 0, 4, 0, 0, 0, 1, 0, 0],
    [0, 9, 0, 0, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 7, 3],
    [0, 0, 2, 0, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 4, 0, 0, 0, 9]
  ],
  unsolvable: [
    // Two 5s in the first box to make it mathematically unsolvable
    [5, 5, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
  ]
};

export default function SudokuVisualizer() {
  const [board, setBoard] = useState<number[][]>(() => JSON.parse(JSON.stringify(PUZZLES.easy)));
  const [clues, setClues] = useState<boolean[][]>(() => 
    PUZZLES.easy.map(row => row.map(cell => cell !== 0))
  );

  // Solving Status Metrics
  const [solveState, setSolveState] = useState<'idle' | 'running' | 'paused' | 'solved' | 'failed'>('idle');
  const [activeCell, setActiveCell] = useState<{ r: number; c: number } | null>(null);
  const [activeStatus, setActiveStatus] = useState<'try' | 'backtrack' | 'success' | 'collision' | ''>('');
  
  // Backtracking Statistics
  const [recursiveCalls, setRecursiveCalls] = useState(0);
  const [backtracks, setBacktracks] = useState(0);
  const [solveSpeed, setSolveSpeed] = useState(50); // ms delay

  // State Generator Reference for iterative solving
  const generatorRef = useRef<Generator<any, boolean, any> | null>(null);
  const timerRef = useRef<any>(null);

  // Cleanup solver timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const loadPuzzle = (type: 'easy' | 'hard' | 'unsolvable') => {
    stopSolver();
    const target = PUZZLES[type];
    setBoard(JSON.parse(JSON.stringify(target)));
    setClues(target.map(row => row.map(cell => cell !== 0)));
    setActiveCell(null);
    setActiveStatus('');
    setRecursiveCalls(0);
    setBacktracks(0);
    setSolveState('idle');
  };

  // Helper validation checks
  const isValid = (grid: number[][], row: number, col: number, num: number): boolean => {
    // Check row
    for (let i = 0; i < 9; i++) {
      if (i !== col && grid[row][i] === num) return false;
    }
    // Check column
    for (let i = 0; i < 9; i++) {
      if (i !== row && grid[i][col] === num) return false;
    }
    // Check 3x3 box
    const startRow = row - (row % 3);
    const startCol = col - (col % 3);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const currR = startRow + r;
        const currC = startCol + c;
        if ((currR !== row || currC !== col) && grid[currR][currC] === num) {
          return false;
        }
      }
    }
    return true;
  };

  // Generator Function for Visual Steps
  function* solveGenerator(grid: number[][]): Generator<{
    grid: number[][];
    r: number;
    c: number;
    status: 'try' | 'backtrack' | 'success' | 'collision';
    calls: number;
    backtracks: number;
  }, boolean> {
    let callsCount = 0;
    let backtrackCount = 0;

    function* solveHelper(g: number[][]): Generator<any, boolean> {
      callsCount++;
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (g[row][col] === 0) {
            for (let num = 1; num <= 9; num++) {
              g[row][col] = num;
              
              if (isValid(g, row, col, num)) {
                yield { grid: JSON.parse(JSON.stringify(g)), r: row, c: col, status: 'try', calls: callsCount, backtracks: backtrackCount };
                
                const result = yield* solveHelper(g);
                if (result) return true;
              } else {
                yield { grid: JSON.parse(JSON.stringify(g)), r: row, c: col, status: 'collision', calls: callsCount, backtracks: backtrackCount };
              }
              
              g[row][col] = 0; // backtrack
            }
            backtrackCount++;
            yield { grid: JSON.parse(JSON.stringify(g)), r: row, c: col, status: 'backtrack', calls: callsCount, backtracks: backtrackCount };
            return false;
          }
        }
      }
      return true;
    }

    const solved = yield* solveHelper(grid);
    return solved;
  }

  // Trigger one solving step
  const executeStep = () => {
    if (!generatorRef.current) {
      // First initiation
      const initialGrid = JSON.parse(JSON.stringify(board));
      generatorRef.current = solveGenerator(initialGrid);
    }

    const next = generatorRef.current.next();
    if (next.done) {
      const solvedSuccessfully = next.value;
      stopSolver();
      setSolveState(solvedSuccessfully ? 'solved' : 'failed');
      setActiveCell(null);
      setActiveStatus('');
      // Double check full board logic
      return solvedSuccessfully;
    } else {
      const val = next.value;
      setBoard(val.grid);
      setActiveCell({ r: val.r, c: val.c });
      setActiveStatus(val.status);
      setRecursiveCalls(val.calls);
      setBacktracks(val.backtracks);
      return true;
    }
  };

  const startSolver = () => {
    if (solveState === 'solved' || solveState === 'failed') {
      // Reset board to initial puzzle state first
      const loadedPuzzleType = clues[0][0] && clues[0][1] ? 'unsolvable' : (clues[1][7] === true ? 'easy' : 'hard');
      // Look at clues configuration to determine which puzzle to reload
      let pz: 'easy' | 'hard' | 'unsolvable' = 'easy';
      if (clues[0][0] && clues[0][1] && PUZZLES.unsolvable[0][0] === board[0][0] && PUZZLES.unsolvable[0][1] === board[0][1]) {
        pz = 'unsolvable';
      } else if (clues[1][7] && PUZZLES.easy[1][3] === 1) {
        pz = 'easy';
      } else {
        pz = 'hard';
      }
      loadPuzzle(pz);
    }

    setSolveState('running');
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const active = executeStep();
      if (!active) {
        clearInterval(timerRef.current);
      }
    }, solveSpeed);
  };

  const stopSolver = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSolveState('paused');
  };

  const solveInstantly = () => {
    stopSolver();
    const tempGrid = JSON.parse(JSON.stringify(board));
    
    const solveFull = (g: number[][]): boolean => {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (g[r][c] === 0) {
            for (let num = 1; num <= 9; num++) {
              if (isValid(g, r, c, num)) {
                g[r][c] = num;
                if (solveFull(g)) return true;
                g[r][c] = 0;
              }
            }
            return false;
          }
        }
      }
      return true;
    };

    const hasSolution = solveFull(tempGrid);
    if (hasSolution) {
      setBoard(tempGrid);
      setSolveState('solved');
    } else {
      setSolveState('failed');
    }
    setActiveCell(null);
    setActiveStatus('');
  };

  const resetGrid = () => {
    stopSolver();
    generatorRef.current = null;
    // Reload easy by default
    loadPuzzle('easy');
  };

  // Adjust interval speed reactively
  useEffect(() => {
    if (solveState === 'running') {
      startSolver();
    }
  }, [solveSpeed]);

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-8 items-stretch justify-between">
      {/* 9x9 Grid Layout */}
      <div className="flex-1 flex flex-col items-center">
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => loadPuzzle('easy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              clues[1][3] === true && !clues[0][1]
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Easy Puzzle
          </button>
          <button
            onClick={() => loadPuzzle('hard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              clues[1][5] === true && !clues[0][1] && !clues[1][3]
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Hard Puzzle
          </button>
          <button
            onClick={() => loadPuzzle('unsolvable')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              clues[0][0] && clues[0][1]
                ? 'bg-rose-50 text-rose-700 border-rose-300'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Unsolvable (Edge Case)
          </button>
        </div>

        {/* Sudoku Visual Matrix Grid */}
        <div className="relative border-4 border-slate-900 bg-slate-950 p-1.5 rounded-xl shadow-lg w-full max-w-[420px] aspect-square flex flex-col justify-between">
          {board.map((row, rIdx) => (
            <div key={rIdx} className="flex flex-1 justify-between gap-1">
              {row.map((cell, cIdx) => {
                const isClue = clues[rIdx][cIdx];
                const isActive = activeCell?.r === rIdx && activeCell?.c === cIdx;
                
                // Color formatting based on step
                let cellBg = 'bg-slate-900 text-slate-300';
                let cellBorder = 'border-slate-800';

                if (isClue) {
                  cellBg = 'bg-slate-800 text-amber-200 font-bold';
                } else if (isActive) {
                  if (activeStatus === 'try') cellBg = 'bg-blue-600 text-white font-bold animate-pulse';
                  else if (activeStatus === 'collision') cellBg = 'bg-rose-600 text-white font-bold scale-105';
                  else if (activeStatus === 'backtrack') cellBg = 'bg-amber-600 text-white font-bold';
                } else if (cell !== 0) {
                  cellBg = 'bg-slate-800/80 text-emerald-400 font-medium';
                }

                // Add thicker border lines for 3x3 grids
                const rightBorder = (cIdx + 1) % 3 === 0 && cIdx < 8 ? 'mr-1 border-r-2 border-r-slate-600' : '';
                const bottomBorder = (rIdx + 1) % 3 === 0 && rIdx < 8 ? 'mb-1' : '';

                return (
                  <div
                    key={cIdx}
                    className={`flex-1 aspect-square flex items-center justify-center font-mono text-base md:text-lg select-none rounded transition-all duration-100 ${cellBg} ${rightBorder} ${bottomBorder}`}
                  >
                    {cell === 0 ? '' : cell}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Control Panel Sidebar */}
      <div className="w-full lg:w-80 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-6">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <h4 className="font-sans font-bold text-slate-800 text-base">Backtracking Engine</h4>
          </div>

          {/* Solver Status Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 mb-5">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-sans text-slate-500">System Status</span>
              {solveState === 'idle' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">Idle (Ready)</span>
              )}
              {solveState === 'running' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200 animate-pulse">Solving...</span>
              )}
              {solveState === 'paused' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">Paused</span>
              )}
              {solveState === 'solved' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Solved
                </span>
              )}
              {solveState === 'failed' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1">
                  <XCircle className="w-3 h-3" /> Unsolvable
                </span>
              )}
            </div>

            {/* Run-time Stats */}
            <div className="space-y-2 font-mono text-xs text-slate-600">
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                <span>Recursive Frames:</span>
                <span className="font-bold text-slate-800">{recursiveCalls.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                <span>Backtrack Triggers:</span>
                <span className="font-bold text-rose-500">{backtracks.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Active Step:</span>
                <span className="font-bold text-blue-600">
                  {activeCell ? `R${activeCell.r + 1} C${activeCell.c + 1}` : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Speed Selection */}
          <div className="mb-5">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-sans font-medium text-slate-600 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" /> Solver Speed Delay
              </label>
              <span className="text-xs font-mono font-bold text-slate-700">{solveSpeed}ms</span>
            </div>
            <input
              type="range"
              min="1"
              max="400"
              value={solveSpeed}
              onChange={(e) => setSolveSpeed(Number(e.target.value))}
              className="w-full accent-emerald-500"
              id="sudoku-speed-slider"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>Fast (1ms)</span>
              <span>Slow (400ms)</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="space-y-2 pt-4 border-t border-slate-100">
          <div className="flex gap-2">
            {solveState === 'running' ? (
              <button
                onClick={stopSolver}
                className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                id="sudoku-pause-btn"
              >
                <Pause className="w-3.5 h-3.5" /> Pause Solve
              </button>
            ) : (
              <button
                onClick={startSolver}
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                id="sudoku-play-btn"
              >
                <Play className="w-3.5 h-3.5" /> Visually Solve
              </button>
            )}

            <button
              onClick={executeStep}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center transition border border-slate-200"
              title="Step Forward (Single Iteration)"
              id="sudoku-step-btn"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={solveInstantly}
              className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition border border-slate-700 cursor-pointer"
              id="sudoku-instant-btn"
            >
              Solve Instantly (0ms)
            </button>
            <button
              onClick={resetGrid}
              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-semibold flex items-center justify-center transition border border-slate-200 cursor-pointer"
              title="Reset Grid Puzzle"
              id="sudoku-reset-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Educational Note */}
          <div className="p-3 bg-blue-50/50 border border-blue-100/80 rounded-lg flex items-start gap-2 mt-4">
            <Info className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] leading-relaxed text-blue-800 font-sans">
              <strong>Recursive Backtracking:</strong> It acts as a depth-first search on a tree. If a digit checks out, the frame proceeds. If it collides downstream, the stack resolves, resets the cell to 0, and tries the next number.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
