import './App.css'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import EmailVerifyPage from './pages/EmailVerifyPage'
import { BrowserRouter, Routes, Route } from "react-router-dom"
import ResumeScorePage from './pages/ResumeScorePage'
import LandingPage from './pages/LandingPage'
import AllResumePage from "./pages/AllResumePage"
import JobPage from './pages/JobPage'
import { useContext } from 'react'
import { UserContext } from './contex/userContex'

function App() {
  const { usertoken } = useContext(UserContext);
  return (
    <div className='main'>
      <BrowserRouter>
        <Routes>
          {
            usertoken ? <>
              <Route path='/' element={<LandingPage />} />
              <Route path='/auth' element={<LandingPage />} />
              <Route path='/verifyemail' element={<LandingPage />} />
              <Route path='/home' element={<HomePage />} />
              <Route path='/home/checkresumescore' element={<ResumeScorePage />} />
              <Route path='/home/allresume' element={<AllResumePage />} />
              <Route path='/home/tranding-jobs' element={<JobPage />} />
            </>
              :
              <>
                <Route path='/' element={<LandingPage />} />
                <Route path='/auth' element={<AuthPage />} />
                <Route path='/verifyemail' element={<EmailVerifyPage />} />
                <Route path='/home' element={<AuthPage/>} />
              </>
          }
        </Routes>
      </BrowserRouter>
    </div>
  )
}
export default App


