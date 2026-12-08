import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from "react-hot-toast"
import { UserContexProvider } from './contex/userContex.jsx'

createRoot(document.getElementById('root')).render(
  <>
    <UserContexProvider>
      <App />
      <Toaster />
    </UserContexProvider>
  </>
)
