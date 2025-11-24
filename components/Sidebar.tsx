import React from 'react';
import { Inbox, Send, Trash2, Plus, RefreshCw, Smartphone } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onCompose: () => void;
  onSimulateReceive: () => void;
  unreadCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  setView, 
  onCompose, 
  onSimulateReceive,
  unreadCount 
}) => {
  const navItemClass = (view: ViewState) => `
    flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors
    ${currentView === view 
      ? 'bg-blue-100 text-blue-700' 
      : 'text-slate-600 hover:bg-slate-100'}
  `;

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-full flex flex-col p-4 hidden md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Smartphone className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold text-slate-800 tracking-tight">TempGen.ai</span>
      </div>

      <button
        onClick={onCompose}
        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm mb-2"
      >
        <Plus className="w-4 h-4" />
        <span>Compose</span>
      </button>

      <button
        onClick={onSimulateReceive}
        className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all text-xs mb-6"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Simulate Incoming</span>
      </button>

      <nav className="space-y-1 flex-1">
        <button onClick={() => setView('inbox')} className={navItemClass('inbox')}>
          <div className="flex items-center gap-3">
            <Inbox className="w-4 h-4" />
            <span>Inbox</span>
          </div>
          {unreadCount > 0 && (
            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>

        <button onClick={() => setView('sent')} className={navItemClass('sent')}>
          <div className="flex items-center gap-3">
            <Send className="w-4 h-4" />
            <span>Sent</span>
          </div>
        </button>

        <button onClick={() => setView('junk')} className={navItemClass('junk')}>
          <div className="flex items-center gap-3">
            <Trash2 className="w-4 h-4" />
            <span>Junk / Trash</span>
          </div>
        </button>
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100">
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
          <p className="text-xs text-slate-500 font-medium mb-1">Storage Used</p>
          <div className="w-full bg-slate-200 rounded-full h-1.5 mb-2">
            <div className="bg-blue-500 h-1.5 rounded-full w-[5%]"></div>
          </div>
          <p className="text-xs text-slate-400">0.01 GB of 1 GB</p>
        </div>
      </div>
    </div>
  );
};
