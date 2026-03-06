import { NavLink, useNavigate } from 'react-router-dom'
import { LuLayoutDashboard, LuSchool, LuUsers, LuDoorOpen, LuGraduationCap, LuLogOut } from 'react-icons/lu'

// Static configuration for sidebar navigation.
// To add a new section in the Stakeholder module,
// add another object here with label, path, and icon.
const navItems = [
  { label: 'Dashboard', path: '/stakeholder/dashboard', icon: <LuLayoutDashboard size={18} /> },
  { label: 'Schools', path: '/stakeholder/schools', icon: <LuSchool size={18} /> },
  { label: 'Teachers', path: '/stakeholder/teachers', icon: <LuUsers size={18} /> },
  { label: 'Classrooms', path: '/stakeholder/classrooms', icon: <LuDoorOpen size={18} /> },
  { label: 'Students', path: '/stakeholder/students', icon: <LuGraduationCap size={18} /> },
]

// Layout component
// Purpose:
// - Provide a consistent sidebar + content structure for all Stakeholder pages
// - Render navigation links on the left
// - Render page-specific content (via {children}) on the right
function Layout({ children }) {
  // React Router navigation helper for programmatic route changes
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">

        {/* Logo / App name section.
            Clicking "EduTrack" navigates back to the main services landing page.
        */}
        <div className="p-5 border-b border-gray-200">
          <h1
            className="text-lg font-bold text-gray-800 cursor-pointer"
            onClick={() => navigate('/')}
          >
            EduTrack
          </h1>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 p-3">
          <p className="text-xs text-gray-400 uppercase tracking-wider px-3 mb-2">Navigation</p>

          {/* Render one NavLink per navItems entry.
              NavLink automatically provides "isActive" so we can style the active route differently.
          */}
          {navItems.map((item) => (
            <NavLink
              key={item.path} // path is used as a stable unique key
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition-colors
                ${isActive
                  ? 'bg-green-50 text-green-700 font-medium'  // Active route styling
                  : 'text-gray-600 hover:bg-gray-100'         // Default + hover styling
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom action: "Back to Services"
            This does not perform authentication logout — it simply navigates to the root route.
        */}
        <div className="p-3 border-t border-gray-200">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-gray-600 
                       hover:bg-gray-100 rounded-lg w-full transition-colors"
          >
            <LuLogOut size={18} />
            Back to Services
          </button>
        </div>
      </aside>

      {/* Main content area:
          - All pages wrapped by Layout will render inside this section
          - Padding provides consistent spacing across pages
      */}
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  )
}

export default Layout
