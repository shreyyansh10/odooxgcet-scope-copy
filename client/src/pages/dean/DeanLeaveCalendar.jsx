import React, { useEffect, useMemo, useState } from 'react';
import DeanDashboardHeader from '../../components/dean/DeanDashboardHeader';
import DeanSidebar from '../../components/dean/DeanSidebar';
import DashboardFooter from '../../components/layout/DashboardFooter';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function DonutChart({ total, part }) {
  const size = 140;
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPart = Math.max(0, Math.min(part, total));
  const ratio = total > 0 ? clampedPart / total : 0;
  const dash = circumference * ratio;
  const gap = circumference - dash;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={stroke}
      />
      {/* Inner white disc to keep labels readable and not overlapping arcs */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius - stroke / 2 - 1}
        fill="#ffffff"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#06b6d4"
        strokeWidth={stroke}
        strokeDasharray={`${dash} ${gap}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="47%" dominantBaseline="middle" textAnchor="middle" className="fill-gray-700" style={{ fontSize: 16, fontWeight: 700 }}>
        {part}/{total}
      </text>
      <text x="50%" y="64%" dominantBaseline="middle" textAnchor="middle" className="fill-gray-500" style={{ fontSize: 11 }}>
        Absent Students
      </text>
    </svg>
  );
}

function MonthPicker({ year, month, onChange, onPrev, onNext }) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Previous month"
        className="px-2 py-1 border rounded bg-white hover:bg-gray-50"
        onClick={onPrev}
      >
        ←
      </button>
      <select
        className="border rounded px-2 py-1 bg-white"
        value={month}
        onChange={(e) => onChange({ year, month: Number(e.target.value) })}
      >
        {months.map((m, idx) => (
          <option key={m} value={idx + 1}>{m}</option>
        ))}
      </select>
      <input
        type="number"
        className="border rounded px-2 py-1 w-24"
        value={year}
        onChange={(e) => onChange({ year: Number(e.target.value), month })}
      />
      <button
        type="button"
        aria-label="Next month"
        className="px-2 py-1 border rounded bg-white hover:bg-gray-50"
        onClick={onNext}
      >
        →
      </button>
    </div>
  );
}

function CalendarGrid({ days, year, month }) {
  const firstDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const numDays = days.length;
  const weeks = [];
  let cells = [];

  // leading blanks
  for (let i = 0; i < firstDay; i++) cells.push(null);
  // day cells
  for (let d = 1; d <= numDays; d++) {
    cells.push(days[d - 1]);
  }
  // trailing blanks to complete rows
  while (cells.length % 7 !== 0) cells.push(null);

  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  return (
    <div className="w-full">
      <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold text-gray-500 mb-1">
        {dayNames.map((d) => (
          <div key={d} className="text-center">{d}</div>
        ))}
      </div>
      <div className="grid grid-rows-6 gap-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((cell, ci) => (
              <div key={ci} className={`min-h-[70px] rounded border ${cell ? 'bg-white' : 'bg-gray-50'} p-1`}>
                {cell && (
                  <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-semibold text-gray-700">{cell.day}</span>
                      <span className="text-[10px] text-gray-400">{cell.uniqueStudents} std</span>
                    </div>
                    <div className="mt-auto grid grid-cols-3 gap-0.5 text-center">
                      <div className="rounded bg-cyan-50 text-cyan-700 py-0.5 flex flex-col items-center">
                        <span className="text-[10px] leading-none">CL</span>
                        <span className="text-xs leading-none">{cell.CL}</span>
                      </div>
                      <div className="rounded bg-amber-50 text-amber-700 py-0.5 flex flex-col items-center">
                        <span className="text-[10px] leading-none">DL</span>
                        <span className="text-xs leading-none">{cell.DL}</span>
                      </div>
                      <div className="rounded bg-rose-50 text-rose-700 py-0.5 flex flex-col items-center">
                        <span className="text-[10px] leading-none">LWP</span>
                        <span className="text-xs leading-none">{cell.LWP}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SegmentedDonut({ segments }) {
  const size = 140;
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = Math.max(0, segments.reduce((s, seg) => s + (seg.value || 0), 0));
  let offset = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto shrink-0">
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
      {segments.map((seg, idx) => {
        const v = Math.max(0, seg.value || 0);
        const ratio = total > 0 ? v / total : 0;
        const dash = circumference * ratio;
        const gap = circumference - dash;
        const circle = (
          <circle
            key={seg.label || idx}
            cx={size/2}
            cy={size/2}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={stroke}
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
            transform={`rotate(-90 ${size/2} ${size/2})`}
          />
        );
        offset += dash;
        return circle;
      })}
      {/* Inner white disc for center labels */}
      <circle cx={size/2} cy={size/2} r={radius - stroke / 2 - 1} fill="#ffffff" />
      <text x="50%" y="45%" dominantBaseline="middle" textAnchor="middle" style={{ fontSize: 8, fontWeight: 600 }} className="fill-gray-700">
        <tspan x="50%" dy="0" fill="#06b6d4">CL={segments[0]?.value || 0}</tspan>
        <tspan x="50%" dy="1.2em" fill="#f59e0b">DL={segments[1]?.value || 0}</tspan>
        <tspan x="50%" dy="1.2em" fill="#ef4444">LWP={segments[2]?.value || 0}</tspan>
      </text>
    </svg>
  );
}

const DeanLeaveCalendar = () => {
  const now = new Date();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [ym, setYm] = useState({ year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 });
  const [data, setData] = useState({ days: [], monthUniqueAbsentStudents: 0, totalStudents: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fading, setFading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`${API_BASE}/dean/calendar?year=${ym.year}&month=${ym.month}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('Failed to load calendar');
        return r.json();
      })
      .then((json) => setData(json))
      .catch((e) => setError(e.message || 'Error'))
      .finally(() => setLoading(false));
  }, [ym.year, ym.month]);

  const goPrev = () => {
    setFading(true);
    setTimeout(() => {
      const m = ym.month - 1;
      if (m < 1) setYm({ year: ym.year - 1, month: 12 });
      else setYm({ year: ym.year, month: m });
      setFading(false);
    }, 120);
  };

  const goNext = () => {
    setFading(true);
    setTimeout(() => {
      const m = ym.month + 1;
      if (m > 12) setYm({ year: ym.year + 1, month: 1 });
      else setYm({ year: ym.year, month: m });
      setFading(false);
    }, 120);
  };

  const summary = useMemo(() => {
    const days = data.days || [];
    const totalCL = days.reduce((s, d) => s + (d.CL || 0), 0);
    const totalDL = days.reduce((s, d) => s + (d.DL || 0), 0);
    const totalLWP = days.reduce((s, d) => s + (d.LWP || 0), 0);
    const totalLeaves = days.reduce((s, d) => s + (d.total || 0), 0);
    const maxOnADay = days.reduce((m, d) => Math.max(m, d.total || 0), 0);
    return { totalCL, totalDL, totalLWP, totalLeaves, maxOnADay };
  }, [data.days]);

  return (
    <div className="w-screen h-screen bg-white flex flex-col overflow-hidden">
      <DeanDashboardHeader />
      <div className="flex flex-1 overflow-hidden relative">
        <DeanSidebar
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          activeItem="Leave Calendar"
        />
        <main className="flex-1 p-3 md:p-4 bg-gray-50 overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-gray-800">Leave Calendar</h2>
            <MonthPicker year={ym.year} month={ym.month} onChange={setYm} onPrev={goPrev} onNext={goNext} />
          </div>

          {error && (
            <div className="mb-3 p-2 rounded border border-rose-200 bg-rose-50 text-rose-700 text-sm">
              {error}
            </div>
          )}
          {loading && <div className="text-gray-500">Loading…</div>}

          {!loading && !error && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 h-full max-h-[calc(100vh-200px)]">
              <div className="xl:col-span-2 h-full overflow-hidden">
                <div className={`rounded-lg border bg-white p-2 h-full transition-opacity duration-150 ${fading ? 'opacity-60' : 'opacity-100'} overflow-hidden`}>
                  <div className="h-full">
                    <CalendarGrid days={data.days || []} year={ym.year} month={ym.month} />
                  </div>
                </div>
              </div>
              <div className="xl:col-span-1 flex flex-col gap-3 h-full overflow-hidden">
                <div className="rounded-lg border bg-white p-2 flex-shrink-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-1 whitespace-nowrap">Monthly Absence Summary</h3>
                      <DonutChart total={data.totalStudents || 0} part={data.monthUniqueAbsentStudents || 0} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-1 whitespace-nowrap">Leave Mix (CL/DL/LWP)</h3>
                      <div className="flex justify-center">
                        <SegmentedDonut
                          segments={[
                            { label: 'CL', value: summary.totalCL, color: '#06b6d4' },
                            { label: 'DL', value: summary.totalDL, color: '#f59e0b' },
                            { label: 'LWP', value: summary.totalLWP, color: '#ef4444' },
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border bg-white p-2 flex-shrink-0">
                  <h3 className="text-sm font-semibold text-gray-700 mb-1">Additional Info</h3>
                  <div className="text-xs text-gray-700 space-y-0.5">
                    <div><span className="text-gray-500">Total Students:</span> {data.totalStudents || 0}</div>
                    <div><span className="text-gray-500">Total Leaves Taken:</span> {summary.totalLeaves}</div>
                    <div><span className="text-gray-500">Max Leaves on a Single Day:</span> {summary.maxOnADay}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      <DashboardFooter />
    </div>
  );
};

export default DeanLeaveCalendar;


