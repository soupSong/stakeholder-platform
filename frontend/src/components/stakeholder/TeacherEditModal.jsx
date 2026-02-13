import { useState, useEffect } from 'react'
import { LuX } from 'react-icons/lu'
import toast from 'react-hot-toast'
import API from '../../services/api'

function TeacherEditModal({ isOpen, onClose, teacherData, onSuccess }) {
  const [formData, setFormData] = useState({ name: '', is_principal: false })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen && teacherData) {
      setFormData({
        name: teacherData.name ?? '',
        is_principal: teacherData.is_principal ?? false,
      })
    }
  }, [isOpen, teacherData])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!teacherData?.id) {
      toast.error('No teacher selected')
      return
    }
    if (!formData.name) {
      toast.error('Teacher name is required')
      return
    }

    setSubmitting(true)
    try {
    //   console.log('Submitting update for teacher:', formData)

        await API.put(`/teachers/${teacherData.id}/`, formData)

      toast.success('Teacher updated successfully!')
      onSuccess?.()
      onClose?.()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update teacher')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal box */}
      <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Edit Teacher Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <LuX size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teacher Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <label className="inline-flex items-center text-sm text-gray-700">
            <input
              type="checkbox"
              name="is_principal"
              checked={formData.is_principal}
              onChange={handleChange}
              className="form-checkbox h-4 w-4 text-green-600 transition duration-150 ease-in-out"
            />
            <span className="ml-2">Is Principal?</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium
                       hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default TeacherEditModal
