import { useEffect, useState } from 'react'
import './App.css'
import { ChatPanel, type ChatSource } from './ChatPanel';

interface DocumentItem {
  id: number;
  name: string;
  content: string;
  mimeType: string;
  status: string;
  category: string | null;
  summary: string | null;
  confidence: number | null;
  createdAt: string;
}

const FOLDERS = [
  { key: 'recipes', label: 'מתכונים' },
  { key: 'contracts', label: 'חוזים' },
  { key: 'receipts', label: 'קבלות' },
  { key: 'medical', label: 'רפואי' },
  { key: 'work', label: 'עבודה' },
  { key: 'family', label: 'משפחה' },
  { key: 'other', label: 'אחר' },
];

const RECENT_COUNT = 5;

const STATUS_LABELS: Record<string, string> = {
  new: 'ממתין לסיווג',
  processing: 'בסיווג…',
  needs_review: 'לבדיקה',
  failed: 'הסיווג נכשל',
};

function App() {

  const [documentsList, setDocumentsList] = useState<DocumentItem[]>([]);
  const [errors, setErrors] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [uploadedId, setUploadedId] = useState<number | null>(null);
  const [chosenCategory, setChosenCategory] = useState<string | null>(null);
  const [openSource, setOpenSource] = useState<ChatSource | null>(null);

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
      const created: DocumentItem = await res.json();
      setErrors('');
      setChosenCategory(null);
      setUploadedId(created.id);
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
      setErrors('המחיקה נכשלה');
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

  const closeModal = () => setUploadedId(null);

  const handleApprove = async (id: number, category: string) => {
    closeModal();
    try {
      await handleCategoryChange(id, category);
    } catch {
      setErrors('האישור נכשל');
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    const hasPending = documentsList.some(
      (doc) => doc.status === 'new' || doc.status === 'processing',
    );
    if (!hasPending) return;
    const timer = setTimeout(() => loadDocuments(), 3000);
    return () => clearTimeout(timer);
  }, [documentsList]);

  // Runs after the viewer is on screen, so the marked lines already exist in the page
  useEffect(() => {
    if (openSource) document.querySelector('.viewer mark')?.scrollIntoView({ block: 'center' });
  }, [openSource]);

  const openFilter = (nextFilter: string) => {
    setErrors('');
    setFilter(nextFilter);
  };

  const handleSourceOpen = (source: ChatSource) => {
    if (!documentsList.some((doc) => doc.id === source.documentId)) {
      setErrors('המסמך כבר לא נמצא ברשימה');
      window.scrollTo(0, 0);
      return;
    }
    setErrors('');
    setOpenSource(source);
  };

  // Cuts the text into plain parts and marked parts, in order
  const renderMarkedText = (text: string, highlights: ChatSource['highlights']) => {
    const parts: React.ReactNode[] = [];
    let position = 0;
    for (const { start, end } of highlights) {
      parts.push(text.slice(position, start), <mark key={start}>{text.slice(start, end)}</mark>);
      position = end;
    }
    parts.push(text.slice(position));
    return parts;
  };

  const visibleDocuments = documentsList.filter((doc) => {
    if (filter === 'all') return !doc.category;
    if (filter === 'needs_review') return doc.status === 'needs_review';
    return doc.category === filter;
  });

  const isHome = filter === 'all';
  const reviewCount = documentsList.filter((doc) => doc.status === 'needs_review').length;
  // The server returns the newest documents first
  const recentDocuments = documentsList.filter((doc) => doc.category).slice(0, RECENT_COUNT);
  const openFolder = FOLDERS.find((folder) => folder.key === filter);

  const viewedDoc = documentsList.find((doc) => doc.id === openSource?.documentId);

  const uploadedDoc = documentsList.find((doc) => doc.id === uploadedId);
  const isClassifying = uploadedDoc?.status === 'new' || uploadedDoc?.status === 'processing';
  const hasFailed = uploadedDoc?.status === 'failed';
  const modalCategory = chosenCategory ?? uploadedDoc?.category ?? 'other';

  const renderFile = (doc: DocumentItem) => (
    <div
      key={doc.id}
      className={`file file-${doc.status}`}
    >
      {doc.mimeType === 'application/pdf' ? (
        <svg className="file-icon" viewBox="0 0 150 190" aria-hidden="true">
          <path className="file-page" d="M5 1h100l40 40v148H5z" />
          <path className="file-fold" d="M105 1v40h40z" />
          <path className="file-lines" d="M19 21h72M19 35h72M19 49h112M19 62h112M19 75h112M19 170h112" />
          <rect className="file-band" y="88" width="150" height="69" />
          <text className="file-type" x="75" y="138">PDF</text>
        </svg>
      ) : (
        <svg className="file-icon" viewBox="0 0 150 190" aria-hidden="true">
          <rect className="file-page" x="5" y="13" width="140" height="176" rx="8" />
          <path className="note-cover" d="M5 46V21a8 8 0 0 1 8-8h124a8 8 0 0 1 8 8v25z" />
          <path className="note-rings" d="M27 4v24M51 4v24M75 4v24M99 4v24M123 4v24" />
          <path className="note-lines" d="M23 68h104M23 86h104M23 104h84M23 122h104M23 140h60" />
          <text className="note-type" x="127" y="176">TXT</text>
        </svg>
      )}

      <div className="file-body">
        <div className="file-heading">
          <h2 className="file-name">{doc.name}</h2>
          {doc.status !== 'classified' && (
            <p className={`status status-${doc.status}`}>{STATUS_LABELS[doc.status] ?? doc.status}</p>
          )}
        </div>
        {doc.summary && <p className="file-summary" title={doc.summary}>{doc.summary}</p>}
      </div>

      <div className="file-actions">
        {doc.status === 'needs_review' && doc.category && (
          <button className="file-approve" onClick={() => handleApprove(doc.id, doc.category ?? 'other')}>אישור הסיווג</button>
        )}
        <select
          className={`file-category category-${doc.category}`}
          aria-label="קטגוריה"
          value={doc.category ?? ''}
          onChange={(event) => handleCategoryChange(doc.id, event.target.value)}
        >
          {!doc.category && <option value="" disabled>בחירת תיקייה</option>}
          {FOLDERS.map((folder) => (
            <option key={folder.key} value={folder.key}>{folder.label}</option>
          ))}
        </select>
      </div>

      <button className="file-delete" aria-label="מחק" title="מחק" onClick={() => handleFileDelete(doc.id)}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
        </svg>
      </button>
    </div>
  );

  return (
    <>
      <h1 className="app-title">Smart Drive</h1>

      {errors && <p className="alert">{errors}</p>}

      <label className="dropzone">
        <span className="dropzone-title">גררו לכאן קובץ או לחצו לבחירה</span>
        <span className="dropzone-hint">PDF או קובץ טקסט</span>
        <input id="file-upload" className="dropzone-input" type="file" accept=".txt,.pdf,text/plain,application/pdf" onChange={handleFileChange} />
      </label>

      {isHome && reviewCount > 0 && (
        <button className="review-banner" onClick={() => openFilter('needs_review')}>
          <span>מסמכים שמחכים לבדיקה שלך</span>
          <span className="review-count">{reviewCount}</span>
        </button>
      )}

      <ChatPanel onSourceOpen={handleSourceOpen} />

      {isHome && (
        <div className="folders">
          {FOLDERS.map((folder) => {
            const count = documentsList.filter((doc) => doc.category === folder.key).length;
            return (
              <button
                key={folder.key}
                className={`folder folder-${folder.key} ${count > 0 ? 'folder-full' : ''}`}
                onClick={() => openFilter(folder.key)}
              >
                <span className="folder-back" />
                <span className="folder-front">
                  <span className="folder-name">{folder.label}</span>
                  <span className="folder-count">{count}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {isHome && visibleDocuments.length > 0 && <h2 className="section-title">עדיין בלי תיקייה</h2>}

      {!isHome && (
        <nav className="breadcrumb">
          <button className="breadcrumb-home" onClick={() => openFilter('all')}>הכל</button>
          <span aria-hidden="true">‹</span>
          <span className="breadcrumb-current" aria-current="page">{openFolder?.label ?? 'לבדיקה'}</span>
        </nav>
      )}

      {!isHome && visibleDocuments.length === 0 && (
        <div className="empty">
          <p className="empty-title">{openFolder ? 'התיקייה עוד ריקה' : 'אין מסמכים שמחכים לבדיקה'}</p>
          {openFolder && (
            <>
              <p>כל מסמך חדש מסווג אוטומטית, ומה ששייך לכאן יופיע כאן.</p>
              <label className="empty-upload" htmlFor="file-upload">העלאת מסמך</label>
            </>
          )}
        </div>
      )}

      {visibleDocuments.length > 0 && (
        <div className="files">{visibleDocuments.map(renderFile)}</div>
      )}

      {isHome && recentDocuments.length > 0 && (
        <>
          <h2 className="section-title">נוספו לאחרונה</h2>
          <div className="files">{recentDocuments.map(renderFile)}</div>
        </>
      )}

      {openSource && viewedDoc && (
        <dialog
          className="modal viewer"
          aria-labelledby="viewer-title"
          ref={(element) => { if (element && !element.open) element.showModal(); }}
          onClose={() => setOpenSource(null)}
        >
          <div className="viewer-header">
            <h2 id="viewer-title" className="viewer-title">{viewedDoc.name}</h2>
            <a
              className="viewer-original"
              href={`http://localhost:3000/documents/${viewedDoc.id}/file`}
              target="_blank"
              rel="noreferrer"
            >
              הקובץ המקורי
            </a>
            <button className="viewer-close" aria-label="סגירה" onClick={() => setOpenSource(null)}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          {openSource.highlights.length === 0 && (
            <p className="viewer-note">לא נמצאה במסמך שורה מדויקת שהתשובה מצטטת.</p>
          )}
          <div className="viewer-text" tabIndex={0} role="region" aria-label="תוכן המסמך">
            {renderMarkedText(viewedDoc.content, openSource.highlights)}
          </div>
        </dialog>
      )}

      {uploadedDoc && (
        <dialog
          className="modal"
          aria-labelledby="modal-title"
          ref={(element) => { if (element && !element.open) element.showModal(); }}
          onClose={closeModal}
        >
          <h2 id="modal-title" className="modal-title">
            {isClassifying && 'המסמך הועלה, מסווג אותו…'}
            {hasFailed && 'לא הצלחתי לסווג את המסמך'}
            {!isClassifying && !hasFailed && 'כך סיווגתי את המסמך'}
          </h2>
          <p className="modal-name">{uploadedDoc.name}</p>

          {isClassifying && (
            <>
              <div className="modal-progress" />
              <p className="modal-hint">זה לוקח כמה שניות. אפשר לסגור, והסיווג ימשיך ברקע.</p>
            </>
          )}

          {!isClassifying && (
            <>
              {uploadedDoc.status === 'needs_review' && (
                <p className="modal-warning">הסיווג לא ודאי, כדאי לבדוק אותו לפני האישור.</p>
              )}
              {hasFailed && (
                <p className="modal-warning">המסמך נשמר. אפשר לבחור לו תיקייה ולאשר.</p>
              )}
              {!hasFailed && <p className="modal-summary">{uploadedDoc.summary ?? 'אין סיכום למסמך הזה'}</p>}
              <label className="modal-field">
                <span>תיקייה</span>
                <select
                  className="modal-select"
                  value={modalCategory}
                  onChange={(event) => setChosenCategory(event.target.value)}
                >
                  {FOLDERS.map((folder) => (
                    <option key={folder.key} value={folder.key}>{folder.label}</option>
                  ))}
                </select>
                {!hasFailed && <span className="confidence">ביטחון {Math.round((uploadedDoc.confidence ?? 0) * 100)}%</span>}
              </label>
            </>
          )}

          <div className="modal-actions">
            {!isClassifying && (
              <button className="button-primary" onClick={() => handleApprove(uploadedDoc.id, modalCategory)}>אישור</button>
            )}
            <button className="button-quiet" onClick={closeModal}>{isClassifying ? 'סגירה' : 'לא עכשיו'}</button>
          </div>
        </dialog>
      )}
    </>
  )
}

export default App
