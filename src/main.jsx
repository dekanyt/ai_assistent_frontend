import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import UsercontextProvider from './context/UsercontextProvider.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <UsercontextProvider>
      <App />
    </UsercontextProvider>

  </BrowserRouter>


)
