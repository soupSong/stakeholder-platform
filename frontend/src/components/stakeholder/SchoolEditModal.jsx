import { useState, useEffect } from 'react'
import { LuX } from 'react-icons/lu'
import toast from 'react-hot-toast'
import API from '../../services/api'

function SchoolEditModal({isOpen, onClose, schoolData, onSuccess}){
  // Local editable form state for fields this modal manages.
  // We keep a separate copy so we never mutate the incoming schoolData prop directly.
  const [formData, setFormData] = useState({
    name: "",
    code:"",
    allows_multi_class_teachers: false,
  });

  // Used to disable the submit button and show progress text while the API call is running
  const [submitting, setSubmitting] = useState(false);

  // When the modal opens, or when the selected school changes, pre-fill the form fields.
  // The `??` provides safe defaults if values are null/undefined.
  useEffect(() => {
    if (isOpen && schoolData) {
      setFormData({
        name: schoolData.name ?? '',
        code: schoolData.code ?? '',
        allows_multi_class_teachers: schoolData.allows_multi_class_teachers ?? false,
      })
    }
  }, [isOpen, schoolData])

  // If the modal is not open, render nothing.
  // This keeps the component mounted but removes it from the UI.
  if (!isOpen) return null;

  // Generic change handler for text inputs in this modal.
  // Uses the input's `name` attribute to decide which formData field to update.
  const handleChange = (e) => {
    const { name, type, value, checked } = e.target
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value })
  }

  // Submit handler:
  // - Validates required fields
  // - Sends update request to backend
  // - Shows toast feedback and then closes the modal
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Basic front-end validation before hitting the backend
    if (!formData.name || !formData.code) {
      toast.error('Please fill in all fields')
      return
    }

    // Lock the form during submission to prevent double-click duplicate requests
    setSubmitting(true)

    try {
      // Debug logging for developers (useful during integration/testing)
      console.log('Submitting update for school:', formData)

      // Backend is expected to update the school identified by schoolData.id.
      // Payload includes name + code (even though code input is disabled in the UI).
      await API.put(`/schools/${schoolData.id}/`, formData)

      toast.success('School updated successfully!')

      // Reset local state after a successful update
      setFormData({ name: '', code: '', allows_multi_class_teachers: false })

      // Notify parent so the school list can refresh
      onSuccess()

      // Close the modal after successful update
      onClose()
    } catch (error) {
      // Prefer server-provided error detail when available
      toast.error(error.response?.data?.detail || 'Failed to update school')
    } finally {
      // Always unlock the form when the request finishes
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop:
          - dark overlay behind the modal
          - clicking it triggers onClose() to dismiss the modal
      */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal box (foreground) */}
      <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
        {/* Header: title + close button */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Edit School Details
          </h3>

          {/* Close icon button */}
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <LuX size={20} />
          </button>
        </div>

        {/* Form:
            - Controlled inputs (value comes from formData)
            - Submission handled by handleSubmit
        */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              School Name
            </label>

            {/* Editable name field */}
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

            {/* Code field is displayed but intentionally not editable in this modal */}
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

          <div className="flex items-center gap-3">
              <input
                  type="checkbox"
                  name="allows_multi_class_teachers"
                  checked={formData.allows_multi_class_teachers}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-green-600 
                            focus:ring-green-500 cursor-pointer"
              />
              <label className="text-sm text-gray-700">
                  Allow one teacher to be class teacher for multiple classrooms
              </label>
          </div>

          {/* Submit button:
              - disabled during API call
              - label changes to show progress
          */}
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
