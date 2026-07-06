/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, Send, Sparkles, MessageSquare, Loader2, ArrowRightLeft, 
  HelpCircle, RefreshCw, BarChart4, AlertOctagon, CheckSquare
} from 'lucide-react';
import { ChatMessage } from '../types.js';

export default function AiAssistantView() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'assistant',
      text: "Hello! I am your SmartMart AI assistant, grounded in your real-time Google BigQuery ledger and cuDF analytics. How can I optimize your inventory operations today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sampleQuestions = [
    { text: "Which products should I reorder today, and why?", icon: AlertOctagon },
    { text: "Which supplier has the highest delay frequency?", icon: ArrowRightLeft },
    { text: "Give me a category gross profit margin breakdown.", icon: BarChart4 },
    { text: "Check which dairy perishables are expiring within 7 days.", icon: CheckSquare }
  ];

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const res = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: textToSend, history: chatHistory })
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        sender: 'assistant',
        text: data.reply || "I encountered an error querying the Gemini engine. Please check your environment's GEMINI_API_KEY.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        sender: 'assistant',
        text: "My apologies. I cannot reach the server. Please verify the backend Express server is running.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-assistant-view" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start h-[calc(100vh-140px)] animate-in fade-in duration-300">
      
      {/* Primary Chat Box */}
      <div id="ai-chat-card" className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-full lg:col-span-2 overflow-hidden">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-900 text-slate-100 flex items-center gap-3">
          <div className="p-2 bg-emerald-500 rounded-xl text-slate-950 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-sans font-bold text-sm">Grounded Intelligence Assistant</h4>
            <p className="text-[10px] text-emerald-400 font-mono">MODEL: Gemini 3.5 Flash RAG Active</p>
          </div>
        </div>

        {/* Chat Messages */}
        <div id="chat-messages-container" className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((m) => {
            const isAi = m.sender === 'assistant';
            return (
              <div
                key={m.id}
                className={`flex gap-3.5 max-w-[85%] ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                  isAi ? 'bg-slate-900 text-emerald-400' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {isAi ? <Bot className="w-4 h-4" /> : 'ME'}
                </div>

                {/* Bubble */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    isAi 
                      ? 'bg-white border border-slate-200 text-slate-800 shadow-xs' 
                      : 'bg-emerald-500 text-slate-950 font-medium shadow-sm'
                  }`}>
                    {/* Preserve line breaks for clean list responses */}
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  </div>
                  <p className={`text-[9px] font-mono text-slate-400 ${isAi ? 'text-left' : 'text-right'}`}>
                    {m.timestamp}
                  </p>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3.5 max-w-[85%] mr-auto items-center">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <p className="text-xs text-slate-400 font-mono animate-pulse">Consulting BigQuery and calculating RAPIDS aggregates...</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(query); }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              placeholder="Ask SmartMart AI (e.g., Which products should I reorder today?)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl px-4 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-all"
              required
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="p-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 rounded-xl flex items-center justify-center cursor-pointer shadow-md transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* Suggested Questions Side panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 h-full flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-500" />
            <h4 className="font-sans font-bold text-base text-slate-800">Operational Directives</h4>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Click any pre-formulated analytical request below to compile a BigQuery report instantly:
          </p>

          <div className="space-y-2.5 pt-2">
            {sampleQuestions.map((q, idx) => {
              const Icon = q.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSend(q.text)}
                  className="w-full flex items-center gap-3 text-left p-3 border border-slate-100 hover:border-emerald-300 hover:bg-emerald-50/20 text-xs text-slate-600 rounded-xl cursor-pointer transition-all hover:-translate-y-0.5"
                >
                  <Icon className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="font-medium">{q.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 text-slate-400 text-[10px] flex gap-2.5 items-start mt-6">
          <HelpCircle className="w-4 h-4 text-slate-300 flex-shrink-0" />
          <p>This dialogue is securely sandboxed server-side using Gemini. It retrieves real parameters with zero client-side key leakage.</p>
        </div>
      </div>

    </div>
  );
}
