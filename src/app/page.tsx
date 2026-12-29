'use client';

import { useEffect, useState } from 'react';
import { Moon, PanelRight, Plus, Search, Sun } from 'lucide-react';

type Note = {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
};

const STORAGE_KEY = 'nexus.notes.v1';

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as Note[];
      setNotes(saved);
      setActiveId(saved[0]?.id ?? null);
    } catch {
      setNotes([]);
    }
  }, []);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
  }, []);

  useEffect(() => {
    if (notes.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  const active = notes.find((note) => note.id === activeId) ?? null;
  const visible = notes.filter((note) =>
    note.title.toLowerCase().includes(query.toLowerCase()) ||
    note.content.toLowerCase().includes(query.toLowerCase()),
  );

  function createNote() {
    const now = new Date().toISOString();
    const note: Note = {
      id: crypto.randomUUID(),
      title: 'یادداشت Untitled',
      content: '',
      updatedAt: now,
    };
    setNotes((current) => [note, ...current]);
    setActiveId(note.id);
  }

  function updateActive(patch: Partial<Note>) {
    if (!active) return;
    setNotes((current) =>
      current.map((note) =>
        note.id === active.id
          ? { ...note, ...patch, updatedAt: new Date().toISOString() }
          : note,
      ),
    );
  }

  function toggleTheme() {
    const nextDark = !dark;
    setDark(nextDark);
    document.documentElement.dataset.theme = nextDark ? 'dark' : 'light';
    localStorage.setItem('nexus.theme', nextDark ? 'dark' : 'light');
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">Nexus</div>
        <button className="icon-button new-note" onClick={createNote} title="New document">
          <Plus size={18} />
          <span>New document</span>
        </button>
        <label className="search">
          <Search size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
          />
        </label>
        <nav>
          {visible.map((note) => (
            <button
              key={note.id}
              className={`note-row ${note.id === activeId ? 'active' : ''}`}
              onClick={() => setActiveId(note.id)}
            >
              <span>{note.title || 'Untitled'}</span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="editor">
        {active ? (
          <>
            <header>
              <input
                className="title"
                dir="auto"
                value={active.title}
                onChange={(event) => updateActive({ title: event.target.value })}
                aria-label="Document title"
              />
              <div className="actions">
                <button className="icon-button" onClick={toggleTheme} title="Toggle theme">
                  {dark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button className="icon-button" title="Backlinks">
                  <PanelRight size={18} />
                </button>
              </div>
            </header>
            <textarea
              className="canvas"
              dir="auto"
              value={active.content}
              onChange={(event) => updateActive({ content: event.target.value })}
              placeholder="Type / for commands..."
              aria-label="Document content"
            />
          </>
        ) : (
          <div className="empty">
            <h1>Nexus Workspace</h1>
            <p>Your local-first knowledge workspace.</p>
            <button className="icon-button new-note" onClick={createNote}>
              <Plus size={18} />
              <span>Create a document</span>
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
