import React from 'react';
import { Email } from '../types';
import { Search, Star } from 'lucide-react';

interface EmailListProps {
  emails: Email[];
  selectedEmailId: string | null;
  onSelectEmail: (email: Email) => void;
  isLoading?: boolean;
}

export const EmailList: React.FC<EmailListProps> = ({ emails, selectedEmailId, onSelectEmail, isLoading }) => {
  if (isLoading) {
    return (
      <div className="w-full md:w-96 border-r border-slate-200 h-full flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-500 text-sm">Syncing...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full md:w-96 bg-white border-r border-slate-200 h-full flex flex-col">
      <div className="p-4 border-b border-slate-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search mail..." 
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 px-6 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3">
              <Star className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-600 font-medium">It's quiet here</p>
            <p className="text-slate-400 text-sm mt-1">Generate a test email to get started.</p>
          </div>
        ) : (
          emails.map((email) => (
            <button
              key={email.id}
              onClick={() => onSelectEmail(email)}
              className={`w-full text-left p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors group relative
                ${selectedEmailId === email.id ? 'bg-blue-50 hover:bg-blue-50' : ''}
                ${!email.read ? 'bg-white' : 'bg-slate-50/50'}
              `}
            >
              {!email.read && (
                 <span className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></span>
              )}
              
              <div className="flex justify-between items-start mb-1">
                <span className={`text-sm truncate pr-2 ${!email.read ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'}`}>
                  {email.senderName}
                </span>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {new Date(email.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              
              <h4 className={`text-sm mb-1 truncate ${!email.read ? 'font-medium text-slate-800' : 'text-slate-600'}`}>
                {email.subject}
              </h4>
              
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {email.preview}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
