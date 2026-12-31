import { useEffect, useRef, useState } from 'react';

export interface ChatSource {
  documentId: number;
  documentName: string;
  // Positions in the document's text that the answer is based on
  highlights: { start: number; end: number }[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  sources?: ChatSource[];
  isError?: boolean;
}

interface ChatPanelProps {
  onSourceOpen: (source: ChatSource) => void;
}

const SUGGESTIONS = [
  'כמה דמי השכירות בחוזה?',
  'מתי נגמרת האחריות על המוצר?',
  'מה היו תוצאות הבדיקה האחרונה?',
];

export function ChatPanel({ onSourceOpen }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  // Matters only on narrow screens; on wide ones the panel is always visible
  const [open, setOpen] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) panelRef.current?.focus({ preventScroll: true });
  }, [open]);

  function handleClose() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  function handleSuggestion(suggestion: string) {
    setQuestion(suggestion);
    inputRef.current?.focus();
  }

  // Bring the start of the newest item into view, so long answers open at their first line
  useEffect(() => {
    const list = messagesRef.current;
    const newest = list?.lastElementChild;
    if (list && newest instanceof HTMLElement) list.scrollTop = newest.offsetTop;
  }, [messages, loading]);

  async function handleAsk() {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setQuestion('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:3000/documents/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });
      if (!res.ok) throw new Error('ask failed');
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.answer, sources: data.sources },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'משהו השתבש, נסי שוב.', isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        ref={toggleRef}
        className="chat-toggle"
        aria-expanded={open}
        aria-controls="chat-panel"
        onClick={() => setOpen(true)}
      >
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5" />
        </svg>
        שאלי את המסמכים
      </button>

      <section
        id="chat-panel"
        ref={panelRef}
        tabIndex={-1}
        aria-labelledby="chat-title"
        className={`chat-panel ${open ? 'chat-open' : ''}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape') handleClose();
        }}
      >
        <div className="chat-header">
          <h2 id="chat-title" className="chat-title">שאלי את המסמכים</h2>
          <button className="chat-close" aria-label="סגירת הצ'אט" onClick={handleClose}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {messages.length === 0 && (
          <div className="chat-empty">
            <p>כאן יופיעו התשובות, עם המסמכים שעליהם הן מבוססות.</p>
            {SUGGESTIONS.map((suggestion) => (
              <button key={suggestion} className="chat-suggestion" onClick={() => handleSuggestion(suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div className="chat-messages" ref={messagesRef}>
          {messages.map((message, index) => (
            <div key={index} className={`chat-message ${message.role} ${message.isError ? 'chat-error' : ''}`}>
              <p className="chat-text">{message.text}</p>
              {message.sources && message.sources.length > 0 && (
                <small className="chat-sources">
                  מקורות:
                  {message.sources.map((s) => (
                    <button
                      key={s.documentId}
                      className="chat-source"
                      title="פתיחת המסמך"
                      onClick={() => onSourceOpen(s)}
                    >
                      {s.documentName}
                    </button>
                  ))}
                </small>
              )}
            </div>
          ))}
          {loading && <p className="chat-loading">חושב...</p>}
        </div>

        <div className="chat-input">
          <input
            ref={inputRef}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') handleAsk();
            }}
            aria-label="שאלה על המסמכים"
            placeholder="מה לחפש במסמכים?"
          />
          <button className="chat-send" onClick={handleAsk} disabled={loading}>
            שלחי
          </button>
        </div>
      </section>
    </>
  );
}
