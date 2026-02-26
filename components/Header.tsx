
import React, { useState, useEffect } from 'react';
import { Monitor, User, Clock, ShieldCheck } from 'lucide-react';

const Header: React.FC = () => {
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[#0f172a] border-b border-slate-800 p-2 flex flex-col gap-1">
      <div className="flex items-center gap-4 text-xs text-slate-400 px-2">
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span>Window</span>
        <span>Help</span>
      </div>
      
      <div className="flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="bg-red-500 p-1 rounded">
            <Monitor size={20} className="text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            CASEBOY VDJ <span className="text-xs text-slate-500 font-normal ml-2">v4.2.0</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-green-900/30 text-green-400 px-3 py-1 rounded-full border border-green-800/50 text-xs">
            <ShieldCheck size={14} />
            <span>Developer Mode - No Trial Restrictions</span>
          </div>

          <div className="flex items-center gap-4 text-sm font-medium">
            <div className="flex items-center gap-1.5 text-green-400">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
              <span>Ready</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <User size={14} className="text-blue-400" />
              <span>Developer</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Clock size={14} className="text-orange-400" />
              <span>{time}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
