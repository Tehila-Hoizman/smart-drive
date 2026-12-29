import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [status, setStatus] = useState<'loading'|'ok'|'error'>('loading')
  useEffect(() => {
    fetch('http://localhost:3000/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) setStatus('ok')
        else setStatus('error');
      })
      .catch(() => setStatus('error'))
  }
    , [])

  return (
    <>
      <h1>Smart Drive</h1>
      {status}
    </>
  )
}

export default App
