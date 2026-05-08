import React from 'react';
import { useStore } from '../../store/useStore';
import { ISSMap } from './ISSMap';
import { ISSStats } from './ISSStats';

export const ISSModule = () => {
  const { issPositions, astronauts } = useStore();

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-6">Live ISS Tracker</h2>
      <ISSStats />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ISSMap positions={issPositions} />
        </div>
        
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            People in Space
          </h3>
          <div className="space-y-3 overflow-y-auto max-h-[340px] pr-2 custom-scrollbar">
            {astronauts.length > 0 ? (
              astronauts.map((astro, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold">
                    {astro.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold">{astro.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Craft: {astro.craft}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500">Loading astronauts...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
