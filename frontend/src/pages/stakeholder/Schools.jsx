import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import API from '../../services/api'
import SchoolForm from '../../components/stakeholder/SchoolForm'
import SchoolEditModal from '../../components/stakeholder/SchoolEditModal'

// Schools page
// Responsibilities:
// - Fetch schools + regions from the backend
// - Render a school registration form and a table of schools
// - Support editing a school (modal) and archiving a school (API call)
function Schools() {
  // List of schools displayed in the table
  const [schools, setSchools] = useState([])

  // Lookup list used to show readable region names in the table (and for form dropdowns)
  const [regions, setRegions] = useState([])

  // UI state for initial data load
  const [loading, setLoading] = useState(true)

  // For active and inactive schools tabs
  const [activeTab, setActiveTab] = useState("active")  // "active" or "archived"

  // State for school edit modal
  // Note: submitting is declared here but not currently used inside this component.
  const [submitting, setSubmitting] = useState(false);
  const [showSchoolEditModal, setShowSchoolEditModal] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null)

  // Fetch all data needed for this page.
  // Promise.all loads schools and regions in parallel (faster than sequential requests).
  const fetchData = async () => {
    try {
      const [schoolsRes, regionRes] = await Promise.all([
        API.get('/schools/?include_archived=true'),
        API.get('/regions/')
      ])

      // Backend is expected to return arrays in .data
      setSchools(schoolsRes.data)
      setRegions(regionRes.data)
    } catch (error) {
      // Logs for developer troubleshooting; does not show a toast to the user.
      console.log('Failed to fetch data:', error)
    } finally {
      // Whether fetch succeeded or failed, stop showing the loading state.
      setLoading(false)
    }
  }

  // Initial page load: fetch schools + regions once on mount.
  useEffect(() => {
    fetchData()
  }, [])

  // Helper: given a region ID in a school record, return the region name for display.
  // Used in the table so users see names rather than numeric IDs.
  const getRegionName = (regionId) => {
    const region = regions.find((r) => r.id === regionId)
    return region ? region.name : 'N/A' // Fallback for missing region lookup data
  }

  // now fetch all schools (including archived). Then we filter in JavaScript based on the active tab
  const filteredSchools = schools.filter(
    (s) => activeTab === "active" ? !s.is_archived : s.is_archived
  )

  // Archive flow:
  // 1) Confirm action with the user
  // 2) Call backend archive endpoint
  // 3) Show toast feedback
  // 4) Refresh the data so UI reflects server state
  const handleArchive = async (school) => {
    // Prevent accidental archive operations via a confirmation dialog
    if (!window.confirm(`Archive "${school.name}"? It can be restored later.`)) {
      return
    }

    try {
      // Backend endpoint is expected to archive the given school.
      // Note: this route lacks a trailing slash compared to others in this project.
      await API.patch(`/schools/${school.id}/archive`)

      toast.success(`${school.name} archived`)

      // Refresh list after archive so table stays accurate
      fetchData()
    } catch (error) {
      // Prefer server-provided detail if available
      toast.error(error.response?.data?.detail || 'Failed to archive school')
    }
  }

  const handleRestore = async (school) => {
    if (!window.confirm(`Restore "${school.name}"?`)) return

    try {
      await API.patch(`/schools/${school.id}/restore`)
      toast.success(`${school.name} restored`)
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to restore school')
    }
  }

  return (
    <div>
      {/* Toast container for notifications on this page */}
      <Toaster position="top-right" />

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Schools</h1>
        <p className="text-gray-500 text-sm">Register and manage schools</p>
      </div>

      {/* Registration form
          - regions list is used to populate the Region dropdown
          - onSuccess triggers a refresh so the new school appears in the table immediately
          - Only shown on the Active tab (no point registering while viewing archived)
      */}
      {activeTab === "active" && (
        <SchoolForm regions={regions} onSuccess={fetchData} />
      )}

      {/* Schools table container with Active/Archived tabs */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        {/* Tab buttons */}
        <div className="flex gap-4 mb-4 border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab("active")}
            className={`pb-2 text-sm font-medium transition-colors ${
              activeTab === "active"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("archived")}
            className={`pb-2 text-sm font-medium transition-colors ${
              activeTab === "archived"
                ? "text-green-700 border-b-2 border-green-700"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Archived
          </button>
        </div>

        {/* Three-state rendering:
            1) Loading state while fetch is running
            2) Empty state when there are no schools for the current tab
            3) Table when schools exist
        */}
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : filteredSchools.length === 0 ? (
          <p className="text-gray-400">
            {activeTab === "active" ? "No schools registered yet." : "No archived schools."}
          </p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="pb-3 text-sm font-medium text-gray-500">School_id_code</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Name</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Code</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Region</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>

            <tbody>
              {/* Render one table row per school record */}
              {filteredSchools.map((school) => (
                <tr key={school.id} className="border-b border-gray-100 last:border-0">
                  {/* school.school_id_code is assumed to be a readable identifier for the school */}
                  <td className="py-3 text-sm text-gray-800">{school.school_id_code}</td>

                  {/* school.name displayed directly */}
                  <td className="py-3 text-sm text-gray-800">{school.name}</td>

                  {/* school.code displayed directly */}
                  <td className="py-3 text-sm text-gray-500">{school.code}</td>

                  {/* Convert region_id to region name using lookup list */}
                  <td className="py-3 text-sm text-gray-500">{getRegionName(school.region_id)}</td>

                  {/* Action buttons column
                      - Active tab: Edit + Archive buttons
                      - Archived tab: Restore button
                  */}
                  <td className="py-3">
                    {activeTab === "active" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            // Store clicked school as the "currently edited" record
                            setSelectedSchool(school)

                            // Open the edit modal
                            setShowSchoolEditModal(true)
                          }}
                          className="text-green-700 text-sm font-medium hover:text-green-800 
                                      whitespace-nowrap transition-all duration-200 ease-out 
                                      transform hover:-translate-y-1 pl-3 cursor-pointer"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleArchive(school)}
                          className="text-red-500 text-sm font-medium hover:text-red-700 
                                    whitespace-nowrap transition-all duration-200 ease-out 
                                    transform hover:-translate-y-1 pl-3 cursor-pointer"
                        >
                          Archive
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRestore(school)}
                        className="text-blue-600 text-sm font-medium hover:text-blue-800 
                                  whitespace-nowrap transition-all duration-200 ease-out 
                                  transform hover:-translate-y-1 pl-3 cursor-pointer"
                      >
                        Restore
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* School Edit Modal
          - isOpen controls visibility
          - onClose hides the modal
          - schoolData provides the record to edit
          - onSuccess refreshes the list after successful edit
      */}
      <SchoolEditModal
        isOpen={showSchoolEditModal}
        onClose={() => setShowSchoolEditModal(false)}
        schoolData={selectedSchool}
        onSuccess={fetchData}
      />
    </div>
  )
}

export default Schools