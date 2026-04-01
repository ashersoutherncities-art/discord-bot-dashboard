import { ReactNode } from 'react';

interface StatusCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  valueColor?: string;
  subtext?: string;
}

export default function StatusCard({
  title,
  value,
  icon,
  valueColor = 'text-slate-300',
  subtext,
}: StatusCardProps) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:border-slate-600 transition">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide">{title}</h3>
        <div className="text-slate-500">{icon}</div>
      </div>
      <div className={`text-3xl font-bold ${valueColor}`}>{value}</div>
      {subtext && <p className="text-xs text-slate-500 mt-2">{subtext}</p>}
    </div>
  );
}
