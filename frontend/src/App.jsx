import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Layout from './components/stakeholder/Layout'
import Dashboard from './pages/stakeholder/Dashboard'
import Schools from './pages/stakeholder/Schools'
import Teachers from './pages/stakeholder/Teachers'
import Classrooms from './pages/stakeholder/Classrooms'
import Students from './pages/stakeholder/Students'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page - service selection */}
        <Route path="/" element={<Landing />} />

        {/* Stakeholder platform routes - wrapped in Layout */}
        <Route path="/stakeholder/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/stakeholder/schools" element={<Layout><Schools /></Layout>} />
        <Route path="/stakeholder/teachers" element={<Layout><Teachers /></Layout>} />
        <Route path="/stakeholder/classrooms" element={<Layout><Classrooms /></Layout>} />
        <Route path="/stakeholder/students" element={<Layout><Students /></Layout>} />

        {/* Any unknown URL goes to landing */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App