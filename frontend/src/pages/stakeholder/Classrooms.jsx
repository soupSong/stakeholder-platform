import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import API from '../../services/api'
import ClassroomForm from '../../components/stakeholder/ClassroomForm'
import ClassroomEditModal from '../../components/stakeholder/ClassroomEditModal'


function Classrooms() {

  // List of classrooms shown in the table
  const [classrooms, setClassrooms] = useState([])

  // Simple UI state to show a "Loading..." message until initial fetch completes
  const [loading, setLoading] = useState(true)


  // Modal state:
  // - showTeacherEditModal controls whether the edit modal is visible
  // - selectedTeacher holds the teacher record being edited
  const [showClassroomEditModal, setShowClassroomEditModal] = useState(false);
  const [selectedClasstoom, setSelectedClassroom] = useState(null)

  // Supporting lookup lists used by the form and helper functions
  const [schools, setSchools] = useState([])
  const [teachers, setTeachers] = useState([])
  const [regions, setRegions] = useState([])

    // Grades list according to the acceptable backend values
    const grades = [
                    { value: "NURSERY", label: "Nursery" },
                    { value: "LKG", label: "LKG" },
                    { value: "UKG", label: "UKG" },
                    { value: "KG", label: "KG" },
                    { value: "G1", label: "Grade 1" },
                    { value: "G2", label: "Grade 2" },
                    { value: "G3", label: "Grade 3" },
                    { value: "G4", label: "Grade 4" },
                    { value: "G5", label: "Grade 5" },
                    { value: "G6", label: "Grade 6" },
                    { value: "G7", label: "Grade 7" },
                    { value: "G8", label: "Grade 8" },
    ]


  // Fetch all data needed for this page in one go.
  // Uses Promise.all so teachers/schools/classrooms load in parallel (faster than sequential calls).
  const fetchData = async () => {
    try {
      const [teacherRes, schoolRes, classroomRes, regionRes] = await Promise.all([
        API.get('/teachers/'),
        API.get('/schools/'),
        API.get('/classrooms/'),
        API.get('/regions/')
      ])

      // Backend is expected to return arrays in .data for each endpoint.
      setTeachers(teacherRes.data)
      setSchools(schoolRes.data)
      setClassrooms(classroomRes.data)
      setRegions(regionRes.data)
    } catch (error) {
      // Note: this logs error for debugging but does not show a toast to the user.
      console.log('Failed to fetch data:', error)
    } finally {
      // Always stop showing the loading state after the request attempt completes,
      // whether it succeeded or failed.
      setLoading(false)
    }
  }


    // Initial page load: fetch classrooms + lookup lists once when the component mounts.
  useEffect(() => {
    fetchData()
  }, [])


  // Helper functions
  const getSchoolName = (schoolId) => {
    const school = schools.find((s) => s.id === schoolId)
    return school ? school.name : 'N/A' // Fallback if schools are not loaded or the ID isn't found.
  }

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find((t) => t.id === teacherId)
    return teacher ? teacher.name : 'N/A' // Fallback if schools are not loaded or the ID isn't found.
  }

  const getRegionName = (schoolId) => {
    const school = schools.find((s) => s.id === schoolId)
    if (!school) return 'N/A'
    const region = regions.find((r) => r.id === school.region_id)
    return region ? region.name : 'N/A' // Fallback if schools are not loaded or the ID isn't found.
  }

  // Archive flow:
  // 1) Ask for confirmation (browser confirm)
  // 2) Call backend archive endpoint
  // 3) Show toast feedback
  // 4) Refresh the page data so the table reflects the latest state
  const handleArchive = async (classroom) => {
    // Safety check: prevent accidental archives with a confirmation dialog.
    if (!window.confirm(`Archive "${classroom.classroom_id_code}"? It can be restored later.`)) {
      return
    }

    try {
      // Backend endpoint is expected to archive the classroom identified by classroom.id
      await API.patch(`/classrooms/${classroom.id}/archive/`)

      // Toast feedback for a successful archive action
      toast.success(`${classroom.classroom_id_code} archived`)

      // Refresh list after update so the UI stays in sync with the server.
      fetchData()
    } catch (error) {
      // Try to show backend-provided error details if available, otherwise show a generic message.
      toast.error(error.response?.data?.detail || 'Failed to archive classroom')
    }
  }

return (
    <div>
      {/* Toast container (react-hot-toast) for all notifications on this page */}
      <Toaster position="top-right" />

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Classrooms</h1>
        <p className="text-gray-500 text-sm">Register and manage classrooms</p>
      </div>

      {/* Registration form
          - schools/regions are passed as options for dropdowns (expected by TeacherForm)
          - onSuccess triggers a refresh so the new teacher appears in the table immediately
      */}
      <ClassroomForm teachers={teachers} schools={schools} regions={regions} onSuccess={fetchData} />


      {/* Classrooms table container */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Registered Classrooms</h2>

        {/* Three-state rendering:
            1) Loading state while data is being fetched
            2) Empty state when fetch succeeded but no classrooms exist
            3) Table view when there are classrooms to show
        */}
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : classrooms.length === 0 ? (
          <p className="text-gray-500">No classrooms registered yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                {/* Column headings reflect what is displayed in each cell below */}
                <th className="pb-3 text-sm font-medium text-gray-500">Classrooms_id_code</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Current Grade</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Section</th>
                <th className="pb-3 text-sm font-medium text-gray-500">School</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Class Teacher</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Region</th>
              </tr>
            </thead>

            <tbody>
              {/* Render one row per teacher record returned by the backend */}
              {classrooms.map((classroom) => (
                <tr key={classroom.id} className="border-b border-gray-100 last:border-0">
                  {/* classroom.classrooms_id_code is assumed to be a readable identifier for the classroom */}
                  <td className="py-3 text-sm text-gray-800">{classroom.classroom_id_code}</td>

                  {/* classroom.current_grade is displayed directly */}
                  <td className="py-3 text-sm text-gray-800">{classroom.current_grade}</td>

                  {/* classroom.section is displayed directly */}
                  <td className="py-3 text-sm text-gray-800">{classroom.section}</td>

                  {/* Convert classroom.school_id into a readable name using schools lookup list */}
                  <td className="py-3 text-sm text-gray-800">{getSchoolName(classroom.school_id)}</td>

                  {/* Convert classroom.class_teacher_id into a readable name using teachers lookup list */}
                  <td className="py-3 text-sm text-gray-800">{getTeacherName(classroom.class_teacher_id)}</td>

                  {/* Convert classroom.school_id into a readable name using regions lookup list */}
                  <td className="py-3 text-sm text-gray-800">{getRegionName(classroom.school_id)}</td>



                  {/* Action buttons column (edit + archive) */}
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        // Store the clicked teacher as the "current teacher being edited"
                        setSelectedClassroom(classroom)

                        // Open the edit modal
                        setShowClassroomEditModal(true)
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
                        handleArchive(classroom)
                      }}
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

      {/** Classroom Edit Modal
          - isOpen controls visibility
          - onClose closes the modal (does not reset selectedTeacher)
          - teacherData provides the teacher details to edit
          - onSuccess refreshes data after a successful edit
      */}
      <ClassroomEditModal
        isOpen={showClassroomEditModal}
        onClose={() => setShowClassroomEditModal(false)}
        grades = {grades}
        classroomData = {selectedClasstoom}
        teachersData = {teachers}
        onSuccess={fetchData}
      />
    </div>
  )

}

export default Classrooms