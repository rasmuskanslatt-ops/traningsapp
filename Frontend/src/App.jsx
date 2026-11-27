import { useState, useEffect } from 'react';
import './App.css';

const DAYS = [
  { id: 1, name: 'Måndag' },
  { id: 2, name: 'Tisdag' },
  { id: 3, name: 'Onsdag' },
  { id: 4, name: 'Torsdag' },
  { id: 5, name: 'Fredag' },
  { id: 6, name: 'Lördag' },
  { id: 7, name: 'Söndag' },
];

const COLOR_OPTIONS = [
  { name: 'Blå', hex: '#3b82f6' },
  { name: 'Grön', hex: '#10b981' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Lila', hex: '#8b5cf6' },
  { name: 'Röd', hex: '#ef4444' },
];

const MUSCLE_GROUPS = [
  'Bröst',
  'Rygg',
  'Ben',
  'Axlar',
  'Armar',
  'Bål',
  'Övrigt',
];

// Byt ut '1234' till din egen hemliga PIN-kod för att låsa upp redigering
const ADMIN_PIN = '050608';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3001/workouts';

function App() {
  const [workouts, setWorkouts] = useState([]);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);

  // Admin-läge (sparas i webbläsaren så du slipper slå in koden vid varje omladdning)
  const [isAdmin, setIsAdmin] = useState(
    () => localStorage.getItem('traningsapp_admin') === 'true'
  );

  // Navigation & Sidopanel
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('week');

  // Formulär för nytt pass
  const [newTitle, setNewTitle] = useState('');
  const [newDay, setNewDay] = useState(1);
  const [newColor, setNewColor] = useState(COLOR_OPTIONS[0].hex);

  // Formulär för ny övning i detaljvyn
  const [exName, setExName] = useState('');
  const [exMuscle, setExMuscle] = useState(MUSCLE_GROUPS[0]);
  const [exSets, setExSets] = useState(3);
  const [exReps, setExReps] = useState(8);
  const [exWeight, setExWeight] = useState(50);

  // Val av dag i biblioteket
  const [assignDays, setAssignDays] = useState({});

  const toggleAdmin = () => {
    if (isAdmin) {
      setIsAdmin(false);
      localStorage.removeItem('traningsapp_admin');
    } else {
      const entered = window.prompt('Ange admin-kod för att redigera:');
      if (entered === ADMIN_PIN) {
        setIsAdmin(true);
        localStorage.setItem('traningsapp_admin', 'true');
      } else if (entered !== null) {
        alert('Fel kod.');
      }
    }
  };

  const fetchWorkouts = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setWorkouts(data);
    } catch (error) {
      console.error('Kunde inte hämta pass:', error);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const handleAddWorkout = async (e, toLibrary = false) => {
    e.preventDefault();
    if (!newTitle.trim() || !isAdmin) return;

    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        dayOfWeek: toLibrary ? null : Number(newDay),
        color: newColor,
      }),
    });

    setNewTitle('');
    fetchWorkouts();
  };

  const handleUpdateWorkoutDay = async (workoutId, dayOfWeek) => {
    if (!isAdmin) return;
    await fetch(`${API_URL}/${workoutId}/day`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dayOfWeek }),
    });
    fetchWorkouts();
  };

  const handleDeleteWorkout = async (workoutId) => {
    if (!isAdmin) return;
    await fetch(`${API_URL}/${workoutId}`, {
      method: 'DELETE',
    });
    fetchWorkouts();
  };

  const handleAddExercise = async (e) => {
    e.preventDefault();
    if (!exName.trim() || !selectedWorkoutId || !isAdmin) return;

    const setsArray = Array.from({ length: Number(exSets) }, () => ({
      reps: Number(exReps),
      weight: Number(exWeight),
    }));

    await fetch(`${API_URL}/${selectedWorkoutId}/exercises`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: exName,
        muscleGroup: exMuscle,
        sets: setsArray,
      }),
    });

    setExName('');
    fetchWorkouts();
  };

  const navigateTo = (view) => {
    setActiveView(view);
    setSelectedWorkoutId(null);
    setIsSidebarOpen(false);
  };

  const selectedWorkout = workouts.find((w) => w.id === selectedWorkoutId);
  const scheduledWorkouts = workouts.filter((w) => w.dayOfWeek !== null);
  const libraryWorkouts = workouts.filter((w) => w.dayOfWeek === null);

  // --- SIDOPANEL & TOPPBAR ---
  const renderNavigation = () => (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <button
            className="menu-btn"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            title="Meny"
          >
            <span />
            <span />
            <span />
          </button>
          <span className="app-brand">Träningsplaneraren</span>
        </div>

        <button
          className={`admin-toggle-btn ${isAdmin ? 'unlocked' : ''}`}
          onClick={toggleAdmin}
          title={isAdmin ? 'Lås redigering' : 'Lås upp redigering'}
        >
          {isAdmin ? '🔓 Admin' : '🔒 Läs-läge'}
        </button>
      </header>

      {isSidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <button
            className="menu-btn"
            onClick={() => setIsSidebarOpen(false)}
            title="Stäng meny"
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeView === 'week' && !selectedWorkout ? 'active' : ''}`}
            onClick={() => navigateTo('week')}
          >
            Veckovy
          </button>
          <button
            className={`nav-item ${activeView === 'library' && !selectedWorkout ? 'active' : ''}`}
            onClick={() => navigateTo('library')}
          >
            Passbibliotek
            <span className="nav-count">{libraryWorkouts.length}</span>
          </button>
          <button
            className={`nav-item ${activeView === 'stats' && !selectedWorkout ? 'active' : ''}`}
            onClick={() => navigateTo('stats')}
          >
            Statistik
          </button>
        </nav>
      </aside>
    </>
  );

  // --- VY 0: DETALJVY ---
  if (selectedWorkout) {
    const dayName =
      DAYS.find((d) => d.id === selectedWorkout.dayOfWeek)?.name ||
      'Passbibliotek';

    return (
      <div className="app-shell">
        {renderNavigation()}
        <main className="container">
          <button
            className="back-btn"
            onClick={() => setSelectedWorkoutId(null)}
          >
            ← Tillbaka
          </button>

          <header className="detail-header">
            <span
              className="day-badge"
              style={{ backgroundColor: selectedWorkout.color || '#3b82f6' }}
            >
              {dayName}
            </span>
            <h1>{selectedWorkout.title}</h1>
          </header>

          <div className="exercise-list">
            {selectedWorkout.exercises && selectedWorkout.exercises.length > 0 ? (
              selectedWorkout.exercises.map((ex) => (
                <div key={ex.id} className="exercise-card">
                  <div className="exercise-card-top">
                    <h3>{ex.name}</h3>
                    <span className="muscle-tag">
                      {ex.muscleGroup || 'Övrigt'}
                    </span>
                  </div>
                  <ul>
                    {ex.sets &&
                      ex.sets.map((set, index) => (
                        <li key={set.id || index}>
                          Set {index + 1}: <strong>{set.reps} reps</strong> @{' '}
                          <strong>{set.weight} kg</strong>
                        </li>
                      ))}
                  </ul>
                </div>
              ))
            ) : (
              <p className="muted-text">Inga övningar tillagda ännu.</p>
            )}
          </div>

          {isAdmin && (
            <form className="card-form" onSubmit={handleAddExercise}>
              <h3>Lägg till övning</h3>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Övning (t.ex. Knäböj)"
                  value={exName}
                  onChange={(e) => setExName(e.target.value)}
                  required
                />
                <select
                  value={exMuscle}
                  onChange={(e) => setExMuscle(e.target.value)}
                >
                  {MUSCLE_GROUPS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <label>
                  Set:
                  <input
                    type="number"
                    min="1"
                    value={exSets}
                    onChange={(e) => setExSets(e.target.value)}
                  />
                </label>
                <label>
                  Reps:
                  <input
                    type="number"
                    min="1"
                    value={exReps}
                    onChange={(e) => setExReps(e.target.value)}
                  />
                </label>
                <label>
                  Vikt (kg):
                  <input
                    type="number"
                    step="0.5"
                    value={exWeight}
                    onChange={(e) => setExWeight(e.target.value)}
                  />
                </label>
                <button type="submit">Lägg till</button>
              </div>
            </form>
          )}
        </main>
      </div>
    );
  }

  // --- VY 1: STATISTIK ---
  if (activeView === 'stats') {
    let totalSetsWeek = 0;
    const setsByDay = DAYS.map((day) => {
      const dayWorkouts = scheduledWorkouts.filter(
        (w) => w.dayOfWeek === day.id
      );
      const sets = dayWorkouts.reduce(
        (sum, w) =>
          sum +
          (w.exercises || []).reduce(
            (exSum, ex) => exSum + (ex.sets ? ex.sets.length : 0),
            0
          ),
        0
      );
      totalSetsWeek += sets;
      return { ...day, sets };
    });

    const setsByMuscle = {};
    scheduledWorkouts.forEach((w) => {
      (w.exercises || []).forEach((ex) => {
        const group = ex.muscleGroup || 'Övrigt';
        const count = ex.sets ? ex.sets.length : 0;
        setsByMuscle[group] = (setsByMuscle[group] || 0) + count;
      });
    });

    return (
      <div className="app-shell">
        {renderNavigation()}
        <main className="container">
          <h1>Träningsstatistik</h1>

          <div className="stats-summary-grid">
            <div className="stat-box">
              <span className="stat-label">Totalt antal set / vecka</span>
              <span className="stat-value">{totalSetsWeek}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Schemalagda pass</span>
              <span className="stat-value">{scheduledWorkouts.length}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Pass i biblioteket</span>
              <span className="stat-value">{libraryWorkouts.length}</span>
            </div>
          </div>

          <div className="stats-columns">
            <section className="stat-panel">
              <h3>Set per muskelgrupp (denna vecka)</h3>
              {Object.keys(setsByMuscle).length === 0 ? (
                <p className="muted-text">Inga schemalagda övningar ännu.</p>
              ) : (
                <div className="stat-list">
                  {Object.entries(setsByMuscle).map(([muscle, count]) => (
                    <div key={muscle} className="stat-row">
                      <span>{muscle}</span>
                      <strong>{count} set</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="stat-panel">
              <h3>Set per veckodag</h3>
              <div className="stat-list">
                {setsByDay.map((d) => (
                  <div key={d.id} className="stat-row">
                    <span>{d.name}</span>
                    <strong>{d.sets} set</strong>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  // --- VY 2: PASSBIBLIOTEK ---
  if (activeView === 'library') {
    return (
      <div className="app-shell">
        {renderNavigation()}
        <main className="container">
          <h1>Passbibliotek</h1>
          <p
            className="muted-text"
            style={{ marginTop: '-16px', marginBottom: '24px' }}
          >
            Sparade pass som inte ligger i veckan just nu. Klicka på ett pass för att se övningarna.
          </p>

          {isAdmin && (
            <form
              className="card-form"
              onSubmit={(e) => handleAddWorkout(e, true)}
            >
              <h3>Skapa nytt pass i biblioteket</h3>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Namn på pass (t.ex. Push A)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
                <div className="color-picker">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      type="button"
                      key={c.hex}
                      className={`color-dot ${newColor === c.hex ? 'selected' : ''}`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => setNewColor(c.hex)}
                    />
                  ))}
                </div>
                <button type="submit">Spara i bibliotek</button>
              </div>
            </form>
          )}

          {libraryWorkouts.length === 0 ? (
            <p className="muted-text">Biblioteket är tomt just nu.</p>
          ) : (
            <div className="library-grid">
              {libraryWorkouts.map((w) => {
                const chosenDay = assignDays[w.id] || 1;
                return (
                  <div
                    key={w.id}
                    className="library-card"
                    style={{ borderTop: `4px solid ${w.color || '#3b82f6'}` }}
                  >
                    <div className="library-card-header">
                      <div
                        className="library-card-body"
                        onClick={() => setSelectedWorkoutId(w.id)}
                      >
                        <h3>{w.title}</h3>
                        <p className="muted-text">
                          {w.exercises ? w.exercises.length : 0} övningar
                        </p>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          className="delete-btn"
                          title="Ta bort pass permanent"
                          onClick={() => handleDeleteWorkout(w.id)}
                        >
                          Ta bort
                        </button>
                      )}
                    </div>

                    {isAdmin && (
                      <div className="library-card-actions">
                        <select
                          value={chosenDay}
                          onChange={(e) =>
                            setAssignDays({
                              ...assignDays,
                              [w.id]: Number(e.target.value),
                            })
                          }
                        >
                          {DAYS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateWorkoutDay(w.id, chosenDay)
                          }
                        >
                          Lägg i veckan
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  // --- VY 3: VECKOVY (Startsidan) ---
  return (
    <div className="app-shell">
      {renderNavigation()}
      <main className="container">
        <h1>Träningsvecka</h1>

        {isAdmin && (
          <form
            className="card-form"
            onSubmit={(e) => handleAddWorkout(e, false)}
          >
            <h3>Nytt träningspass</h3>
            <div className="form-row">
              <input
                type="text"
                placeholder="Passtyp (t.ex. Överkropp)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
              <select
                value={newDay}
                onChange={(e) => setNewDay(e.target.value)}
              >
                {DAYS.map((day) => (
                  <option key={day.id} value={day.id}>
                    {day.name}
                  </option>
                ))}
              </select>

              <div className="color-picker">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    type="button"
                    key={c.hex}
                    className={`color-dot ${newColor === c.hex ? 'selected' : ''}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setNewColor(c.hex)}
                    title={c.name}
                  />
                ))}
              </div>

              <button type="submit">Lägg till</button>
            </div>
          </form>
        )}

        <div className="week-grid">
          {DAYS.map((day) => {
            const dayWorkouts = scheduledWorkouts.filter(
              (w) => w.dayOfWeek === day.id
            );
            const primaryWorkout = dayWorkouts[0];

            return (
              <div key={day.id} className="day-wrapper">
                <div className="day-name">{day.name}</div>

                <div className="workout-title-above">
                  {primaryWorkout ? primaryWorkout.title : '\u00A0'}
                </div>

                <div
                  className={`day-box ${primaryWorkout ? 'has-workout' : ''}`}
                  style={{
                    backgroundColor: primaryWorkout
                      ? primaryWorkout.color || '#3b82f6'
                      : undefined,
                  }}
                  onClick={() =>
                    primaryWorkout && setSelectedWorkoutId(primaryWorkout.id)
                  }
                >
                  {primaryWorkout ? (
                    <div className="box-content">
                      <div className="box-top-row">
                        <span>
                          {primaryWorkout.exercises
                            ? primaryWorkout.exercises.length
                            : 0}{' '}
                          övningar
                        </span>
                        {isAdmin && (
                          <button
                            type="button"
                            className="archive-btn"
                            title="Flytta till passbiblioteket"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateWorkoutDay(primaryWorkout.id, null);
                            }}
                          >
                            ↓ Bibliotek
                          </button>
                        )}
                      </div>
                      <small>Klicka för att öppna</small>
                    </div>
                  ) : (
                    <span className="rest-label">Vila</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default App;