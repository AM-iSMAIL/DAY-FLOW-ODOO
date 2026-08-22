import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { SidebarProvider } from '../../context/SidebarContext';

export const AppLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-['Inter'] selection:bg-indigo-500 selection:text-white">
        <Navbar />
        <div className="flex flex-1 relative">
          <Sidebar />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full transition-all duration-250 ease-out">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
