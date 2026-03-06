import { useEffect, useMemo, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import API from '../../services/api'
import StudentForm from '../../components/stakeholder/StudentForm'
import StudentEditModal from '../../components/stakeholder/StudentEditModal'
import StudentTransferModal from '../../components/stakeholder/StudentTransferModal'

function Students() {

  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)

  // Supporting lookup lists
  const [schools, setSchools] = useState([])
  const [regions, setRegions] = useState([])
  const [classrooms, setClassrooms] = useState([])

  // Edit modal state (uncomment when you build StudentEditModal)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false)

  const fetchData = async () => {
    try {
      const [studentsRes, schoolsRes, regionsRes, classroomsRes] = await Promise.all([
        API.get('/students/'),
        API.get('/schools/'),
        API.get('/regions/'),
        API.get('/classrooms/'),
      ])

      setStudents(studentsRes.data)
      setSchools(schoolsRes.data)
      setRegions(regionsRes.data)
      setClassrooms(classroomsRes.data)
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to fetch students')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Build fast lookup maps so we don't call .find() on every render for every row
  const classroomById = useMemo(() => {
    const map = new Map()
    classrooms.forEach(c => map.set(c.id, c))
    return map
  }, [classrooms])

  const schoolById = useMemo(() => {
    const map = new Map()
    schools.forEach(s => map.set(s.id, s))
    return map
  }, [schools])

  const regionById = useMemo(() => {
    const map = new Map()
    regions.forEach(r => map.set(r.id, r))
    return map
  }, [regions])

  // Archive handler
  const handleArchive = async (student) => {
    if (!window.confirm(`Archive "${student.name}"? It can be restored later.`)) {
      return
    }

    try {
      await API.patch(`/students/${student.id}/archive/`)
      toast.success(`${student.name} archived`)
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to archive student')
    }
  }

  return (
    <div>
      <Toaster position="top-right" />

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Students</h1>
        <p className="text-gray-500 text-sm">Register and manage students</p>
      </div>

      {/* Student Registration Form — add here when ready */}
      <StudentForm classrooms ={classrooms} schools={schools} regions={regions} onSuccess={fetchData} />

      {/* Student table */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Registered Students</h2>

        {loading ? (
          <p className="text-gray-500">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="text-gray-500">No students registered yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="pb-3 text-sm font-medium text-gray-500">Student ID</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Name</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Gender</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Grade</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Section</th>
                <th className="pb-3 text-sm font-medium text-gray-500">School</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Region</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => {
                // Chain lookups: student → classroom → school → region
                const classroom = classroomById.get(student.classroom_id) || null
                const school = classroom ? schoolById.get(classroom.school_id) || null : null
                const region = school ? regionById.get(school.region_id) || null : null

                return (
                  <tr key={student.id} className="border-b border-gray-100 last:border-0">
                    <td className="py-3 text-sm text-gray-800">
                      {student.student_id_code || '—'}
                    </td>

                    <td className="py-3 text-sm text-gray-800">
                      {student.name || '—'}
                    </td>

                    <td className="py-3 text-sm text-gray-800">
                      {student.gender || '—'}
                    </td>

                    <td className="py-3 text-sm text-gray-800">
                      {classroom?.current_grade || '—'}
                    </td>

                    <td className="py-3 text-sm text-gray-800">
                      {classroom?.section || '—'}
                    </td>

                    <td className="py-3 text-sm text-gray-800">
                      {school?.name || '—'}
                    </td>

                    <td className="py-3 text-sm text-gray-800">
                      {region?.name || '—'}
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudent(student)
                          setShowEditModal(true)
                          console.log("Edit clicked for:", student)
                        }}
                        className="text-green-700 text-sm font-medium hover:text-green-800 
                                    whitespace-nowrap transition-all duration-200 ease-out 
                                    transform hover:-translate-y-1 pl-3 cursor-pointer"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudent(student)
                          setShowTransferModal(true)
                        }}
                        className="text-blue-600 text-sm font-medium hover:text-blue-800 
                                    whitespace-nowrap transition-all duration-200 ease-out 
                                    transform hover:-translate-y-1 pl-3 cursor-pointer"
                      >
                        Transfer
                      </button>

                      <button
                        type="button"
                        onClick={() => handleArchive(student)}
                        className="text-red-500 text-sm font-medium hover:text-red-700 
                                  whitespace-nowrap transition-all duration-200 ease-out 
                                  transform hover:-translate-y-1 pl-3 cursor-pointer"
                      >
                        Archive
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Student Edit Modal — add here when ready */}
      <StudentEditModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        studentData={selectedStudent}
        onSuccess={fetchData}
      />

      <StudentTransferModal
        isOpen={showTransferModal}
        onClose={() => setShowTransferModal(false)}
        studentData={selectedStudent}
        classrooms={classrooms}
        onSuccess={fetchData}
      />

    </div>
  )
}

export default Students