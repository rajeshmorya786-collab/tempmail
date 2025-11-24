import React from 'react';
import { Copy, RefreshCw, Check } from 'lucide-react';

interface TopBarProps {
  emailAddress: string;
  onRegenerate: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ emailAddress, onRegenerate }) => {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(emailAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <h2 className="text-slate-500 text-sm font-medium hidden sm:block">Temporary Email Address:</h2>
        <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200">
          <span className="font-mono text-slate-700 text-sm sm:text-base">{emailAddress}</span>
          <div className="h-4 w-px bg-slate-300 mx-1"></div>
          <button 
            onClick={copyToClipboard}
            className="text-slate-500 hover:text-blue-600 transition-colors p-1"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
        <button 
            onClick={onRegenerate}
            className="text-slate-400 hover:text-blue-600 transition-colors p-1"
            title="Generate new address"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-3">
         <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-medium text-slate-700">Premium Plan</span>
            <span className="text-xs text-green-600">Active</span>
         </div>
         <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full border-2 border-white shadow-sm"></div>
      </div>
    </header>
  );
};
