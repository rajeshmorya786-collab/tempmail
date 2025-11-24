import React from 'react';
import { Email } from '../types';
import { ArrowLeft, Trash2, Reply, MoreHorizontal, Printer } from 'lucide-react';

interface EmailDetailProps {
  email: Email | null;
  onBack: () => void;
  onDelete: (id: string) => void;
  onReply: (email: Email) => void;
}

export const EmailDetail: React.FC<EmailDetailProps> = ({ email, onBack, onDelete, onReply }) => {
  if (!email) {
    return (
      <div className="flex-1 bg-slate-50 hidden md:flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-white rounded-full shadow-sm mx-auto mb-6 flex items-center justify-center">
             <div className="w-12 h-12 bg-slate-100 rounded-lg rotate-12"></div>
             <div className="w-12 h-12 bg-blue-100 rounded-lg -rotate-6 absolute mix-blend-multiply"></div>
          </div>
          <h3 className="text-xl font-semibold text-slate-800 mb-2">Select an email to read</h3>
          <p className="text-slate-500">Choose an email from the list to view its contents, or generate a new synthetic email to test your workflow.</p>
        </div>
      </div>
    );
  }

  const avatarInitial = email.senderName.charAt(0).toUpperCase();

  return (
    <div className="flex-1 bg-white h-full flex flex-col overflow-hidden absolute md:relative w-full z-20">
      {/* Detail Toolbar */}
      <div className="h-16 border-b border-slate-100 flex items-center justify-between px-4 sm:px-8 bg-white/80 backdrop-blur-sm sticky top-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="md:hidden p-2 hover:bg-slate-100 rounded-full text-slate-500">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-1">
             <button 
                onClick={() => onDelete(email.id)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-500 hover:text-red-500 transition-colors" title="Delete">
                <Trash2 className="w-4 h-4" />
             </button>
             <button className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors" title="Print">
                <Printer className="w-4 h-4" />
             </button>
             <button className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors" title="More">
                <MoreHorizontal className="w-4 h-4" />
             </button>
          </div>
        </div>
        <div className="text-xs text-slate-400 font-mono">
            ID: {email.id.slice(0, 8)}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {email.subject}
            </h1>
          </div>

          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${email.avatarColor || 'bg-blue-500'}`}>
                {avatarInitial}
              </div>
              <div>
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{email.senderName}</span>
                    <span className="text-slate-400 text-sm hidden sm:inline">&lt;{email.senderEmail}&gt;</span>
                </div>
                <div className="text-xs text-slate-500">
                    To: You &lt;me@tempgen.ai&gt;
                </div>
              </div>
            </div>
            <div className="text-sm text-slate-500">
              {new Date(email.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
            </div>
          </div>

          {/* Body */}
          <div 
            className="prose prose-slate max-w-none text-slate-800 email-body"
            dangerouslySetInnerHTML={{ __html: email.body }}
          />
          
          <div className="mt-12 pt-8 border-t border-slate-100">
            <button 
                onClick={() => onReply(email)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all shadow-sm"
            >
                <Reply className="w-4 h-4" />
                Reply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
