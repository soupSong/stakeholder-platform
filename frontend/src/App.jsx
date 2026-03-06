import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Layout from './components/stakeholder/Layout'
import Dashboard from './pages/stakeholder/Dashboard'
import Schools from './pages/stakeholder/Schools'
import Teachers from './pages/stakeholder/Teachers'
import Classrooms from './pages/stakeholder/Classrooms'
import Students from './pages/stakeholder/Students'

// App entry point (routing)
// Purpose:
// - Define all frontend routes for the application
// - Decide which component renders for each URL path
// - Wrap Stakeholder pages in the shared Layout (sidebar + main content area)
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page:
            - Acts as a "service selector" / home screen
            - Entry point for the user before choosing a module
        */}
        <Route path="/" element={<Landing />} />

        {/* Stakeholder platform routes:
            - Each page is wrapped in <Layout> so they share the same sidebar + structure
            - If you add a new Stakeholder section, add a new Route here and a nav item in Layout.jsx
        */}
        <Route path="/stakeholder/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/stakeholder/schools" element={<Layout><Schools /></Layout>} />
        <Route path="/stakeholder/teachers" element={<Layout><Teachers /></Layout>} />
        <Route path="/stakeholder/classrooms" element={<Layout><Classrooms /></Layout>} />
        <Route path="/stakeholder/students" element={<Layout><Students /></Layout>} />

        {/* Fallback route:
            - Any unknown URL redirects to the landing page
            - Helps avoid blank pages when users enter a wrong route
        */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
