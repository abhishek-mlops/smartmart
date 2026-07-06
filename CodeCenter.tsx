import React, { useState } from 'react';
import { JAVA_CODES } from '../data/slides-data';
import { Copy, Check, FileCode2, Terminal, Code2, AlertCircle } from 'lucide-react';

export default function CodeCenter() {
  const [activeTab, setActiveTab] = useState<'temperature' | 'guessing' | 'contacts' | 'sudoku'>('temperature');
  const [copied, setCopied] = useState(false);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentCode = JAVA_CODES[activeTab];
  const currentFilename = activeTab === 'temperature' 
    ? 'TemperatureConverter.java' 
    : activeTab === 'guessing'
      ? 'NumberGuessingGame.java'
      : activeTab === 'contacts'
        ? 'ContactManager.java'
        : 'SudokuSolver.java';

  const descriptions = {
    temperature: 'A standard console formula calculator converting Celsius, Fahrenheit, and Kelvin scales. Features robust regex matching and NumberFormatException safety guards.',
    guessing: 'Leverages java.util.Random to generate secret integers. Employs conditional control flows to provide hints (Too High/Low) inside a bounded attempts count loop.',
    contacts: 'Models contact cards as an Object-Oriented class. Harnesses the resizing capabilities of java.util.ArrayList for dynamic record updates and lookup queries.',
    sudoku: 'An elegant recursive backtracking depth-first search (DFS) algorithm solving complex Sudoku puzzles. Restores cellular values to 0 dynamically if collisions occur downstream.'
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[550px] items-stretch">
      {/* Sidebar selection */}
      <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-4 space-y-1">
        <div className="px-3 py-2 text-xs font-sans font-bold text-slate-400 uppercase tracking-wider">Java Code Files</div>
        
        <button
          onClick={() => { setActiveTab('temperature'); setCopied(false); }}
          className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'temperature'
              ? 'bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
          id="code-tab-temp"
        >
          <FileCode2 className="w-4 h-4 text-emerald-600" />
          <span>TemperatureConverter.java</span>
        </button>

        <button
          onClick={() => { setActiveTab('guessing'); setCopied(false); }}
          className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'guessing'
              ? 'bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
          id="code-tab-guess"
        >
          <FileCode2 className="w-4 h-4 text-emerald-600" />
          <span>NumberGuessingGame.java</span>
        </button>

        <button
          onClick={() => { setActiveTab('contacts'); setCopied(false); }}
          className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'contacts'
              ? 'bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
          id="code-tab-contacts"
        >
          <FileCode2 className="w-4 h-4 text-emerald-600" />
          <span>ContactManager.java</span>
        </button>

        <button
          onClick={() => { setActiveTab('sudoku'); setCopied(false); }}
          className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'sudoku'
              ? 'bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
          id="code-tab-sudoku"
        >
          <FileCode2 className="w-4 h-4 text-emerald-600" />
          <span>SudokuSolver.java</span>
        </button>

        <div className="pt-6 px-3">
          <div className="p-3 bg-slate-100 rounded-lg border border-slate-200">
            <h5 className="text-[10px] uppercase font-sans font-bold text-slate-500 flex items-center gap-1.5 mb-1">
              <Code2 className="w-3.5 h-3.5 text-slate-400" /> OOP Paradigm
            </h5>
            <p className="text-[10px] font-sans text-slate-400 leading-normal">
              Compiled using standard Java JDK LTS libraries. Strict access modifiers utilized to ensure pristine enterprise encapsulation.
            </p>
          </div>
        </div>
      </div>

      {/* Editor Viewer Panel */}
      <div className="flex-1 flex flex-col bg-slate-950">
        {/* Code Bar Header */}
        <div className="flex justify-between items-center bg-slate-900 px-5 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
            <Terminal className="w-4 h-4 text-slate-400" />
            <span>src/{currentFilename}</span>
          </div>
          <button
            onClick={() => handleCopy(currentCode)}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded text-xs font-semibold font-mono flex items-center gap-1.5 transition cursor-pointer"
            id="copy-code-btn"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Code
              </>
            )}
          </button>
        </div>

        {/* Dynamic Description Box */}
        <div className="bg-slate-900/40 px-5 py-2.5 border-b border-slate-800/80 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs font-sans text-slate-400 leading-relaxed">
            <strong>Architecture Details:</strong> {descriptions[activeTab]}
          </p>
        </div>

        {/* Text Code block */}
        <div className="flex-1 p-5 overflow-auto max-h-[500px]">
          <pre className="font-mono text-xs text-emerald-400/90 leading-relaxed overflow-x-auto select-text">
            <code>{currentCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
