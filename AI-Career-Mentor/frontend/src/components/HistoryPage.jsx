import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api';

function HistoryPage({ onSelect }) {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await axios.get('http://localhost:5000/api/communication/history');
        setHistory(response.data.assessments || []);
      } catch (err) {
        setError('Unable to load history.');
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  async function handleDelete(id) {
    try {
      await axios.delete(`http://localhost:5000/api/communication/history/${id}`);
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError('Unable to delete assessment.');
    }
  }

  return (
    <section className="mt-10 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/40">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-cyan-300">Assessment History</h2>
          <p className="mt-2 text-slate-300">Review previous reports, compare scores, and manage saved assessments.</p>
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-slate-400">Loading history...</p>
      ) : (
        <div className="mt-6 space-y-4">
          {history.length === 0 ? (
            <p className="text-slate-400">No saved assessments yet.</p>
          ) : (
            history.map((item) => (
              <div key={item._id} className="rounded-3xl border border-slate-700 bg-slate-950/90 p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                    <h3 className="mt-2 text-xl font-semibold text-slate-100">Score: {item.score}</h3>
                    <p className="mt-1 text-slate-400">WPM: {item.metrics.wpm} • Fluency: {item.metrics.fluency} • Pronunciation: {item.metrics.pronunciation}</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(item);
                        navigate('/');
                      }}
                      className="rounded-3xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="rounded-3xl bg-rose-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-rose-400"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}
    </section>
  );
}

export default HistoryPage;
