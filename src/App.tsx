/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { PendingApprovals } from './components/PendingApprovals';
import { ActiveCreators } from './components/ActiveCreators';
import { PendingBrands } from './components/PendingBrands';
import { ActiveBrands } from './components/ActiveBrands';
import { CreatorDashboard } from './components/CreatorDashboard';

export default function App() {
  const [currentView, setCurrentView] = useState<'pending' | 'active' | 'pending_brands' | 'active_brands' | 'creator_dashboard'>('pending');

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-100 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      <main className="flex-1 flex flex-col bg-white overflow-y-auto p-8">
        {currentView === 'pending' && <PendingApprovals />}
        {currentView === 'active' && <ActiveCreators />}
        {currentView === 'pending_brands' && <PendingBrands />}
        {currentView === 'active_brands' && <ActiveBrands />}
        {currentView === 'creator_dashboard' && <CreatorDashboard />}
      </main>
    </div>
  );
}
