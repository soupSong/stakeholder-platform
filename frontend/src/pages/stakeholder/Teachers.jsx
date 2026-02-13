import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import API from '../../services/api'
import TeacherForm from '../../components/stakeholder/TeacherForm'
import TeacherEditModal from '../../components/stakeholder/TeacherEditModal'

function Teachers() {
  const [teachers, setTeachers] = useState([])
  const [schools, setSchools] = useState([])
  const [regions, setRegions] = useState([])
  const [loading, setLoading] = useState(true)

  // for Teacher edit modal
  const [showTeacherEditModal, setShowTeacherEditModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null)


  const fetchData = async () => {
    try {
      const [teacherRes, schoolRes, regionRes] = await Promise.all([
        API.get('/teachers/'),
        API.get('/schools/'),
        API.get('/regions/')
      ])
      setTeachers(teacherRes.data)
      setSchools(schoolRes.data)
      setRegions(regionRes.data)
    } catch (error) {
      console.log('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    fetchData()
  }, [])

  // Helper function to get the School name for the School id in the teacher data
  const getSchoolName = (schoolId) => {
    const school = schools.find((s) => s.id === schoolId)
    return school ? school.name : 'N/A'
  }

  const handleArchive = async (teacher) => {
    if (!window.confirm(`Archive "${teacher.name}"? It can be restored later.`)) {
      return
    }

    try {
      await API.patch(`/teachers/${teacher.id}/archive/`)
      toast.success(`${teacher.name} archived`)
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to archive teacher')
    }
  }


  return (
    <div>
      <Toaster position="top-right" />

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Teachers</h1>
        <p className="text-gray-500 text-sm">Register and manage teachers</p>
      </div>

      {/* Registration form*/}
      <TeacherForm schools={schools} regions={regions} onSuccess={fetchData} />


      {/* Teachers table */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Registered Teachers</h2>
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : teachers.length === 0 ? (
          <p className="text-gray-500">No teachers registered yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="pb-3 text-sm font-medium text-gray-500">Teacher_code_id</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Name</th>
                <th className="pb-3 text-sm font-medium text-gray-500">School</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Is Principal</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((teacher) => (
                <tr key={teacher.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-3 text-sm text-gray-800">{teacher.teacher_id_code}</td>
                  <td className="py-3 text-sm text-gray-800">{teacher.name}</td>
                  <td className="py-3 text-sm text-gray-800">{getSchoolName(teacher.school_id)}</td>
                  <td className="py-3 text-sm text-gray-500">{teacher.is_principal ? 'Yes' : 'No'}</td>

                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        
                        setSelectedTeacher(teacher)
                        // console.log('Selected teacher for editing:', selectedTeacher)
                        setShowTeacherEditModal(true)
                      }}
                      className="text-green-700 text-sm font-medium hover:text-green-800 
                                  whitespace-nowrap transition-all duration-200 ease-out 
                                  transform hover:-translate-y-1 pl-3 cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleArchive(teacher)}
                      className="text-red-500 text-sm font-medium hover:text-red-700 
                                whitespace-nowrap transition-all duration-200 ease-out 
                                transform hover:-translate-y-1 pl-3 cursor-pointer"
                    >
                      Archive
                    </button>


                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        </div>

        {/** Teacher Edit Modal */}
          <TeacherEditModal
            isOpen={showTeacherEditModal}
            onClose={() => setShowTeacherEditModal(false)}
            teacherData={selectedTeacher}
            onSuccess={fetchData}
          />
      </div>
  )
}

export default Teachers