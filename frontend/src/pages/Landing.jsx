import { useNavigate } from 'react-router-dom'
import { FiUsers } from 'react-icons/fi'

function Landing() {
  const navigate = useNavigate()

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
      <h1 className="text-4xl font-bold text-gray-800 mb-2">EduTrack</h1>
      <p className="text-gray-500 mb-12">Select a service to continue</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <div
            key={service.title}
            onClick={() => navigate(service.path)}
            className="bg-white border border-gray-200 rounded-xl p-8 cursor-pointer
                       hover:border-green-500 hover:shadow-lg transition-all duration-200"
          >
            <div className="text-green-700 mb-4">{service.icon}</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">{service.title}</h2>
            <p className="text-gray-500 text-sm">{service.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Landing