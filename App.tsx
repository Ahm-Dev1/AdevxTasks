import React from 'react';
import KanbanBoard from './components/KanbanBoard';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-100 text-gray-800">
      <header className="bg-slate-800 shadow-lg">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-white">Adevx Consultants</h1>
        </div>
      </header>
      <main className="p-2 sm:p-6 lg:p-8">
        <KanbanBoard />
      </main>
    </div>
  );
};

export default App;