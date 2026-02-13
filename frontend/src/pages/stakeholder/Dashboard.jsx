import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LuMapPin, LuSchool, LuUsers, LuDoorOpen, LuGraduationCap } from 'react-icons/lu'
import API from '../../services/api'

const statCards = [
  { label: 'Regions', icon: <LuMapPin size={20} />, path: null },
  { label: 'Schools', icon: <LuSchool size={20} />, path: '/stakeholder/schools' },
  { label: 'Teachers', icon: <LuUsers size={20} />, path: '/stakeholder/teachers' },
  { label: 'Classrooms', icon: <LuDoorOpen size={20} />, path: '/stakeholder/classrooms' },
  { label: 'Students', icon: <LuGraduationCap size={20} />, path: '/stakeholder/students' },
]

function Dashboard() {
  const navigate = useNavigate()
  const [counts, setCounts] = useState({
    Regions: 0,
    Schools: 0,
    Teachers: 0,
    Classrooms: 0,
    Students: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCounts() {
      try {
        const [regions, schools, teachers, classrooms, students] = await Promise.all([
          API.get('/regions/'),
          API.get('/schools/'),
          API.get('/teachers/'),
          API.get('/classrooms/'),
          API.get('/students/'),
        ])

        setCounts({
          Regions: regions.data.length,
          Schools: schools.data.length,
          Teachers: teachers.data.length,
          Classrooms: classrooms.data.length,
          Students: students.data.length,
        })
      } catch (error) {
        console.error('Failed to fetch counts:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCounts()
  }, [])

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 text-sm">Overview of all registered stakeholders</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            onClick={() => card.path && navigate(card.path)}
            className={`bg-white border border-gray-200 rounded-xl p-5
                       ${card.path ? 'cursor-pointer hover:border-green-500 hover:shadow-md' : ''}
                       transition-all duration-200`}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500">{card.label}</p>
              <span className="text-green-700">{card.icon}</span>
            </div>
            {loading ? (
              <p className="text-2xl font-bold text-gray-300">...</p>
            ) : (
              <p className="text-2xl font-bold text-gray-800">{counts[card.label]}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Dashboard