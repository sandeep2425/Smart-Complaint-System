import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';

const COLORS = ['#00e5ff', '#a78bfa', '#f59e0b', '#10b981', '#ef4444'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#0d1526',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        padding: '10px 14px',
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '0.8rem',
        color: '#fff',
      }}>
        {label && <p style={{ margin: '0 0 4px', color: 'rgba(255,255,255,0.5)' }}>{label}</p>}
        {payload.map((p) => (
          <p key={p.name} style={{ margin: 0, color: p.color || '#00e5ff' }}>
            {p.name}: <strong>{p.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function DepartmentBarChart({ data }) {
  return (
    <ChartCard title="Complaints by Department">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: -20, right: 10 }}>
          <XAxis dataKey="department" tick={tickStyle} axisLine={axisStyle} tickLine={false} />
          <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" fill="#00e5ff" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function StatusPieChart({ data }) {
  return (
    <ChartCard title="Status Breakdown">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={48}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend formatter={(v) => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.78rem', fontFamily: "'DM Sans'" }}>{v}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ResolutionLineChart({ data }) {
  return (
    <ChartCard title="Weekly Complaints Filed">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ left: -20, right: 10 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="week" tick={tickStyle} axisLine={axisStyle} tickLine={false} />
          <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey="complaints" stroke="#00e5ff" strokeWidth={2} dot={{ r: 3, fill: '#00e5ff' }} />
          <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} dot={{ r: 3, fill: '#10b981' }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function ChartCard({ title, children }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '12px',
      padding: '1.25rem',
    }}>
      <h3 style={{
        fontFamily: "'Syne', sans-serif",
        fontSize: '0.85rem',
        fontWeight: 700,
        color: 'rgba(255,255,255,0.5)',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        margin: '0 0 1rem',
      }}>{title}</h3>
      {children}
    </div>
  );
}

const tickStyle = { fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: "'DM Sans'" };
const axisStyle = { stroke: 'rgba(255,255,255,0.1)' };
