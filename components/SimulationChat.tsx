import React, { useState, useRef, useEffect } from 'react';
import { SimulationResponse, SimulationFormData } from '../types';
import { createChatSession, generateSpeech } from '../services/geminiService';
import { Send, User, Bot, Sparkles, Terminal, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { Chat } from '@google/genai';

interface SimulationChatProps {
  simulationResult: SimulationResponse;
  formData: SimulationFormData;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

// --- Audio Decoding Helper ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const SimulationChat: React.FC<SimulationChatProps> = ({ simulationResult, formData }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Voice State
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatSessionRef.current = createChatSession(simulationResult, formData);
    const initialMsg = "Analysis complete. **Consult with the Oracle** regarding anomalies, risks, or alternative timelines.";
    setMessages([{
      role: 'model', 
      text: initialMsg 
    }]);
    
    // Auto-speak initial message if voice is enabled (unlikely on mount, but consistent logic)
    if (voiceEnabled) {
      playResponse(initialMsg);
    }
  }, [simulationResult, formData]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) { /* ignore if already stopped */ }
      audioSourceRef.current = null;
    }
    setIsSpeaking(false);
  };

  const playResponse = async (text: string) => {
    stopAudio();
    setIsSpeaking(true);

    try {
      // 1. Generate Speech
      const base64Audio = await generateSpeech(text);
      if (!base64Audio) {
        setIsSpeaking(false);
        return;
      }

      // 2. Init Audio Context if needed
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      } else if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      // 3. Decode
      const audioBytes = decode(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current, 24000, 1);

      // 4. Play
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsSpeaking(false);
      source.start();
      
      audioSourceRef.current = source;

    } catch (error) {
      console.error("Audio playback error:", error);
      setIsSpeaking(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !chatSessionRef.current || isLoading) return;

    // Stop previous audio if any
    stopAudio();

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chatSessionRef.current.sendMessage({ message: userMessage });
      const text = response.text || "I couldn't generate a response.";
      setMessages(prev => [...prev, { role: 'model', text }]);

      if (voiceEnabled) {
        playResponse(text);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Connection interrupted." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessageText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-white shadow-[0_0_10px_rgba(255,255,255,0.2)]">{part.slice(2, -2)}</strong>;
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="max-w-4xl mx-auto mt-20 relative">
      <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-2xl blur opacity-10"></div>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8 relative z-10 px-4">
        <div className="flex-1"></div>
        
        <div className="bg-black/50 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-indigo-400 mr-2" />
            <h3 className="text-sm font-bold text-indigo-100 uppercase tracking-widest">Oracle Link</h3>
        </div>

        <div className="flex-1 flex justify-end">
           <button 
             onClick={() => {
               const newState = !voiceEnabled;
               setVoiceEnabled(newState);
               if (!newState) stopAudio();
             }}
             className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all
               ${voiceEnabled 
                 ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.3)]' 
                 : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10'
               }`}
           >
             {voiceEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
             {voiceEnabled ? 'Voice Active' : 'Voice Off'}
           </button>
        </div>
      </div>

      <div className="bg-slate-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden flex flex-col h-[650px] relative z-10">
        
        {/* Chat Area */}
        <div className="flex-grow overflow-y-auto p-6 space-y-8 custom-scrollbar relative">
          
          {/* Speaking Visualizer Overlay */}
          {isSpeaking && (
            <div className="sticky top-0 z-20 flex justify-center pointer-events-none">
               <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-indigo-500/30 flex items-center gap-1 shadow-lg shadow-indigo-500/20">
                 <span className="w-1 h-3 bg-indigo-400 rounded-full animate-[pulse_0.5s_ease-in-out_infinite]"></span>
                 <span className="w-1 h-5 bg-indigo-400 rounded-full animate-[pulse_0.4s_ease-in-out_infinite]"></span>
                 <span className="w-1 h-3 bg-indigo-400 rounded-full animate-[pulse_0.6s_ease-in-out_infinite]"></span>
                 <span className="text-[10px] font-bold text-indigo-200 ml-2 uppercase tracking-wide">Transmitting Voice</span>
               </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
              <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-4`}>
                
                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border
                  ${msg.role === 'user' ? 'bg-indigo-600 border-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.5)]' : 'bg-black/50 border-white/10'}`}>
                  {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-indigo-400" />}
                </div>

                {/* Bubble */}
                <div className={`group relative py-4 px-6 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
                  ${msg.role === 'user' 
                    ? 'bg-indigo-600/20 text-indigo-50 border border-indigo-500/30 rounded-br-none' 
                    : 'bg-white/5 text-slate-300 rounded-bl-none border border-white/5'
                }`}>
                  {renderMessageText(msg.text)}

                  {/* Manual Play Button (Only for model messages) */}
                  {msg.role === 'model' && (
                    <button 
                      onClick={() => playResponse(msg.text)}
                      className="absolute -right-8 bottom-0 p-1.5 text-slate-600 hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all"
                      title="Read Aloud"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start animate-pulse">
               <div className="flex flex-row items-end gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-black/50 border border-white/10 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="bg-white/5 py-4 px-6 rounded-2xl rounded-bl-none border border-white/5 flex gap-1 items-center h-14">
                  <span className="w-1.5 h-1.5 bg-indigo-400/70 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-400/70 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-400/70 rounded-full animate-bounce"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-black/40 p-5 border-t border-white/10 flex items-center gap-4">
          <div className="flex-grow relative group">
             <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
             <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Query the simulation parameters..."
              disabled={isLoading}
              className="w-full bg-slate-900/50 border border-white/10 text-white text-sm rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block py-3.5 pl-12 pr-4 shadow-inner transition-all disabled:opacity-50 placeholder-slate-600 font-mono"
            />
          </div>
          
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`p-3.5 rounded-xl flex items-center justify-center transition-all border
              ${!input.trim() || isLoading
                ? 'bg-white/5 border-white/5 text-slate-600 cursor-not-allowed'
                : 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] active:scale-95'
              }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};