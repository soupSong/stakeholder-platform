import { useState } from 'react'
import { LuX } from 'react-icons/lu'
import toast from 'react-hot-toast'
import API from '../../services/api'

// RegionModal
// Purpose:
// - Show a modal form to create a new Region (name + code)
// - Submit the region to the backend
// - Notify the parent via onSuccess() so lists/dropdowns can refresh
function RegionModal({ isOpen, onClose, onSuccess }) {
  // Local form state for the fields this modal collects
  const [formData, setFormData] = useState({
    name: '',
    code: '',
  })

  // Used to disable the submit button and show progress text while API request is running
  const [submitting, setSubmitting] = useState(false)

  // If modal is closed, render nothing.
  // This keeps the component mounted but removes it from the UI.
  if (!isOpen) return null

  // Generic change handler:
  // Updates the field that matches the input's `name` attribute.
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // Submit handler:
  // - Validates required fields
  // - Calls backend to create the region
  // - Shows toast feedback
  // - Resets form and closes modal on success
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Basic front-end validation before making the API call
    if (!formData.name || !formData.code) {
      toast.error('Please fill in all fields')
      return
    }

    // Lock the form during submission to prevent duplicate requests
    setSubmitting(true)

    try {
      // Backend is expected to accept { name, code } in the request body
      await API.post('/regions/', formData)

      toast.success('Region added successfully!')

      // Reset modal inputs for the next time it opens
      setFormData({ name: '', code: '' })

      // Notify parent so region lists can refresh (e.g., dropdown options)
      onSuccess()

      // Close modal after successful creation
      onClose()
    } catch (error) {
      // Prefer backend-provided error details when available
      toast.error(error.response?.data?.detail || 'Failed to add region')
    } finally {
      // Always unlock the form after request finishes
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop:
          - dark overlay behind the modal
          - clicking it triggers onClose() to dismiss the modal
      */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal box (foreground) */}
      <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
        {/* Header: title + close icon */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Add New Region</h3>

          {/* Close button */}
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <LuX size={20} />
          </button>
        </div>

        {/* Form:
            - Controlled inputs (values come from formData)
            - Submission handled by handleSubmit
        */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Region Name
            </label>

            {/* Region name input */}
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Northern Region"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Region Code
            </label>

            {/* Region code input (often used as a short identifier) */}
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g. NR"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Submit button:
              - disabled while submitting
              - label changes to show progress
          */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium
                       hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Adding...' : 'Add Region'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default RegionModal
