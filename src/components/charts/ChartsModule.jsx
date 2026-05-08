import React, { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { format } from 'date-fns';

const COLORS = ['#aa3bff', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

export const ChartsModule = () => {
  const { issSpeeds, newsArticles } = useStore();

  const formattedSpeeds = useMemo(() => {
    return issSpeeds.map((s) => ({
      time: format(new Date(s.timestamp * 1000), 'HH:mm:ss'),
      speed: Math.round(s.speed),
    }));
  }, [issSpeeds]);

  const newsDistribution = useMemo(() => {
    const dist = {};
    newsArticles.forEach((article) => {
      const sourceName = article.source.name || 'Unknown';
      dist[sourceName] = (dist[sourceName] || 0) + 1;
    });
    return Object.keys(dist).map((key) => ({
      name: key,
      value: dist[key],
    })).sort((a, b) => b.value - a.value).slice(0, 5); // top 5 sources
  }, [newsArticles]);

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-6">Data Visualizations</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* ISS Speed Line Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold mb-4">ISS Speed (km/h)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={formattedSpeeds}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  domain={['dataMin - 1000', 'dataMax + 1000']} 
                  tickFormatter={(val) => `${val/1000}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="speed" 
                  stroke="#aa3bff" 
                  strokeWidth={3} 
                  dot={{ r: 3, fill: '#aa3bff' }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* News Distribution Pie Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold mb-4">News Source Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={newsDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {newsDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
