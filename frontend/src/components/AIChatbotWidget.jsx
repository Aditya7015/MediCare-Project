import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  User, 
  ExternalLink,
  RefreshCw,
  Activity,
  HeartPulse
} from 'lucide-react';
import { sendChatMessage } from '../services/api';
import { useVoiceRecorder } from '../utils/useVoiceRecorder';

export default function AIChatbotWidget({ 
  currentUser, 
  onNavigateTab, 
  userApiKey 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Hello ${currentUser?.name || 'there'}! I am **Dr. MediBot**, your 24/7 AI Clinical Healthcare Companion.

I can help assess your symptoms, explain laboratory reports, guide you on nutrition and exercises, or help you book doctor consultations and order 10-minute medicines.

How can I help you today?`,
      time: 'Just now',
      suggestions: ['Check my symptoms', 'View my health graphs', 'Consult a doctor', 'Order 10-min medicines']
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef(null);

  const {
    isRecording: isListening,
    isTranscribing,
    voiceError,
    setVoiceError,
    toggleRecording: toggleListening
  } = useVoiceRecorder({
    apiKey: userApiKey,
    autoSilenceStop: true,
    onTranscript: (spokenText) => {
      if (spokenText) {
        setInputText((prev) => (prev ? `${prev} ${spokenText}` : spokenText));
      }
    }
  });

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Listen to cross-component prompts (e.g. from HealthRiskCalculator)
  useEffect(() => {
    const handleAskBotEvent = (e) => {
      if (e.detail?.prompt) {
        setIsOpen(true);
        handleSend(e.detail.prompt);
      }
    };
    window.addEventListener('medicare_ask_bot', handleAskBotEvent);
    return () => window.removeEventListener('medicare_ask_bot', handleAskBotEvent);
  }, []);

  // Text to Speech
  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    // Clean markdown stars/formatting for clean speech
    const cleanText = text.replace(/[*_#`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleSend = async (messageToSend = null) => {
    const text = (messageToSend || inputText).trim();
    if (!text || loading) return;

    const userMsg = {
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const res = await sendChatMessage({
        message: text,
        history: messages.slice(-6),
        userProfile: currentUser || {},
        apiKey: userApiKey
      });

      if (res.success) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'bot',
            text: res.reply,
            source: res.source,
            suggestions: res.suggestions || [],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: 'I apologize, but I encountered an issue processing your query. Please check your symptoms in the AI Diagnosis scanner or try again.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.toLowerCase().includes('symptom')) {
      onNavigateTab('diagnosis');
      setIsOpen(false);
    } else if (suggestion.toLowerCase().includes('graph') || suggestion.toLowerCase().includes('vital')) {
      onNavigateTab('graphs');
      setIsOpen(false);
    } else if (suggestion.toLowerCase().includes('doctor') || suggestion.toLowerCase().includes('physician') || suggestion.toLowerCase().includes('consult')) {
      onNavigateTab('doctors');
      setIsOpen(false);
    } else if (suggestion.toLowerCase().includes('medicine') || suggestion.toLowerCase().includes('order')) {
      onNavigateTab('medicines');
      setIsOpen(false);
    } else if (suggestion.toLowerCase().includes('emergency') || suggestion.toLowerCase().includes('sos')) {
      onNavigateTab('emergency');
      setIsOpen(false);
    } else {
      handleSend(suggestion);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-tr from-emerald-600 via-teal-600 to-indigo-600 text-white p-3.5 sm:p-4 rounded-full shadow-2xl hover:shadow-emerald-500/50 hover:scale-105 active:scale-95 transition-all flex items-center space-x-2.5 group"
          title="Open AI Medical Assistant"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-bounce-gentle" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-300 rounded-full border-2 border-emerald-700 animate-ping"></span>
          </div>
          <span className="text-xs font-extrabold pr-1 hidden sm:inline-block">
            Dr. MediBot AI
          </span>
        </button>
      )}

      {/* Interactive Chat Window */}
      {isOpen && (
        <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50 w-[92vw] sm:w-[420px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-fadeIn">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-indigo-800 p-4 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="text-sm font-bold">Dr. MediBot</h3>
                  <span className="text-[10px] bg-amber-400 text-amber-950 font-black px-1.5 py-0.5 rounded-full flex items-center space-x-0.5 shadow-sm">
                    <span>⚡ Groq 120B AI</span>
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100 flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Active for: {currentUser?.name || 'Patient'} • Sub-Second Speed</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={() => speakText(messages[messages.length - 1]?.text || '')}
                className={`p-2 rounded-xl text-xs backdrop-blur-md transition-colors ${
                  isSpeaking ? 'bg-amber-400 text-slate-950' : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
                title={isSpeaking ? 'Stop Voice' : 'Listen to last reply'}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Shortcuts Bar */}
          <div className="bg-slate-50 border-b border-slate-200 px-3 py-1.5 flex items-center space-x-2 overflow-x-auto scrollbar-none text-[11px]">
            <span className="text-slate-400 font-bold whitespace-nowrap">Quick:</span>
            <button
              onClick={() => handleSuggestionClick('Check my symptoms')}
              className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-lg whitespace-nowrap font-medium hover:bg-emerald-200"
            >
              🩺 Symptom Checker
            </button>
            <button
              onClick={() => handleSuggestionClick('View my health graphs')}
              className="px-2 py-0.5 bg-teal-100 text-teal-800 rounded-lg whitespace-nowrap font-medium hover:bg-teal-200"
            >
              📈 Health Graphs
            </button>
            <button
              onClick={() => handleSuggestionClick('Emergency SOS')}
              className="px-2 py-0.5 bg-red-100 text-red-800 rounded-lg whitespace-nowrap font-medium hover:bg-red-200"
            >
              🚨 Emergency
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.source && (
                    <div className="mt-2 pt-1 border-t border-slate-100 text-[10px] text-slate-400 font-medium flex items-center space-x-1">
                      <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                      <span>{msg.source}</span>
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>

                {/* Suggestions Chips */}
                {msg.suggestions && msg.suggestions.length > 0 && idx === messages.length - 1 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                    {msg.suggestions.map((sug, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleSuggestionClick(sug)}
                        className="text-[11px] px-2.5 py-1 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-medium rounded-xl border border-slate-200 shadow-2xs transition-colors"
                      >
                        {sug} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center space-x-2 text-slate-400 text-xs py-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                <span>Dr. MediBot is analyzing clinical data...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-3 bg-white border-t border-slate-200 space-y-1.5">
            {(isTranscribing || voiceError) && (
              <div className={`text-[10px] px-2.5 py-1 rounded-lg flex items-center justify-between ${
                voiceError ? 'bg-red-50 text-red-700' : 'bg-indigo-50 text-indigo-700 font-semibold'
              }`}>
                <span>{voiceError || '⚡ Whisper AI transcribing your voice...'}</span>
                {voiceError && (
                  <button type="button" onClick={() => setVoiceError('')} className="underline font-bold">Dismiss</button>
                )}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2"
            >
              <button
                type="button"
                onClick={toggleListening}
                disabled={isTranscribing}
                className={`p-2.5 rounded-xl transition-all ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse'
                    : isTranscribing
                    ? 'bg-indigo-500 text-white opacity-80'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
                title={isListening ? 'Listening... Click to stop' : 'Speak with Voice'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isListening ? 'Listening to microphone...' : 'Ask about symptoms, reports, diet...'}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || loading}
                className="p-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white rounded-xl shadow-md transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      )}
    </>
  );
}
