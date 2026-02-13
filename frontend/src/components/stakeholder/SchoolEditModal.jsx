import { useState, useEffect } from 'react'
import { LuX } from 'react-icons/lu'
import toast from 'react-hot-toast'
import API from '../../services/api'


function SchoolEditModal({isOpen, onClose, schoolData, onSuccess}){
  const [formData, setFormData] = useState({
    name: "",
    code:"",
  });

  const [submitting, setSubmitting] = useState(false);

  // When modal opens / selected school changes, populate form
  useEffect(() => {
    if (isOpen && schoolData) {
      setFormData({
        name: schoolData.name ?? '',
        code: schoolData.code ?? '',
      })
    }
  }, [isOpen, schoolData])



  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }
  

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.code) {
      toast.error('Please fill in all fields')
      return
    }

    setSubmitting(true)
    try {
    // console.log('Submitting update for school ID:', schoolData.id, 'with data:', formData)
    console.log('Submitting update for school:', formData)
      await API.put(`/schools/${schoolData.id}/`, formData)
      toast.success('School updated successfully!')


      setFormData({ name: '', code: '' })
      onSuccess()
      onClose()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update school')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}

      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Edit School Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <LuX size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              School Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Arjun Nagar"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              School Code
            </label>
            <input
              type="text"
              name="code"
              disabled = {true}
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g. NR"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium
                       hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Updating...' : 'Update School'}
          </button>
        </form>


      </div>
    </div>
  );
}


export default SchoolEditModal