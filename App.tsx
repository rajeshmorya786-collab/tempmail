import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { EmailList } from './components/EmailList';
import { EmailDetail } from './components/EmailDetail';
import { TopBar } from './components/TopBar';
import { ComposeModal } from './components/ComposeModal';
import { Email, ViewState } from './types';
import { GeminiService } from './services/gemini';
import { Inbox, Sparkles, AlertCircle } from 'lucide-react';

// Helper to generate a random ID
const generateId = () => Math.random().toString(36).substr(2, 9);
const generateAddress = () => `user_${Math.random().toString(36).substr(2, 5)}@tempgen.ai`;
const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500'];
const getRandomColor = () => colors[Math.floor(Math.random() * colors.length)];

const App: React.FC = () => {
  const [currentAddress, setCurrentAddress] = useState(generateAddress());
  const [emails, setEmails] = useState<Email[]>([]);
  const [currentView, setCurrentView] = useState<ViewState>('inbox');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  
  // Modals
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simulatePrompt, setSimulatePrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Compose state
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');

  // Notifications
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSimulateReceive = async () => {
    if (!simulatePrompt.trim()) return;
    setIsGenerating(true);
    try {
      const emailData = await GeminiService.generateIncomingEmail(simulatePrompt);
      const newEmail: Email = {
        id: generateId(),
        senderName: emailData.senderName || 'Unknown',
        senderEmail: emailData.senderEmail || 'unknown@example.com',
        subject: emailData.subject || 'No Subject',
        body: emailData.body || '<p>No content</p>',
        preview: emailData.preview || 'No preview',
        date: new Date().toISOString(),
        read: false,
        folder: 'inbox',
        avatarColor: getRandomColor()
      };
      
      setEmails(prev => [newEmail, ...prev]);
      setIsSimulateModalOpen(false);
      setSimulatePrompt('');
      showNotification('New email received!');
    } catch (e) {
      console.error(e);
      showNotification('Failed to generate email. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendEmail = (to: string, subject: string, body: string) => {
    const newId = generateId();
    const date = new Date().toISOString();

    const sentEmail: Email = {
      id: newId,
      senderName: 'Me',
      senderEmail: currentAddress,
      subject: subject,
      body: body,
      preview: body.substring(0, 100).replace(/<[^>]*>?/gm, '') + '...',
      date: date,
      read: true,
      folder: 'sent',
      avatarColor: 'bg-slate-500'
    };

    // Check if sending to self
    if (to.trim().toLowerCase() === currentAddress.toLowerCase()) {
        // If sending to self, it appears in Inbox immediately
        const receivedEmail: Email = {
            ...sentEmail,
            id: generateId(), // Different ID for the inbox copy
            senderName: 'Me', // Sender name in inbox is Me
            read: false,
            folder: 'inbox',
            avatarColor: 'bg-slate-500'
        };
        // Add both sent and received copies
        setEmails(prev => [receivedEmail, sentEmail, ...prev]);
        showNotification('Email sent to yourself');
        return;
    }

    // Normal send (to external)
    setEmails(prev => [sentEmail, ...prev]);
    showNotification('Email sent successfully');

    // AUTO-REPLY SIMULATION
    // If the user sends an email to someone else, simulate a reply from that person
    const delay = 2000 + Math.random() * 3000; // 2-5 seconds delay (reduced for better UX)
    
    setTimeout(async () => {
      try {
        const replyData = await GeminiService.generateAutoReply(subject, body, to);
        const replyEmail: Email = {
           id: generateId(),
           // Use AI name if available, otherwise fallback to parsing email
           senderName: replyData.senderName || to.split('@')[0], 
           senderEmail: to,
           subject: replyData.subject?.startsWith('Re:') ? replyData.subject : `Re: ${subject}`,
           body: replyData.body || '<p>Received.</p>',
           preview: replyData.preview || 'Reply...',
           date: new Date().toISOString(),
           read: false,
           folder: 'inbox',
           avatarColor: getRandomColor()
        };
        setEmails(prev => [replyEmail, ...prev]);
        showNotification(`Reply received from ${replyData.senderName || to}`);
      } catch (e) {
        console.error("Auto-reply failed", e);
      }
    }, delay);
  };

  const handleDeleteEmail = (id: string) => {
    setEmails(prev => prev.map(e => e.id === id ? { ...e, folder: 'junk' } : e));
    if (selectedEmailId === id) setSelectedEmailId(null);
    showNotification('Moved to Trash');
  };

  const handleSelectEmail = (email: Email) => {
    setSelectedEmailId(email.id);
    if (!email.read) {
        setEmails(prev => prev.map(e => e.id === email.id ? { ...e, read: true } : e));
    }
  };

  const handleReply = (email: Email) => {
      setComposeTo(email.senderEmail);
      setComposeSubject(email.subject.startsWith('Re:') ? email.subject : `Re: ${email.subject}`);
      setIsComposeOpen(true);
  };

  const filteredEmails = emails.filter(e => e.folder === currentView);
  const selectedEmail = emails.find(e => e.id === selectedEmailId) || null;
  const unreadCount = emails.filter(e => e.folder === 'inbox' && !e.read).length;

  return (
    <div className="flex flex-col h-screen bg-white text-slate-800">
      <TopBar emailAddress={currentAddress} onRegenerate={() => setCurrentAddress(generateAddress())} />
      
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar 
          currentView={currentView} 
          setView={(v) => { setCurrentView(v); setSelectedEmailId(null); }}
          onCompose={() => {
              setComposeTo('');
              setComposeSubject('');
              setIsComposeOpen(true);
          }}
          onSimulateReceive={() => setIsSimulateModalOpen(true)}
          unreadCount={unreadCount}
        />
        
        <div className={`flex flex-1 overflow-hidden transition-all duration-300 ${selectedEmailId ? 'md:flex' : ''}`}>
           {/* Email List - hidden on mobile when email selected */}
           <div className={`${selectedEmailId ? 'hidden md:block' : 'w-full'} h-full`}>
               <EmailList 
                 emails={filteredEmails} 
                 selectedEmailId={selectedEmailId}
                 onSelectEmail={handleSelectEmail}
               />
           </div>
           
           {/* Email Detail - hidden on mobile when no email selected */}
           <div className={`${!selectedEmailId ? 'hidden md:block' : 'w-full absolute md:relative inset-0'} bg-white h-full`}>
               <EmailDetail 
                  email={selectedEmail} 
                  onBack={() => setSelectedEmailId(null)}
                  onDelete={handleDeleteEmail}
                  onReply={handleReply}
               />
           </div>
        </div>
      </div>

      {/* Compose Modal */}
      <ComposeModal 
        isOpen={isComposeOpen} 
        onClose={() => setIsComposeOpen(false)} 
        onSend={handleSendEmail}
        senderAddress={currentAddress}
        initialTo={composeTo}
        initialSubject={composeSubject}
      />

      {/* Simulation Modal */}
      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md animate-in fade-in zoom-in-95">
              <div className="flex items-center gap-3 mb-4">
                 <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                    <Sparkles className="w-5 h-5" />
                 </div>
                 <h3 className="text-lg font-semibold text-slate-900">Simulate Incoming Email</h3>
              </div>
              <p className="text-sm text-slate-500 mb-4">
                Describe the type of email you want to "receive". The AI will generate headers and content for testing purposes.
              </p>
              
              <div className="space-y-3">
                 <textarea 
                    className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none h-24"
                    placeholder="e.g., A password reset email from Netflix, or a job offer from Google..."
                    value={simulatePrompt}
                    onChange={(e) => setSimulatePrompt(e.target.value)}
                    disabled={isGenerating}
                 />
                 
                 <div className="flex gap-2 justify-end">
                    <button 
                        onClick={() => setIsSimulateModalOpen(false)}
                        className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
                        disabled={isGenerating}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSimulateReceive}
                        disabled={isGenerating || !simulatePrompt.trim()}
                        className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50"
                    >
                        {isGenerating ? 'Generating...' : 'Simulate'}
                    </button>
                 </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-start gap-2">
                 <AlertCircle className="w-4 h-4 text-slate-400 mt-0.5" />
                 <span className="text-xs text-slate-400">
                    This uses Gemini AI to generate synthetic data. No real emails are sent or received from the open internet.
                 </span>
              </div>
           </div>
        </div>
      )}

      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 bg-slate-800 text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium animate-in slide-in-from-bottom-5 z-50">
           {notification}
        </div>
      )}
    </div>
  );
};

export default App;