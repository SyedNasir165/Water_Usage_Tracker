import React, { useState } from 'react';
import Sidebar from './Sidebar';
import SettingsModal from './SettingsModal';
import { Menu } from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex">
      <Sidebar isOpen={sidebarOpen} toggle={() => setSidebarOpen(!sidebarOpen)} />
      
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <header className="flex lg:hidden items-center mb-6">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <Menu />
          </button>
        </header>
        {children}
      </main>
      <SettingsModal />
    </div>
  );
};

export default Layout;
