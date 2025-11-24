import React, { useState } from 'react';
import { X, Sparkles, Send } from 'lucide-react';
import { GeminiService } from '../services/gemini';

interface ComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (to: string, subject: string, body: string) => void;
  senderAddress: string;
  initialTo?: string;
  initialSubject?: string;
}

export const ComposeModal: React.FC<ComposeModalProps> = ({ 
  isOpen, 
  onClose, 
  onSend, 
  senderAddress,
  initialTo = '',
  initialSubject = ''
}) => {
  const [to, setTo] = useState(initialTo);
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showAiInput, setShowAiInput] = useState(false);

  // Reset state when opening/closing mostly handled by parent remounting or manual reset
  React.useEffect(() => {
    if (isOpen) {
        setTo(initialTo);
        setSubject(initialSubject);
        setBody('');
    }
  }, [isOpen, initialTo, initialSubject]);

  if (!isOpen) return null;

  const handleAiDraft = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    try {
      const draft = await GeminiService.draftEmailContent(aiPrompt, 'professional');
      setBody(prev => prev ? prev + "<br><br>" + draft : draft);
      setShowAiInput(false);
      setAiPrompt('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSend = () => {
    if (!to || !subject) return;
    onSend(to, subject, body);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h3 className="font-semibold text-slate-800">New Message</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">From</label>
                <div className="text-sm text-slate-700 font-medium py-1">{senderAddress}</div>
            </div>

            <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">To</label>
                <input 
                    type="email" 
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full text-sm border-b border-slate-200 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="recipient@example.com"
                />
            </div>

            <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</label>
                <input 
                    type="text" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-sm font-medium border-b border-slate-200 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="What is this regarding?"
                />
            </div>

            {/* AI Assistant Toggle */}
            <div className="relative">
                 {!showAiInput ? (
                    <button 
                        onClick={() => setShowAiInput(true)}
                        className="text-xs flex items-center gap-1.5 text-purple-600 hover:text-purple-700 font-medium transition-colors"
                    >
                        <Sparkles className="w-3 h-3" />
                        Ask AI to write this for me
                    </button>
                 ) : (
                     <div className="bg-purple-50 p-3 rounded-lg border border-purple-100 animate-in fade-in slide-in-from-top-2">
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                                placeholder="E.g., Ask my boss for a deadline extension nicely..."
                                className="flex-1 text-sm bg-white border border-purple-200 rounded px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-500"
                                onKeyDown={(e) => e.key === 'Enter' && handleAiDraft()}
                            />
                            <button 
                                onClick={handleAiDraft}
                                disabled={isAiLoading}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors disabled:opacity-50"
                            >
                                {isAiLoading ? 'Thinking...' : 'Generate'}
                            </button>
                        </div>
                     </div>
                 )}
            </div>

            <div className="h-48 relative">
                 <textarea 
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full h-full resize-none focus:outline-none text-slate-700 leading-relaxed p-2 border border-transparent focus:border-slate-100 rounded-md"
                    placeholder="Start typing..."
                />
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
           <button 
             onClick={onClose}
             className="px-4 py-2 text-slate-600 text-sm font-medium hover:bg-slate-200 rounded-lg transition-colors"
           >
             Discard
           </button>
           <button 
             onClick={handleSend}
             className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg flex items-center gap-2 shadow-sm transition-all"
           >
             <Send className="w-4 h-4" />
             Send
           </button>
        </div>
      </div>
    </div>
  );
};
