import { useState, useEffect, useMemo, useRef } from 'react';
import './index.css';

// ─── Caminho base (compatível com GitHub Pages) ─────────────────────────────
const BASE = import.meta.env.BASE_URL;

// ─── Mapeamentos PT-BR ──────────────────────────────────────────────────────
const BODY_PARTS = [
  { key: 'all',         label: 'Todos',           emoji: '🏋️' },
  { key: 'chest',       label: 'Peito',           emoji: '💪' },
  { key: 'back',        label: 'Costas',          emoji: '🔙' },
  { key: 'shoulders',   label: 'Ombros',          emoji: '🏊' },
  { key: 'upper arms',  label: 'Braços',          emoji: '💪' },
  { key: 'lower arms',  label: 'Antebraços',      emoji: '🤲' },
  { key: 'upper legs',  label: 'Pernas',          emoji: '🦿' },
  { key: 'lower legs',  label: 'Panturrilhas',    emoji: '🦵' },
  { key: 'waist',       label: 'Core / Abdômen',  emoji: '🎯' },
  { key: 'cardio',      label: 'Cardio',          emoji: '❤️' },
  { key: 'neck',        label: 'Pescoço',         emoji: '🧣' },
];

const DIFFICULTIES = [
  { key: 'all',           label: 'Todos níveis',   emoji: '🎚️' },
  { key: 'Iniciante',     label: 'Iniciante',      emoji: '🟢' },
  { key: 'Intermediário', label: 'Intermediário',  emoji: '🟡' },
  { key: 'Avançado',      label: 'Avançado',       emoji: '🔴' },
];

const LOCATIONS = [
  { key: 'all',  label: 'Todos os locais',  emoji: '📍' },
  { key: 'home', label: 'Em casa',          emoji: '🏠' },
  { key: 'gym',  label: 'Academia',         emoji: '🏟️' },
];

const BODY_PART_PT = Object.fromEntries(BODY_PARTS.map(b => [b.key, b.label]));

