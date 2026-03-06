import { useNavigate } from 'react-router-dom'
import { FiUsers } from 'react-icons/fi'

// Landing page (service selector)
// Purpose:
// - Show a simple "hub" screen listing available services/modules in the app
// - Each card navigates to the relevant section when clicked
function Landing() {
  // React Router navigation helper for programmatic route changes
  const navigate = useNavigate()

  // List of available services/modules shown as clickable cards.
  // To add a new module later, add another object with title/description/icon/path.
  const services = [
    {
      title: 'Stakeholder Platform',
      description: 'Manage regions, schools, teachers, classrooms, and students',
      icon: <FiUsers size={32} />,
      path: '/stakeholder/dashboard',
    },
    // Future services will be added here
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      {/* App title */}
      <h1 className="text-4xl font-bold text-gray-800 mb-2">EduTrack</h1>

      {/* Short instruction / context for the user */}
      <p className="text-gray-500 mb-12">Select a service to continue</p>

      {/* Service cards grid:
          - Responsive columns: 1 on mobile, 2 on medium screens, 3 on large screens
          - Each card is clickable and navigates to service.path
      */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <div
            key={service.title} // title is used as a stable key for rendering this list
            onClick={() => navigate(service.path)} // navigate to the service route on click
            className="bg-white border border-gray-200 rounded-xl p-8 cursor-pointer
                       hover:border-green-500 hover:shadow-lg transition-all duration-200"
          >
            {/* Service icon */}
            <div className="text-green-700 mb-4">{service.icon}</div>

            {/* Service title + description */}
            <h2 className="text-xl font-semibold text-gray-800 mb-2">{service.title}</h2>
            <p className="text-gray-500 text-sm">{service.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Landing
