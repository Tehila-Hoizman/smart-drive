import { useState } from 'react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  sources?: { documentId: number; documentName: string }[];
}

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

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
        { role: 'assistant', text: 'משהו השתבש, נסי שוב.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="chat-panel">
      <h2>שאלי את המסמכים</h2>
      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} className={`chat-message ${message.role}`}>
            <p>{message.text}</p>
            {message.sources && message.sources.length > 0 && (
              <small>
                מקורות: {message.sources.map((s) => s.documentName).join(', ')}
              </small>
            )}
          </div>
        ))}
        {loading && <p>חושב...</p>}
      </div>
      <div className="chat-input">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') handleAsk();
          }}
          placeholder="למשל: כמה דמי השכירות בחוזה?"
        />
        <button onClick={handleAsk} disabled={loading}>
          שלחי
        </button>
      </div>
    </section>
  );
}