// ─── App ────────────────────────────────────────────────────────────────────
function App() {
  const [exercises, setExercises]    = useState([]);
  const [loading, setLoading]        = useState(true);
  const [error, setError]            = useState(null);

  const [search, setSearch]          = useState('');
  const [bodyPart, setBodyPart]      = useState('all');
  const [difficulty, setDifficulty]  = useState('all');
  const [location, setLocation]      = useState('all');

  const [selected, setSelected]      = useState(null);
  const [page, setPage]              = useState(1);
  const PAGE_SIZE = 36;

  const [favorites, setFavorites]    = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('favorites') || '[]')); }
    catch { return new Set(); }
  });
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Persistir favoritos
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify([...favorites]));
  }, [favorites]);

  // Carregar dados
  useEffect(() => {
    fetch(`${BASE}dataset/exercises_ptbr.json`)
      .then(r => { if (!r.ok) throw new Error('Falha ao carregar'); return r.json(); })
      .then(data => { setExercises(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  // Filtrar
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return exercises.filter(ex => {
      if (showFavoritesOnly && !favorites.has(ex.id)) return false;
      if (bodyPart !== 'all' && ex.body_part !== bodyPart) return false;
      if (difficulty !== 'all' && ex.difficulty !== difficulty) return false;
      if (location === 'home' && ex.is_gym) return false;
      if (location === 'gym' && !ex.is_gym) return false;
      if (term) {
        const hay = `${ex.name_pt} ${ex.name} ${ex.target_pt || ''} ${ex.equipment_pt || ''} ${ex.body_part_pt || ''}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [exercises, search, bodyPart, difficulty, location, showFavoritesOnly, favorites]);

  // Paginação
  useEffect(() => { setPage(1); }, [search, bodyPart, difficulty, location, showFavoritesOnly]);
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = visible.length < filtered.length;

  const sentinelRef = useRef(null);
  useEffect(() => {
    if (!hasMore) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) setPage(p => p + 1);
    }, { rootMargin: '300px' });
    if (sentinelRef.current) obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [hasMore]);

  const toggleFav = (id) => {
    setFavorites(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };

  const clearFilters = () => {
    setSearch(''); setBodyPart('all'); setDifficulty('all');
    setLocation('all'); setShowFavoritesOnly(false);
  };

  const activeFilterCount =
    (bodyPart !== 'all' ? 1 : 0) +
    (difficulty !== 'all' ? 1 : 0) +
    (location !== 'all' ? 1 : 0) +
    (showFavoritesOnly ? 1 : 0);

  const gifUrl = (ex) => `${BASE}dataset/${(ex.gif_url || '').replace(/^videos\//, '')}`;

  // ── Render ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <span className="spinner" />
          <p>Carregando exercícios…</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <p className="error">⚠️ Erro: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* ─ Topbar ─────────────────────────────────────────────────────────── */}
      <header className="topbar">
        <button
          className="hamburger"
          aria-label="Abrir filtros"
          onClick={() => setSidebarOpen(true)}
        >☰</button>

        <div className="brand">
          <span className="brand-logo">🏋️</span>
          <div className="brand-text">
            <h1>Treino Explorer</h1>
            <span className="brand-sub">{exercises.length} exercícios em PT-BR</span>
          </div>
        </div>

        <div className="search-wrap">
          <span className="search-icon">🔎</span>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar exercício, músculo ou equipamento…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')} aria-label="Limpar busca">×</button>
          )}
        </div>

        <button
          className={`fav-toggle ${showFavoritesOnly ? 'active' : ''}`}
          onClick={() => setShowFavoritesOnly(v => !v)}
          aria-label="Mostrar somente favoritos"
          title="Favoritos"
        >
          <span>{showFavoritesOnly ? '★' : '☆'}</span>
          <span className="fav-count">{favorites.size}</span>
        </button>
      </header>

      <div className="layout">
        {/* ─ Sidebar (filtros) ────────────────────────────────────────────── */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fechar filtros"
          >×</button>

          {/* Filtros ativos */}
          {activeFilterCount > 0 && (
            <div className="filter-summary">
              <span>{activeFilterCount} filtro{activeFilterCount > 1 ? 's' : ''} ativo{activeFilterCount > 1 ? 's' : ''}</span>
              <button onClick={clearFilters} className="clear-btn">Limpar</button>
            </div>
          )}

          {/* Local de treino */}
          <FilterGroup title="Local" icon="📍">
            <div className="pill-group">
              {LOCATIONS.map(loc => (
                <button
                  key={loc.key}
                  className={`pill ${location === loc.key ? 'active' : ''}`}
                  onClick={() => setLocation(loc.key)}
                >
                  <span>{loc.emoji}</span> {loc.label}
                </button>
              ))}
            </div>
          </FilterGroup>

          {/* Dificuldade */}
          <FilterGroup title="Dificuldade" icon="🎚️">
            <div className="pill-group">
              {DIFFICULTIES.map(d => (
                <button
                  key={d.key}
                  className={`pill diff-${d.key.toLowerCase()} ${difficulty === d.key ? 'active' : ''}`}
                  onClick={() => setDifficulty(d.key)}
                >
                  <span>{d.emoji}</span> {d.label}
                </button>
              ))}
            </div>
          </FilterGroup>

          {/* Parte do corpo */}
          <FilterGroup title="Grupo muscular" icon="💪">
            <div className="body-list">
              {BODY_PARTS.map(b => (
                <button
                  key={b.key}
                  className={`body-btn ${bodyPart === b.key ? 'active' : ''}`}
                  onClick={() => setBodyPart(b.key)}
                >
                  <span className="body-icon">{b.emoji}</span>
                  <span className="body-label">{b.label}</span>
                </button>
              ))}
            </div>
          </FilterGroup>
        </aside>

        {sidebarOpen && (
          <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
        )}

        {/* ─ Conteúdo ─────────────────────────────────────────────────────── */}
        <main className="content">
          <div className="results-bar">
            <div className="results-count">
              {filtered.length === 0 ? 'Nenhum exercício' :
               filtered.length === 1 ? '1 exercício' :
               `${filtered.length} exercícios`}
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="reset-link">limpar filtros</button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h2>Nenhum exercício encontrado</h2>
              <p>Tente remover algum filtro ou ajustar a busca.</p>
              <button className="btn-primary" onClick={clearFilters}>Limpar filtros</button>
            </div>
          ) : (
            <>
              <div className="grid">
                {visible.map(ex => (
                  <ExerciseCard
                    key={ex.id}
                    ex={ex}
                    isFav={favorites.has(ex.id)}
                    onClick={() => setSelected(ex)}
                    onFav={() => toggleFav(ex.id)}
                    gifUrl={gifUrl(ex)}
                  />
                ))}
              </div>
              {hasMore && (
                <div ref={sentinelRef} className="load-more">
                  <span className="spinner spinner-small" />
                  Carregando mais…
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ─ Modal ──────────────────────────────────────────────────────────── */}
      {selected && (
        <ExerciseModal
          ex={selected}
          gifUrl={gifUrl(selected)}
          isFav={favorites.has(selected.id)}
          onFav={() => toggleFav(selected.id)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

// ─── Subcomponentes ─────────────────────────────────────────────────────────
function FilterGroup({ title, icon, children }) {
  return (
    <section className="filter-group">
      <h3 className="filter-title">
        <span className="filter-title-icon">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

function ExerciseCard({ ex, isFav, onClick, onFav, gifUrl }) {
  return (
    <article className="card" onClick={onClick}>
      <div className="card-image">
        <img src={gifUrl} alt={ex.name_pt || ex.name} loading="lazy" />
        <button
          className={`card-fav ${isFav ? 'active' : ''}`}
          onClick={e => { e.stopPropagation(); onFav(); }}
          aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >{isFav ? '★' : '☆'}</button>
        <div className="card-badges">
          <span className={`badge diff diff-${ex.difficulty.toLowerCase().replace(/\s/g, '-').replace(/[áéíóúã]/g, c => ({á:'a',é:'e',í:'i',ó:'o',ú:'u','ã':'a'}[c]||c))}`}>
            {ex.difficulty}
          </span>
          <span className={`badge loc ${ex.is_gym ? 'gym' : 'home'}`}>
            {ex.is_gym ? '🏟️ Academia' : '🏠 Casa'}
          </span>
        </div>
      </div>
      <div className="card-body">
        <h3 className="card-title">{ex.name_pt || ex.name}</h3>
        <div className="card-meta">
          <span className="meta-target">🎯 {ex.target_pt || ex.target}</span>
          <span className="meta-equip">🏋️ {ex.equipment_pt || ex.equipment}</span>
        </div>
      </div>
    </article>
  );
}

function ExerciseModal({ ex, gifUrl, isFav, onFav, onClose }) {
  const [tab, setTab] = useState('steps');

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const steps = ex.instruction_steps_pt || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fechar">×</button>

        <div className="modal-media">
          <img src={gifUrl} alt={ex.name_pt || ex.name} />
        </div>

        <div className="modal-body">
          <div className="modal-header">
            <h2>{ex.name_pt || ex.name}</h2>
            <button
              className={`fav-btn-lg ${isFav ? 'active' : ''}`}
              onClick={onFav}
              aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            >{isFav ? '★' : '☆'}</button>
          </div>
          {ex.name_pt && ex.name_pt.toLowerCase() !== ex.name.toLowerCase() && (
            <p className="modal-name-en">{ex.name}</p>
          )}

          <div className="modal-badges">
            <span className={`badge diff diff-${ex.difficulty.toLowerCase()}`}>{ex.difficulty}</span>
            <span className={`badge loc ${ex.is_gym ? 'gym' : 'home'}`}>
              {ex.is_gym ? '🏟️ Academia' : '🏠 Em casa'}
            </span>
          </div>

          <div className="info-grid">
            <Info icon="📍" label="Parte do corpo" value={ex.body_part_pt || BODY_PART_PT[ex.body_part] || ex.body_part} />
            <Info icon="🎯" label="Músculo principal" value={ex.target_pt || ex.target} />
            <Info icon="🏋️" label="Equipamento" value={ex.equipment_pt || ex.equipment} />
            <Info
              icon="💪"
              label="Músculos secundários"
              value={(ex.secondary_muscles_pt || ex.secondary_muscles || []).join(', ') || '—'}
            />
          </div>

          <div className="tabs">
            <button
              className={`tab ${tab === 'steps' ? 'active' : ''}`}
              onClick={() => setTab('steps')}
            >📋 Como executar</button>
            <button
              className={`tab ${tab === 'equip' ? 'active' : ''}`}
              onClick={() => setTab('equip')}
            >🔧 Sobre o equipamento</button>
          </div>

          <div className="tab-content">
            {tab === 'steps' ? (
              steps.length > 0 ? (
                <ol className="steps">
                  {steps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              ) : (
                <p className="muted">Instruções não disponíveis.</p>
              )
            ) : (
              <div className="equip-info">
                <div className="equip-header">
                  <span className="equip-icon-lg">🏋️</span>
                  <span>{ex.equipment_pt || ex.equipment}</span>
                </div>
                <p>
                  {ex.equipment_how_to ||
                   'Consulte um profissional de educação física para aprender a usar este equipamento corretamente.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value }) {
  return (
    <div className="info-item">
      <span className="info-label">{icon} {label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
}

export default App;
