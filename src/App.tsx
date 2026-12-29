import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './pages/AuthModal';
import { TranslatePage } from './pages/TranslatePage';
import { LearnPage } from './pages/LearnPage';
import { DictionaryPage } from './pages/DictionaryPage';
import { HistoryPage } from './pages/HistoryPage';
import { AdminPage } from './pages/AdminPage';
import { SignItem } from './types';

function GestureXApp() {
  const [activeTab, setActiveTab] = useState<string>('translate');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [selectedSignModal, setSelectedSignModal] = useState<SignItem | null>(null);
  const [translateQuery, setTranslateQuery] = useState<string>('Hello, how are you?');

  const handleTranslateWord = (phrase: string) => {
    setTranslateQuery(phrase);
    setActiveTab('translate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayTranslation = (text: string) => {
    setTranslateQuery(text);
    setActiveTab('translate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSignDetail = (sign: SignItem) => {
    setSelectedSignModal(sign);
    setActiveTab('dictionary');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'translate' && (
          <TranslatePage
            onSelectSignDetail={handleSelectSignDetail}
            initialQuery={translateQuery}
          />
        )}

        {activeTab === 'learn' && <LearnPage />}

        {activeTab === 'dictionary' && (
          <DictionaryPage
            onTranslateWord={handleTranslateWord}
            selectedSignModal={selectedSignModal}
            setSelectedSignModal={setSelectedSignModal}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage onReplayTranslation={handleReplayTranslation} />
        )}

        {activeTab === 'admin' && <AdminPage />}
      </main>

      <Footer onNavigate={tab => setActiveTab(tab)} />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <GestureXApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
