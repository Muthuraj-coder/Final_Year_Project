import { useEffect, useState } from 'react';
import { BrowserRouter as Router, NavLink, Route, Routes } from 'react-router-dom';
import CommunicationAssessment from './components/CommunicationAssessment';
import AssessmentResult from './components/AssessmentResult';
import HistoryPage from './components/HistoryPage';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import axios from './api';

function App() {
  const [result, setResult] = useState(null);
  const [apiHealthy, setApiHealthy] = useState(false);

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await axios.get('/api/communication/health');
        setApiHealthy(!!response.data?.success);
      } catch (err) {
        setApiHealthy(false);
      }
    }

    checkHealth();
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-6xl p-6">
          <header className="mb-10 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/40">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-4xl font-semibold text-cyan-300">AI Career Mentor</h1>
                <p className="mt-3 text-slate-300 max-w-3xl">
                  Voice-based communication assessment for professional reading, pronunciation, fluency, and confidence.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-2 text-sm font-semibold ${apiHealthy ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-slate-950'}`}>
                  {apiHealthy ? 'API Online' : 'API Offline'}
                </span>
                <nav className="flex flex-wrap gap-3">
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `rounded-3xl px-5 py-3 text-sm font-semibold transition ${
                      isActive ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                    }`
                  }
                >
                  Home
                </NavLink>
                <NavLink
                  to="/history"
                  className={({ isActive }) =>
                    `rounded-3xl px-5 py-3 text-sm font-semibold transition ${
                      isActive ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                    }`
                  }
                >
                  History
                </NavLink>
                <NavLink
                  to="/analytics"
                  className={({ isActive }) =>
                    `rounded-3xl px-5 py-3 text-sm font-semibold transition ${
                      isActive ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                    }`
                  }
                >
                  Analytics
                </NavLink>
                </nav>
              </div>
            </div>
          </header>

          <Routes>
            <Route
              path="/"
              element={
                <>
                  <CommunicationAssessment onResult={setResult} />
                  {result && <AssessmentResult result={result} />}
                </>
              }
            />
            <Route
              path="/history"
              element={<HistoryPage onSelect={setResult} />}
            />
            <Route path="/analytics" element={<AnalyticsDashboard />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
