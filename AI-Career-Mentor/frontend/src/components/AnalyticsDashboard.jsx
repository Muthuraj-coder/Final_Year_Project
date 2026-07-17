import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import axios from '../api';

const COLORS = ['#22c55e', '#38bdf8', '#facc15', '#fb7185'];

function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const response = await axios.get('http://localhost:5000/api/communication/analytics');
        setAnalytics(response.data.analytics);
      } catch (err) {
        setError('Unable to load analytics.');
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return <p className="mt-6 text-slate-400">Loading analytics...</p>;
  }

  if (error) {
    return <p className="mt-6 text-rose-400">{error}</p>;
  }

  const chartData = analytics?.trend || [];
  const scoreDistribution = [
    { name: 'Average Score', value: analytics.averageScore },
    { name: 'Pronunciation', value: analytics.averagePronunciation },
    { name: 'Fluency', value: analytics.averageFluency },
  ];

  return (
    <section className="mt-10 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/40">
      <h2 className="text-2xl font-semibold text-cyan-300">Analytics Dashboard</h2>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-slate-950/90 p-6 text-center">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Total Assessments</div>
          <div className="mt-4 text-4xl font-semibold text-slate-100">{analytics.totalAssessments}</div>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-6 text-center">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Average Score</div>
          <div className="mt-4 text-4xl font-semibold text-cyan-300">{analytics.averageScore}</div>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-6 text-center">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Best Score</div>
          <div className="mt-4 text-4xl font-semibold text-emerald-400">{analytics.bestScore}</div>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-slate-950/90 p-6 text-center">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Avg WPM</div>
          <div className="mt-4 text-3xl font-semibold text-slate-100">{analytics.averageWpm}</div>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-6 text-center">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Avg Fluency</div>
          <div className="mt-4 text-3xl font-semibold text-slate-100">{analytics.averageFluency}</div>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-6 text-center">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Avg Pronunciation</div>
          <div className="mt-4 text-3xl font-semibold text-slate-100">{analytics.averagePronunciation}</div>
        </div>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-slate-950/90 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-100">Score Trend</h3>
              <p className="mt-1 text-sm text-slate-400">Recent assessment scores over time.</p>
            </div>
          </div>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="#334155" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8' }} />
                <YAxis tick={{ fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
                <Line type="monotone" dataKey="score" stroke="#22c55e" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Average performance mix</h3>
            <p className="mt-1 text-sm text-slate-400">Normalized average values across score, pronunciation, and fluency.</p>
          </div>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={scoreDistribution} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={4}>
                  {scoreDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="mt-8 rounded-3xl bg-slate-950/90 p-6">
        <h3 className="text-lg font-semibold text-slate-100">Recent Activity</h3>
        <div className="mt-4 space-y-3">
          {analytics.recentActivity.map((item) => (
            <div key={item.id} className="rounded-3xl border border-slate-700 bg-slate-900/80 p-4 text-slate-300">
              <div className="flex items-center justify-between gap-4">
                <span>{new Date(item.createdAt).toLocaleString()}</span>
                <span className="font-semibold text-slate-100">{item.score}</span>
              </div>
              <div className="mt-2 text-sm text-slate-400">WPM {item.wpm} • Accuracy {item.readingAccuracy}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AnalyticsDashboard;
