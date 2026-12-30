import { useEffect, useState } from 'react'
import './App.css'

interface DocumentItem {
  id: number;
  name: string;
  content: string;
  status: string;
  category: string | null;
  summary: string | null;
  confidence: number | null;
  createdAt: string;
}

function App() {

  const [documentsList, setDocumentsList] = useState<DocumentItem[]>([]);
  const [errors, setErrors] = useState('');
  const [filter, setFilter] = useState<string>('all');

  const loadDocuments = () => {
    fetch('http://localhost:3000/documents')
      .then((res) => {
        if (!res.ok) throw new Error('server error');
        return res.json();
      })
      .then((data) => setDocumentsList(data))
      .catch(() => setErrors('השרת לא מגיב'));
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:3000/documents', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('upload failed');
      setErrors('');
      loadDocuments();
    } catch {
      setErrors('ההעלאה נכשלה');
    }

    event.target.value = '';
  };

  const handleFileDelete = async (id: number) => {
    try {
      const res = await fetch('http://localhost:3000/documents/' + id, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('delete failed');
      setErrors('');
      loadDocuments();
    } catch {
      setErrors('delete failed');
    }
  }

  async function handleCategoryChange(id: number, category: string) {
    await fetch(`http://localhost:3000/documents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category }),
    });
    loadDocuments();
  }

  useEffect(() => {
    loadDocuments();
    const hasPending = documentsList.some((doc) => doc.status === 'new' || doc.status === 'processing');
    if (!hasPending) return;
    const timer = setTimeout(() => {
      loadDocuments();
    }, 3000);

    return () => clearTimeout(timer);
  }, [documentsList])

  const visibleDocuments = documentsList.filter((doc) => {
    if (filter === 'all') return true;
    if (filter === 'needs_review') return doc.status === 'needs_review';
    return doc.category === filter;
  });

  return (
    <>
      <h1>Smart Drive</h1>

      {errors && <p>{errors}</p>}

      <div>
        <button onClick={() => setFilter('all')}>הכל</button>
        <button onClick={() => setFilter('recipes')}>מתכונים</button>
        <button onClick={() => setFilter('contracts')}>חוזים</button>
        <button onClick={() => setFilter('receipts')}>קבלות</button>
        <button onClick={() => setFilter('medical')}>רפואי</button>
        <button onClick={() => setFilter('work')}>עבודה</button>
        <button onClick={() => setFilter('family')}>משפחה</button>
        <button onClick={() => setFilter('other')}>אחר</button>
        <button onClick={() => setFilter('needs_review')}>לבדיקה</button>
      </div>

      <input type="file" accept=".txt,.pdf,text/plain,application/pdf" onChange={handleFileChange} />

      {documentsList.length > 0 && visibleDocuments.map(doc =>
        <div key={doc.id}>
          <h2 >{doc.name} - {doc.status}</h2>
          {doc.category && (
            <p>
              {doc.category} ({Math.round((doc.confidence ?? 0) * 100)}%)
            </p>
          )}
          {doc.summary && <p>{doc.summary}</p>}          <p>{doc.content}</p>
          <button onClick={() => handleFileDelete(doc.id)}>מחק</button>
          <select
  value={doc.category ?? 'other'}
  onChange={(event) => handleCategoryChange(doc.id, event.target.value)}
>
  <option value="recipes">מתכונים</option>
  <option value="contracts">חוזים</option>
  <option value="receipts">קבלות</option>
  <option value="medical">רפואי</option>
  <option value="work">עבודה</option>
  <option value="family">משפחה</option>
  <option value="other">אחר</option>
</select>
        </div>
      )}
    </>
  )
}

export default App
