import { useState, useEffect } from 'react';
import { dimensionLabels, Dimension } from '../data/quizQuestions';
import { useHumanProof } from '../context/HumanProofContext';

interface JournalEntry {
  id: string;
  date: string;
  dimension: Dimension;
  title: string;
  body: string;
  tags: string[];
  humanScore: number | null;
}

const STORAGE_KEY = 'hp_journal_entries';

const loadEntries = (): JournalEntry[] => JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
const saveEntries = (entries: JournalEntry[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));

const dimColors: Record<Dimension, string> = {
  empathic: 'var(--cyan)',
  moral: 'var(--violet-light)',
  creative: 'var(--emerald)',
  physical: 'var(--orange)',
  social: 'var(--yellow)',
  contextual: 'var(--red)',
};

function uuid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function HumanEdgeJournal({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { state } = useHumanProof();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [filterDim, setFilterDim] = useState<Dimension | 'all'>('all');
  const [filterTag, setFilterTag] = useState('');
  const [searchText, setSearchText] = useState('');

  const [form, setForm] = useState<{ dimension: Dimension; title: string; body: string; tags: string }>({
    dimension: 'empathic',
    title: '',
    body: '',
    tags: '',
  });

  useEffect(() => {
    setEntries(loadEntries());
  }, []);

  const handleSubmit = () => {
    if (!form.title.trim() || !form.body.trim()) return;
    const newEntry: JournalEntry = {
      id: uuid(),
      date: new Date().toISOString().split('T')[0],
      dimension: form.dimension,
      title: form.title.trim(),
      body: form.body.trim(),
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      humanScore: state.humanScore,
    };
    const updated = [newEntry, ...entries];
    setEntries(updated);
    saveEntries(updated);
    setShowModal(false);
    setForm({ dimension: 'empathic', title: '', body: '', tags: '' });
  };

  const deleteEntry = (id: string) => {
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    saveEntries(updated);
  };

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(0, 245, 255);
    doc.text('HumanProof — My Human Edge Report', 20, 20);
    doc.setFontSize(10);
    doc.setTextColor(144, 144, 170);
    doc.text(`Generated ${new Date().toLocaleDateString()}  ·  ${entries.length} moments logged`, 20, 30);

    let y = 45;
    entries.forEach((entry, i) => {
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFontSize(13);
      doc.setTextColor(232, 232, 240);
      doc.text(`${i + 1}. ${entry.title}`, 20, y);
      y += 7;
      doc.setFontSize(9);
      doc.setTextColor(144, 144, 170);
      doc.text(`${entry.date}  ·  ${dimensionLabels[entry.dimension]}${entry.humanScore ? `  ·  Human Score: ${entry.humanScore}` : ''}`, 20, y);
      y += 7;
      doc.setFontSize(10);
      doc.setTextColor(200, 200, 210);
      const lines = doc.splitTextToSize(entry.body, 170);
      lines.forEach((line: string) => {
        if (y > 265) { doc.addPage(); y = 20; }
        doc.text(line, 20, y);
        y += 6;
      });
      if (entry.tags.length > 0) {
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 120);
        doc.text(`Tags: ${entry.tags.join(', ')}`, 20, y);
        y += 5;
      }
      y += 8;
      doc.setDrawColor(50, 50, 80);
      doc.line(20, y - 4, 190, y - 4);
    });

    doc.save('my-human-edge-report.pdf');
  };

  const filtered = entries.filter(e => {
    const dimOk = filterDim === 'all' || e.dimension === filterDim;
    const tagOk = !filterTag || e.tags.some(t => t.toLowerCase().includes(filterTag.toLowerCase()));
    const searchOk = !searchText || e.title.toLowerCase().includes(searchText.toLowerCase()) || e.body.toLowerCase().includes(searchText.toLowerCase());
    return dimOk && tagOk && searchOk;
  });

  return (
    <div style={{ padding: '40px 0', maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div className="reveal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ width: 4, height: 32, background: 'var(--emerald)', borderRadius: 2 }} />
            <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', color: 'var(--emerald)' }}>Human Edge Journal</h2>
          </div>
          <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginLeft: 16 }}>
            You've logged <strong style={{ color: 'var(--text)' }}>{entries.length}</strong> human-edge moment{entries.length !== 1 ? 's' : ''}.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {entries.length > 0 && (
            <button
              onClick={exportPDF}
              style={{ background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text2)', borderRadius: 8, padding: '8px 16px', fontFamily: 'var(--mono)', fontSize: '0.75rem', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em' }}
            >
              Export PDF
            </button>
          )}
          <button
            onClick={() => setShowModal(true)}
            style={{ background: 'var(--emerald)', color: 'var(--bg)', border: 'none', borderRadius: 8, padding: '8px 20px', fontFamily: 'var(--mono)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
          >
            + New Entry
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
        <input
          type="text"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          placeholder="Search entries…"
          style={{ flex: 1, minWidth: 180, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.85rem', outline: 'none' }}
        />
        <select
          value={filterDim}
          onChange={e => setFilterDim(e.target.value as Dimension | 'all')}
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.85rem', outline: 'none', cursor: 'pointer' }}
        >
          <option value="all">All Dimensions</option>
          {(Object.keys(dimensionLabels) as Dimension[]).map(d => (
            <option key={d} value={d}>{dimensionLabels[d]}</option>
          ))}
        </select>
        <input
          type="text"
          value={filterTag}
          onChange={e => setFilterTag(e.target.value)}
          placeholder="Filter by tag…"
          style={{ minWidth: 140, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.85rem', outline: 'none' }}
        />
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 12 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>✍️</div>
          <div style={{ color: 'var(--text)', fontWeight: 500, marginBottom: 8 }}>
            {entries.length === 0 ? 'Start your human edge story' : 'No matching entries'}
          </div>
          <div style={{ color: 'var(--text2)', fontSize: '0.875rem', maxWidth: 400, margin: '0 auto' }}>
            {entries.length === 0
              ? 'Log moments where your human skills made a real difference — empathy, judgment, creativity, presence.'
              : 'Try different search terms or clear your filters.'}
          </div>
          {entries.length === 0 && (
            <button
              onClick={() => setShowModal(true)}
              style={{ marginTop: 20, background: 'var(--emerald)', color: 'var(--bg)', border: 'none', borderRadius: 8, padding: '10px 24px', fontFamily: 'var(--mono)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase' }}
            >
              Log First Moment
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map(entry => {
            const dimColor = dimColors[entry.dimension];
            return (
              <div key={entry.id} style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${dimColor}30`, borderRadius: 12, padding: '20px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ color: 'var(--text)', fontWeight: 600, fontSize: '1rem', marginBottom: 6 }}>{entry.title}</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.7rem', padding: '2px 10px', borderRadius: 4, background: `${dimColor}15`, color: dimColor, border: `1px solid ${dimColor}40` }}>
                        {dimensionLabels[entry.dimension]}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text2)', fontFamily: 'var(--mono)' }}>{entry.date}</span>
                      {entry.humanScore != null ? (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text2)', fontFamily: 'var(--mono)' }}>Human Score: {entry.humanScore}</span>
                      ) : (
                        <button
                          onClick={() => onNavigate?.('quiz')}
                          style={{ background: 'none', border: '1px solid rgba(0,245,255,0.3)', color: 'var(--cyan)', borderRadius: 6, padding: '2px 10px', fontFamily: 'var(--mono)', fontSize: '0.65rem', cursor: 'pointer', letterSpacing: '0.03em' }}
                        >
                          Take the Human Index quiz →
                        </button>
                      )}
                    </div>
                  </div>
                  <button onClick={() => deleteEntry(entry.id)} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: '1rem', opacity: 0.5, padding: '4px 8px' }} title="Delete entry">×</button>
                </div>
                <p style={{ color: 'var(--text2)', fontSize: '0.875rem', lineHeight: 1.7, margin: '10px 0' }}>{entry.body}</p>
                {entry.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {entry.tags.map(tag => (
                      <span key={tag} style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 4, background: 'rgba(255,255,255,0.05)', color: 'var(--text2)', border: '1px solid var(--border)' }}>#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New Entry Modal */}
      {showModal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div style={{ background: '#0F0F2A', border: '1px solid var(--border2)', borderRadius: 16, padding: 32, width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontFamily: 'var(--mono)', color: 'var(--emerald)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>New Human Edge Moment</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Dimension</label>
                <select
                  value={form.dimension}
                  onChange={e => setForm(f => ({ ...f, dimension: e.target.value as Dimension }))}
                  style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.875rem', outline: 'none' }}
                >
                  {(Object.entries(dimensionLabels) as [Dimension, string][]).map(([d, label]) => (
                    <option key={d} value={d}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Resolved team conflict"
                  style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.875rem', outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>What happened?</label>
                <textarea
                  value={form.body}
                  onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                  placeholder="Describe the moment where your human skills made a difference…"
                  rows={5}
                  style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.875rem', outline: 'none', resize: 'vertical', lineHeight: 1.6 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Tags (comma separated)</label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                  placeholder="e.g. leadership, conflict resolution"
                  style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', fontFamily: 'var(--body)', fontSize: '0.875rem', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button
                  onClick={() => setShowModal(false)}
                  style={{ flex: 1, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text2)', borderRadius: 8, padding: '11px', fontFamily: 'var(--mono)', fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  style={{ flex: 2, background: 'var(--emerald)', color: 'var(--bg)', border: 'none', borderRadius: 8, padding: '11px', fontFamily: 'var(--mono)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
                >
                  Save Moment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
