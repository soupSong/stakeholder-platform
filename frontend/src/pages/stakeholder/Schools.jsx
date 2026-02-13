import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import API from '../../services/api'
import SchoolForm from '../../components/stakeholder/SchoolForm'
import SchoolEditModal from '../../components/stakeholder/SchoolEditModal'

function Schools() {
  const [schools, setSchools] = useState([])
  const [regions, setRegions] = useState([])
  const [loading, setLoading] = useState(true)

  // State for school edit modal
  const [submitting, setSubmitting] = useState(false);
  const [showSchoolEditModal, setShowSchoolEditModal] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null)


  const fetchData = async () => {
    try {
      const [schoolsRes, regionRes] = await Promise.all([
        API.get('/schools/'),
        API.get('/regions/')
      ])
      setSchools(schoolsRes.data)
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

  // Helper function to get the region name for the reion id in the school data
  const getRegionName = (regionId) => {
    const region = regions.find((r) => r.id === regionId)
    return region ? region.name : 'N/A'
  }

  const handleArchive = async (school) => {
    if (!window.confirm(`Archive "${school.name}"? It can be restored later.`)) {
      return
    }

    try {
      await API.patch(`/schools/${school.id}/archive`)
      toast.success(`${school.name} archived`)
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to archive school')
    }
  }

  return (
    <div>
      <Toaster position="top-right" />

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Schools</h1>
        <p className="text-gray-500 text-sm">Register and manage schools</p>
      </div>

      {/* Registration form*/}
      <SchoolForm regions={regions} onSuccess={fetchData} />

      {/* Schools table */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Registered Schools</h2>

        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : schools.length === 0 ? (
          <p className="text-gray-400">No schools registered yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="pb-3 text-sm font-medium text-gray-500">School_id_code</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Name</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Code</th>
                <th className="pb-3 text-sm font-medium text-gray-500">Region</th>
              </tr>
            </thead>
            <tbody>
              {schools.map((school) => (
                <tr key={school.id} className="border-b border-gray-100 last:border-0">
                  
                  <td className="py-3 text-sm text-gray-800">{school.school_id_code}</td>
                  <td className="py-3 text-sm text-gray-800">{school.name}</td>
                  <td className="py-3 text-sm text-gray-500">{school.code}</td>
                  <td className="py-3 text-sm text-gray-500">{getRegionName(school.region_id)}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => {
                        
                        setSelectedSchool(school)
                        // console.log('Selected school for editing:', selectedSchool)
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
                  </td>


                </tr>

              ))}
            </tbody>
          </table>
        )}
      </div>

     {/* School Edit Modal */}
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