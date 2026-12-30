import { useEffect, useState } from 'react'
import './App.css'

type DocumentItem = {
  id: number;
  name: string;
  content: string;
  status: string;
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

    try {
      const content = await file.text();
      const res = await fetch('http://localhost:3000/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: file.name, content }),
      });
      if (!res.ok) throw new Error('upload failed');
      setErrors('');
      loadDocuments();
    } catch {
      setErrors('ההעלאה נכשלה');
    }

    event.target.value = '';
  };

  const handleFileDelete = async (id:number) => {
    try {
      const res = await fetch('http://localhost:3000/documents/'+id, {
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
  }, [])

  return (
    <>
      <h1>Smart Drive</h1>

      {errors && <p>{errors}</p>}

      <input type="file" accept=".txt, text/plain" onChange={handleFileChange} />

      {documentsList.length > 0 && documentsList.map(doc =>
        <div key={doc.id}>
          <h2 >{doc.name}</h2>
          <p>{doc.content}</p>
          <button onClick={() => handleFileDelete(doc.id)}>מחק</button>
        </div>
      )}
    </>
  )
}

export default App
