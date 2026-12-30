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
  useEffect(() => {
    loadDocuments();
    const hasPending = documentsList.some((doc) => doc.status === 'new' || doc.status === 'processing');
    if (!hasPending) return;
    const timer = setTimeout(() => {
      loadDocuments();
    }, 3000);

    return () => clearTimeout(timer);
  }, [documentsList])

  return (
    <>
      <h1>Smart Drive</h1>

      {errors && <p>{errors}</p>}

      <input type="file" accept=".txt,.pdf,text/plain,application/pdf" onChange={handleFileChange} />

      {documentsList.length > 0 && documentsList.map(doc =>
        <div key={doc.id}>
          <h2 >{doc.name} - {doc.status}</h2>
          {doc.category && (
            <p>
              {doc.category} ({Math.round((doc.confidence ?? 0) * 100)}%)
            </p>
          )}
          {doc.summary && <p>{doc.summary}</p>}          <p>{doc.content}</p>
          <button onClick={() => handleFileDelete(doc.id)}>מחק</button>
        </div>
      )}
    </>
  )
}

export default App
