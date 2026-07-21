import { useState } from 'react'
import Name from './pages/name.jsx'
import Login from './pages/Login.jsx'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Login />
    </>
  )
}

export default App
