/**
 * Home page - Chat screen
 */

import { useState } from 'react';
import { NavLink } from 'react-router';
import type { Route } from './+types/home';
import { useChat, usePatients } from '~/lib/hooks';
import { ChatContainer, ChatInput } from '~/components/chat';
import { Select } from '~/components/ui';
import { cn } from '~/lib/utils/cn';

const navItems = [
  {
    to: '/',
    label: 'Chat',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path fillRule="evenodd" d="M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97Z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    to: '/activities/breathing',
    label: 'Breathing',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm0 8.625a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25ZM15.375 12a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0ZM7.5 10.875a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    to: '/activities/walking',
    label: 'Walking',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm4.28 10.28a.75.75 0 0 0 0-1.06l-3-3a.75.75 0 1 0-1.06 1.06l1.72 1.72H8.25a.75.75 0 0 0 0 1.5h5.69l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3Z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    to: '/activities/music',
    label: 'Music',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path fillRule="evenodd" d="M19.952 1.651a.75.75 0 0 1 .298.599V16.303a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.403-4.909l2.311-.66a1.5 1.5 0 0 0 1.088-1.442V6.994l-9 2.572v9.737a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.402-4.909l2.31-.66a1.5 1.5 0 0 0 1.088-1.442V5.25a.75.75 0 0 1 .544-.721l10.5-3a.75.75 0 0 1 .658.122Z" clipRule="evenodd" />
      </svg>
    ),
  },
];

export function meta({ }: Route.MetaArgs) {
  return [
    { title: 'AI Health Coach' },
    {
      name: 'description',
      content: 'Chat with your AI health coach for wellness guidance and activities',
    },
  ];
}

export default function Home() {
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const { patients, isLoading: patientsLoading } = usePatients();
  const { messages, isLoading, error, sendMessage } = useChat({
    patientId: selectedPatientId || undefined,
  });

  const patientOptions = patients.map((p) => ({
    value: p.id,
    label: `${p.name}${p.gender ? ` (${p.gender})` : ''}`,
  }));

  return (
    <div className="flex flex-col h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5 text-white"
                >
                  <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">Health Coach</h1>
                <p className="text-xs text-gray-400">AI-powered wellness</p>
              </div>
            </div>
            {/* Patient selector */}
            <div className="w-40">
              <Select
                options={patientOptions}
                value={selectedPatientId}
                onChange={setSelectedPatientId}
                placeholder="Select patient"
                disabled={patientsLoading}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Chat area */}
      <ChatContainer messages={messages} />

      {/* Error display */}
      {error && (
        <div className="px-4">
          <div className="max-w-lg mx-auto mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-400">
            {error}
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="px-4 pb-2">
        <div className="max-w-lg mx-auto">
          <ChatInput onSend={sendMessage} disabled={isLoading} />
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="sticky bottom-0 bg-slate-900/95 backdrop-blur-xl border-t border-slate-700/50 safe-area-inset-bottom">
        <div className="max-w-lg mx-auto px-4">
          <div className="flex justify-around py-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all',
                    isActive
                      ? 'text-indigo-400 bg-indigo-500/10'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                  )
                }
              >
                {item.icon}
                <span className="text-xs font-medium">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
