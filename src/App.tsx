import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Message from './components/Message'
import Admin from './pages/Admin'
import ServerError from './pages/ServerError'
import StudentHome from './pages/StudentHome'
import StudentPreview from './pages/StudentPreview'
import Validation from './pages/Validation'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StudentHome />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/preview/:id" element={<StudentPreview />} />
        <Route path="/validation/:code" element={<Validation />} />
        <Route path="/server-error" element={<ServerError />} />
        <Route path="*" element={<Message>Página não encontrada.</Message>} />
      </Routes>
    </BrowserRouter>
  )
}
