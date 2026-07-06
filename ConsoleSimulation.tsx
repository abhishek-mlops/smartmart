import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Send, RotateCcw, Play, CheckCircle, Smartphone, AlertTriangle } from 'lucide-react';

interface ConsoleSimulationProps {
  type: 'temperature' | 'guessing' | 'contacts';
}

interface SimulatedContact {
  name: string;
  phone: string;
  email: string;
}

export default function ConsoleSimulation({ type }: ConsoleSimulationProps) {
  const [history, setHistory] = useState<string[]>([]);
  const [userInput, setUserInput] = useState('');
  const historyEndRef = useRef<HTMLDivElement | null>(null);

  // States for Temperature Converter
  const [tempStep, setTempStep] = useState(0); // 0: input value, 1: source scale, 2: destination scale
  const [tempVal, setTempVal] = useState(0);
  const [tempSrc, setTempSrc] = useState('');

  // States for Number Guessing Game
  const [targetNum, setTargetNum] = useState(0);
  const [guessAttempts, setGuessAttempts] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);

  // States for Contact Manager
  const [contacts, setContacts] = useState<SimulatedContact[]>([
    { name: 'Alice Smith', phone: '9876543210', email: 'alice@example.com' },
    { name: 'Bob Johnson', phone: '8765432109', email: 'bob@gmail.com' }
  ]);
  const [contactStep, setContactStep] = useState<'menu' | 'add_name' | 'add_phone' | 'add_email' | 'update_index' | 'update_name' | 'update_phone' | 'update_email' | 'delete_index'>('menu');
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [editIndex, setEditIndex] = useState(-1);

  // Initialize game states
  useEffect(() => {
    resetSimulation();
  }, [type]);

  // Scroll to bottom of terminal
  useEffect(() => {
    if (historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history]);

  const resetSimulation = () => {
    setUserInput('');
    if (type === 'temperature') {
      setTempStep(0);
      setHistory([
        '=== Java Temperature Converter v1.0 ===',
        'Built during Prodigy InfoTech Internship',
        'Enforcing standard formula matrices.',
        '',
        'Enter temperature value (or type "exit" to quit):'
      ]);
    } else if (type === 'guessing') {
      const secret = Math.floor(Math.random() * 100) + 1;
      setTargetNum(secret);
      setGuessAttempts(0);
      setIsGameOver(false);
      setHistory([
        '=== Java Number Guessing Game v1.0 ===',
        'Seeded random object initialized dynamically.',
        'I have chosen a secret integer between 1 and 100.',
        'You have 10 attempts to guess it!',
        '',
        'Enter your guess: '
      ]);
    } else if (type === 'contacts') {
      setContactStep('menu');
      setHistory([
        '=== Java Contact Manager v1.0 ===',
        'Collections Framework: ArrayList dynamic storage active.',
        '',
        'Menu:',
        '1. Add Contact',
        '2. View All Contacts',
        '3. Update Contact',
        '4. Delete Contact',
        '5. Exit',
        'Choose option (1-5): '
      ]);
    }
  };

  const printLine = (text: string) => {
    setHistory(prev => [...prev, text]);
  };

  const handleCommandSubmit = (cmdText: string) => {
    const text = cmdText.trim();
    if (!text) return;

    // Log the user input to terminal
    printLine(`> ${text}`);
    setUserInput('');

    if (text.toLowerCase() === 'exit' || text.toLowerCase() === '5') {
      if (type === 'contacts' && text === '5') {
        printLine('Exiting Contact Manager. Memory garbage collector disposed. Goodbye!');
        printLine('');
        printLine('Type "reset" to restart the program.');
        setContactStep('menu');
        return;
      }
      if (type === 'temperature') {
        printLine('Exiting Temperature Converter. Goodbye!');
        printLine('Type "reset" to restart.');
        return;
      }
    }

    if (text.toLowerCase() === 'reset') {
      resetSimulation();
      return;
    }

    // Process based on Active Type
    if (type === 'temperature') {
      processTemperature(text);
    } else if (type === 'guessing') {
      processGuessing(text);
    } else if (type === 'contacts') {
      processContacts(text);
    }
  };

  // Temperature logic
  const processTemperature = (input: string) => {
    if (tempStep === 0) {
      const val = parseFloat(input);
      if (isNaN(val)) {
        printLine('❌ Invalid decimal format. Try again.');
        printLine('Enter temperature value:');
        return;
      }
      setTempVal(val);
      setTempStep(1);
      printLine('Enter source unit (C / F / K):');
    } else if (tempStep === 1) {
      const unit = input.toUpperCase();
      if (unit !== 'C' && unit !== 'F' && unit !== 'K') {
        printLine('❌ Invalid unit selected. Please use C, F, or K.');
        printLine('Enter source unit (C / F / K):');
        return;
      }
      setTempSrc(unit);
      setTempStep(2);
      printLine('Enter destination unit (C / F / K):');
    } else if (tempStep === 2) {
      const destUnit = input.toUpperCase();
      if (destUnit !== 'C' && destUnit !== 'F' && destUnit !== 'K') {
        printLine('❌ Invalid destination unit selected. Please use C, F, or K.');
        printLine('Enter destination unit (C / F / K):');
        return;
      }

      const result = convertTemperatureValue(tempVal, tempSrc, destUnit);
      printLine(`⚡ Calculation complete!`);
      printLine(`Result: ${tempVal}°${tempSrc} = ${result.toFixed(2)}°${destUnit}`);
      printLine('');
      printLine('Enter temperature value (or type "exit" to quit):');
      setTempStep(0);
    }
  };

  const convertTemperatureValue = (val: number, from: string, to: string) => {
    if (from === to) return val;
    let celsius = 0;
    if (from === 'C') celsius = val;
    else if (from === 'F') celsius = (val - 32) * 5 / 9;
    else if (from === 'K') celsius = val - 273.15;

    if (to === 'C') return celsius;
    if (to === 'F') return (celsius * 9 / 5) + 32;
    if (to === 'K') return celsius + 273.15;
    return val;
  };

  // Guessing logic
  const processGuessing = (input: string) => {
    if (isGameOver) {
      printLine('💀 Game over! Enter "reset" to boot up a new secret seed.');
      return;
    }

    const guess = parseInt(input, 10);
    if (isNaN(guess) || guess < 1 || guess > 100) {
      printLine('❌ Invalid input. Please enter an integer between 1 and 100.');
      printLine('Enter your guess:');
      return;
    }

    const nextAttempts = guessAttempts + 1;
    setGuessAttempts(nextAttempts);

    if (guess === targetNum) {
      printLine(`🎉 Congratulations! You guessed the secret number ${targetNum} in ${nextAttempts} attempts!`);
      printLine('Enforcing academic success badge.');
      printLine('Enter "reset" to play again.');
      setIsGameOver(true);
    } else if (nextAttempts >= 10) {
      printLine(`💀 Game Over! You used all attempts. The secret seed was: ${targetNum}`);
      printLine('Enter "reset" to retry.');
      setIsGameOver(true);
    } else if (guess < targetNum) {
      printLine(`📈 Too LOW! Try a higher number. Attempts remaining: ${10 - nextAttempts}`);
      printLine('Enter your guess:');
    } else {
      printLine(`📉 Too HIGH! Try a lower number. Attempts remaining: ${10 - nextAttempts}`);
      printLine('Enter your guess:');
    }
  };

  // Contacts Logic
  const processContacts = (input: string) => {
    switch (contactStep) {
      case 'menu':
        if (input === '1') {
          setContactStep('add_name');
          printLine('Enter name:');
        } else if (input === '2') {
          printContactsList();
          printMenuPrompt();
        } else if (input === '3') {
          if (contacts.length === 0) {
            printLine('📭 Directory empty. Cannot update records.');
            printMenuPrompt();
          } else {
            setContactStep('update_index');
            printLine(`Enter index to update (1 to ${contacts.length}):`);
          }
        } else if (input === '4') {
          if (contacts.length === 0) {
            printLine('📭 Directory empty. Cannot delete records.');
            printMenuPrompt();
          } else {
            setContactStep('delete_index');
            printLine(`Enter index to delete (1 to ${contacts.length}):`);
          }
        } else {
          printLine('❌ Invalid choice. Please select 1-5.');
          printMenuPrompt();
        }
        break;

      case 'add_name':
        if (!input) {
          printLine('❌ Name cannot be empty. Enter name:');
          return;
        }
        setNewContactName(input);
        setContactStep('add_phone');
        printLine('Enter phone:');
        break;

      case 'add_phone':
        setNewContactPhone(input);
        setContactStep('add_email');
        printLine('Enter email:');
        break;

      case 'add_email':
        const newContact: SimulatedContact = {
          name: newContactName,
          phone: newContactPhone || 'N/A',
          email: input || 'N/A'
        };
        setContacts(prev => [...prev, newContact]);
        printLine('✅ Contact encapsulated and appended to ArrayList successfully!');
        setContactStep('menu');
        printMenuPrompt();
        break;

      case 'update_index':
        const upIdx = parseInt(input, 10) - 1;
        if (isNaN(upIdx) || upIdx < 0 || upIdx >= contacts.length) {
          printLine(`❌ Invalid index. Please enter 1 to ${contacts.length}:`);
          return;
        }
        setEditIndex(upIdx);
        setContactStep('update_name');
        printLine(`New name (current: ${contacts[upIdx].name}) [press enter to keep]:`);
        break;

      case 'update_name':
        if (input) {
          setContacts(prev => {
            const list = [...prev];
            list[editIndex].name = input;
            return list;
          });
        }
        setContactStep('update_phone');
        printLine(`New phone (current: ${contacts[editIndex].phone}) [press enter to keep]:`);
        break;

      case 'update_phone':
        if (input) {
          setContacts(prev => {
            const list = [...prev];
            list[editIndex].phone = input;
            return list;
          });
        }
        setContactStep('update_email');
        printLine(`New email (current: ${contacts[editIndex].email}) [press enter to keep]:`);
        break;

      case 'update_email':
        if (input) {
          setContacts(prev => {
            const list = [...prev];
            list[editIndex].email = input;
            return list;
          });
        }
        printLine('✅ ArrayList element updated successfully!');
        setContactStep('menu');
        printMenuPrompt();
        break;

      case 'delete_index':
        const delIdx = parseInt(input, 10) - 1;
        if (isNaN(delIdx) || delIdx < 0 || delIdx >= contacts.length) {
          printLine(`❌ Invalid index. Please enter 1 to ${contacts.length}:`);
          return;
        }
        const removed = contacts[delIdx];
        setContacts(prev => prev.filter((_, i) => i !== delIdx));
        printLine(`✅ Removed element: "${removed.name}" from dynamic memory.`);
        setContactStep('menu');
        printMenuPrompt();
        break;
    }
  };

  const printContactsList = () => {
    if (contacts.length === 0) {
      printLine('📭 ArrayList is empty. Zero active address pointers.');
      return;
    }
    printLine('--- Contacts Directory Table ---');
    contacts.forEach((c, i) => {
      printLine(`${i + 1}. Name: ${c.name.padEnd(14)} | Phone: ${c.phone.padEnd(11)} | Email: ${c.email}`);
    });
    printLine('--------------------------------');
  };

  const printMenuPrompt = () => {
    printLine('');
    printLine('Menu:');
    printLine('1. Add Contact');
    printLine('2. View All Contacts');
    printLine('3. Update Contact');
    printLine('4. Delete Contact');
    printLine('5. Exit');
    printLine('Choose option (1-5): ');
  };

  // Automated trigger buttons for non-typing users (e.g. tablet/mobile)
  const renderHelpers = () => {
    if (type === 'temperature') {
      if (tempStep === 0) {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-xs text-slate-400 self-center font-sans">Quick Temp:</span>
            <button onClick={() => handleCommandSubmit('25')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">25</button>
            <button onClick={() => handleCommandSubmit('37.5')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">37.5</button>
            <button onClick={() => handleCommandSubmit('100')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">100</button>
            <button onClick={() => handleCommandSubmit('0')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">0</button>
          </div>
        );
      }
      if (tempStep === 1 || tempStep === 2) {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-xs text-slate-400 self-center font-sans">Select Scale:</span>
            <button onClick={() => handleCommandSubmit('C')} className="px-3 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition font-bold">C (Celsius)</button>
            <button onClick={() => handleCommandSubmit('F')} className="px-3 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition font-bold">F (Fahrenheit)</button>
            <button onClick={() => handleCommandSubmit('K')} className="px-3 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition font-bold">K (Kelvin)</button>
          </div>
        );
      }
    }

    if (type === 'guessing') {
      if (isGameOver) {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <button onClick={() => handleCommandSubmit('reset')} className="px-3.5 py-1 text-xs bg-emerald-950 hover:bg-emerald-900 text-emerald-400 font-mono rounded border border-emerald-800 transition flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5" /> Restart Game
            </button>
          </div>
        );
      }
      // Binary search shortcuts
      return (
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          <span className="text-xs text-slate-400 self-center font-sans">Binary Strategy:</span>
          <button onClick={() => handleCommandSubmit('50')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">50</button>
          <button onClick={() => handleCommandSubmit('25')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">25</button>
          <button onClick={() => handleCommandSubmit('75')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">75</button>
          <button onClick={() => handleCommandSubmit('12')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">12</button>
          <button onClick={() => handleCommandSubmit('37')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">37</button>
          <button onClick={() => handleCommandSubmit('62')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">62</button>
          <button onClick={() => handleCommandSubmit('87')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">87</button>
        </div>
      );
    }

    if (type === 'contacts') {
      if (contactStep === 'menu') {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-xs text-slate-400 self-center font-sans">Actions:</span>
            <button onClick={() => handleCommandSubmit('1')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">1. Add Contact</button>
            <button onClick={() => handleCommandSubmit('2')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">2. View Directory</button>
            <button onClick={() => handleCommandSubmit('3')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">3. Update Card</button>
            <button onClick={() => handleCommandSubmit('4')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">4. Delete Card</button>
          </div>
        );
      }
      if (contactStep === 'add_name') {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-xs text-slate-400 self-center font-sans">Pre-fill names:</span>
            <button onClick={() => handleCommandSubmit('Madan Billava')} className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded">Madan Billava</button>
            <button onClick={() => handleCommandSubmit('Charlie Brown')} className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded">Charlie Brown</button>
            <button onClick={() => handleCommandSubmit('Diana Prince')} className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded">Diana Prince</button>
          </div>
        );
      }
      if (contactStep === 'add_phone') {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-xs text-slate-400 self-center font-sans">Pre-fill phone:</span>
            <button onClick={() => handleCommandSubmit('9112233445')} className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded">9112233445</button>
            <button onClick={() => handleCommandSubmit('9988776655')} className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded">9988776655</button>
          </div>
        );
      }
      if (contactStep === 'add_email') {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-xs text-slate-400 self-center font-sans">Pre-fill email:</span>
            <button onClick={() => handleCommandSubmit('madan@prodigy.io')} className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded">madan@prodigy.io</button>
            <button onClick={() => handleCommandSubmit('charlie@gmail.com')} className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded">charlie@gmail.com</button>
          </div>
        );
      }
      if (contactStep === 'update_index' || contactStep === 'delete_index') {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-xs text-slate-400 self-center font-sans">Index:</span>
            {contacts.map((_, i) => (
              <button key={i} onClick={() => handleCommandSubmit(String(i + 1))} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono rounded border border-slate-700 transition">
                {i + 1}
              </button>
            ))}
          </div>
        );
      }
      if (contactStep === 'update_name' || contactStep === 'update_phone' || contactStep === 'update_email') {
        return (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <button onClick={() => handleCommandSubmit('')} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-400 font-mono rounded border border-slate-700 transition">
              Press Enter (Keep Existing)
            </button>
          </div>
        );
      }
    }
    return null;
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* Console Header bar */}
      <div className="flex justify-between items-center bg-slate-900 px-4 py-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono font-medium text-slate-300">
            Madan@ProdigyJVM: ~/{type === 'temperature' ? 'TempConverter' : type === 'guessing' ? 'GuessGame' : 'ContactManager'}
          </span>
        </div>
        <div className="flex gap-1.5">
          <button 
            onClick={resetSimulation} 
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
            title="Reset Console Stream"
            id={`reset-terminal-${type}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
        </div>
      </div>

      {/* Console Stream Buffer */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed text-emerald-400/90 bg-slate-950 scrollbar-thin select-text">
        {history.map((line, i) => {
          let styleClass = 'text-slate-300';
          if (line.startsWith('> ')) {
            styleClass = 'text-white font-semibold';
          } else if (line.startsWith('❌') || line.includes('Too HIGH') || line.includes('Too LOW')) {
            styleClass = 'text-rose-400';
          } else if (line.startsWith('✅') || line.startsWith('🎉') || line.includes('Calculation complete')) {
            styleClass = 'text-emerald-300 font-semibold';
          } else if (line.startsWith('===') || line.startsWith('Menu:')) {
            styleClass = 'text-sky-300 font-bold';
          } else if (line.startsWith('---') || line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.') || line.startsWith('5.')) {
            styleClass = 'text-amber-200/95';
          }

          return (
            <div key={i} className={`${styleClass} whitespace-pre-wrap min-h-[1.25rem]`}>
              {line}
            </div>
          );
        })}
        <div ref={historyEndRef} />
      </div>

      {/* Interaction Helpers for ease of use */}
      <div className="px-4 py-2 bg-slate-900/60 border-t border-slate-900/80">
        {renderHelpers()}
      </div>

      {/* Input Prompter */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleCommandSubmit(userInput); }}
        className="flex bg-slate-900 p-3 border-t border-slate-800 gap-2 items-center"
      >
        <span className="text-amber-400 font-mono font-bold text-sm">$</span>
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder={
            type === 'temperature' 
              ? "Enter value, unit, or exit..." 
              : type === 'guessing' 
                ? "Enter numerical guess..." 
                : "Type choice (1-5) or text input..."
          }
          className="flex-1 bg-transparent border-0 outline-none focus:ring-0 text-white font-mono text-sm p-1 placeholder-slate-600 caret-emerald-400"
          autoFocus
          id={`terminal-input-${type}`}
        />
        <button
          type="submit"
          className="p-1.5 bg-slate-800 hover:bg-emerald-800 rounded text-slate-400 hover:text-emerald-100 transition duration-150"
          id={`terminal-submit-${type}`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
