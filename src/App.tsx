import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider, useStore } from './app/store'
import { Layout } from './app/Layout'
import { StenoLoader } from './components/brand/Mascot'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Curriculum from './pages/Curriculum'
import SubjectView from './pages/SubjectView'
import StenoCenter from './pages/StenoCenter'
import StenoLessonPage from './pages/StenoLesson'
import LibraryPage from './pages/Library'
import Professor from './pages/Professor'
import Exams from './pages/Exams'
import PracticeLab from './pages/PracticeLab'
import Planner from './pages/Planner'
import Admin from './pages/Admin'
import SettingsPage from './pages/Settings'
import Brand from './pages/Brand'

function Gate() {
  const { profile, loading } = useStore()
  if (loading) return <div className="grid min-h-screen place-items-center"><StenoLoader label="Loading STENO AI…" /></div>
  if (!profile) return <Login />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="curriculum" element={<Curriculum />} />
        <Route path="subjects/:id" element={<SubjectView />} />
        <Route path="steno" element={<StenoCenter />} />
        <Route path="steno/:id" element={<StenoLessonPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="professor" element={<Professor />} />
        <Route path="exams" element={<Exams />} />
        <Route path="lab" element={<PracticeLab />} />
        <Route path="planner" element={<Planner />} />
        <Route path="admin" element={profile.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="brand" element={<Brand />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Gate />
      </BrowserRouter>
    </StoreProvider>
  )
}
