import { NavLink, useNavigate } from 'react-router-dom'
import { LuLayoutDashboard, LuSchool, LuUsers, LuDoorOpen, LuGraduationCap, LuLogOut } from 'react-icons/lu'

const navItems = [
  { label: 'Dashboard', path: '/stakeholder/dashboard', icon: <LuLayoutDashboard size={18} /> },
  { label: 'Schools', path: '/stakeholder/schools', icon: <LuSchool size={18} /> },
  { label: 'Teachers', path: '/stakeholder/teachers', icon: <LuUsers size={18} /> },
  { label: 'Classrooms', path: '/stakeholder/classrooms', icon: <LuDoorOpen size={18} /> },
  { label: 'Students', path: '/stakeholder/students', icon: <LuGraduationCap size={18} /> },
]

function Layout({ children }) {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">

        {/* Logo */}
        <div className="p-5 border-b border-gray-200">
          <h1
            className="text-lg font-bold text-gray-800 cursor-pointer"
            onClick={() => navigate('/')}
          >
            EduTrack
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3">
          <p className="text-xs text-gray-400 uppercase tracking-wider px-3 mb-2">Navigation</p>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition-colors
                ${isActive
                  ? 'bg-green-50 text-green-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Sign Out */}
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

      {/* Main content area */}
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  )
}

export default Layout