import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import API from '../../services/api'
import TeacherForm from '../../components/stakeholder/TeacherForm'
import TeacherEditModal from '../../components/stakeholder/TeacherEditModal'

// Teachers page
// - Fetches teacher + school + region data from the backend
// - Renders a registration form and a table of registered teachers
// - Supports editing (via modal) and archiving (via API call)
function Teachers() {
  // List of teachers shown in the table
  const [teachers, setTeachers] = useState([])

  // Supporting lookup lists used by the form and helper functions
  const [schools, setSchools] = useState([])
  const [regions, setRegions] = useState([])

  // Simple UI state to show a "Loading..." message until initial fetch completes
  const [loading, setLoading] = useState(true)

  // Modal state:
  // - showTeacherEditModal controls whether the edit modal is visible
  // - selectedTeacher holds the teacher record being edited
  const [showTeacherEditModal, setShowTeacherEditModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null)

  // Fetch all data needed for this page in one go.
  // Uses Promise.all so teachers/schools/regions load in parallel (faster than sequential calls).
  const fetchData = async () => {
    try {
      const [teacherRes, schoolRes, regionRes] = await Promise.all([
        API.get('/teachers/'),
        API.get('/schools/'),
        API.get('/regions/')
      ])

      // Backend is expected to return arrays in .data for each endpoint.
      setTeachers(teacherRes.data)
      setSchools(schoolRes.data)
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

  // Initial page load: fetch teachers + lookup lists once when the component mounts.
  useEffect(() => {
    fetchData()
  }, [])

  // Helper: given a school ID from teacher data, find and return the matching school name.
  // This is used while rendering the table so we can show a readable school name.
  const getSchoolName = (schoolId) => {
    const school = schools.find((s) => s.id === schoolId)
    return school ? school.name : 'N/A' // Fallback if schools are not loaded or the ID isn't found.
  }

  // Archive flow:
  // 1) Ask for confirmation (browser confirm)
  // 2) Call backend archive endpoint
  // 3) Show toast feedback
  // 4) Refresh the page data so the table reflects the latest state
  const handleArchive = async (teacher) => {
    // Safety check: prevent accidental archives with a confirmation dialog.
    if (!window.confirm(`Archive "${teacher.name}"? It can be restored later.`)) {
      return
    }

    try {
      // Backend endpoint is expected to archive the teacher identified by teacher.id
      await API.patch(`/teachers/${teacher.id}/archive/`)

      // Toast feedback for a successful archive action
      toast.success(`${teacher.name} archived`)

      // Refresh list after update so the UI stays in sync with the server.
      fetchData()
    } catch (error) {
      // Try to show backend-provided error details if available, otherwise show a generic message.
      toast.error(error.response?.data?.detail || 'Failed to archive teacher')
    }
  }

  return (
    <div>
      {/* Toast container (react-hot-toast) for all notifications on this page */}
      <Toaster position="top-right" />

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Teachers</h1>
        <p className="text-gray-500 text-sm">Register and manage teachers</p>
      </div>

      {/* Registration form
          - schools/regions are passed as options for dropdowns (expected by TeacherForm)
          - onSuccess triggers a refresh so the new teacher appears in the table immediately
      */}
      <TeacherForm schools={schools} regions={regions} onSuccess={fetchData} />

      {/* Teachers table container */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Registered Teachers</h2>

        {/* Three-state rendering:
            1) Loading state while data is being fetched
            2) Empty state when fetch succeeded but no teachers exist
            3) Table view when there are teachers to show
        */}
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : teachers.length === 0 ? (
          <p className="text-gray-500">No teachers registered yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                {/* Column headings reflect what is displayed in each cell below */}
                <th className="pb-3 text-sm font-medium text-gray-500">Teacher_code_id</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Name</th>
                <th className="pb-3 text-sm font-medium text-gray-500">School</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Is Principal</th>
              </tr>
            </thead>

            <tbody>
              {/* Render one row per teacher record returned by the backend */}
              {teachers.map((teacher) => (
                <tr key={teacher.id} className="border-b border-gray-100 last:border-0">
                  {/* teacher.teacher_id_code is assumed to be a readable identifier for the teacher */}
                  <td className="py-3 text-sm text-gray-800">{teacher.teacher_id_code}</td>

                  {/* teacher.name is displayed directly */}
                  <td className="py-3 text-sm text-gray-800">{teacher.name}</td>

                  {/* Convert teacher.school_id into a readable name using schools lookup list */}
                  <td className="py-3 text-sm text-gray-800">{getSchoolName(teacher.school_id)}</td>

                  {/* Render a friendly Yes/No for boolean values */}
                  <td className="py-3 text-sm text-gray-500">{teacher.is_principal ? 'Yes' : 'No'}</td>

                  {/* Action buttons column (edit + archive) */}
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        // Store the clicked teacher as the "current teacher being edited"
                        setSelectedTeacher(teacher)

                        // Open the edit modal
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

      {/** Teacher Edit Modal
          - isOpen controls visibility
          - onClose closes the modal (does not reset selectedTeacher)
          - teacherData provides the teacher details to edit
          - onSuccess refreshes data after a successful edit
      */}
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
