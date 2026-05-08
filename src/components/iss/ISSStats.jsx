import React from 'react';
import { useStore } from '../../store/useStore';
import { Navigation, MapPin, Users, Activity } from 'lucide-react';

export const ISSStats = () => {
  const { issPositions, issSpeeds, astronautsCount, currentLocationName } = useStore();
  
  const currentPos = issPositions[issPositions.length - 1];
  const currentSpeed = issSpeeds.length > 0 ? issSpeeds[issSpeeds.length - 1].speed : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Location */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
          <MapPin className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Nearest Location</p>
          <p className="text-lg font-bold truncate max-w-[150px]" title={currentLocationName}>
            {currentLocationName}
          </p>
        </div>
      </div>

      {/* Coordinates */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
          <Navigation className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Coordinates</p>
          <p className="text-lg font-bold">
            {currentPos ? `${currentPos.lat.toFixed(2)}°, ${currentPos.lon.toFixed(2)}°` : 'Loading...'}
          </p>
        </div>
      </div>

      {/* Speed */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
        <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Current Speed</p>
          <p className="text-lg font-bold">
            {currentSpeed > 0 ? `${currentSpeed.toFixed(0)} km/h` : 'Calculating...'}
          </p>
        </div>
      </div>

      {/* Astronauts */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg">
          <Users className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">People in Space</p>
          <p className="text-lg font-bold">{astronautsCount > 0 ? astronautsCount : 'Loading...'}</p>
        </div>
      </div>
    </div>
  );
};
