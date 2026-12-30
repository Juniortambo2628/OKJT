import React from 'react';
import { TrendingUp } from 'lucide-react';

export default function StatCard({ icon, label, value, color }) {
    return (
        <div 
            className="okjt-panel p-6 rounded-2xl ring-1 ring-inset ring-tone-100 transition-all hover:scale-[1.02]"
            style={{ 
              background: 'white',
            }}
        >
            <div className="flex items-center justify-between mb-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: `${color}15` }}
              >
                {React.cloneElement(icon, { style: { color } })}
              </div>
              <TrendingUp className="w-5 h-5 text-positive" />
            </div>
            <p className="text-3xl font-semibold mb-1 text-body">
              {value}
            </p>
            <p className="text-sm text-muted">
              {label}
            </p>
        </div>
    );
}
