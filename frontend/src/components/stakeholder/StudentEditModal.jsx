import { useState, useEffect } from 'react'
import { LuX } from 'react-icons/lu'
import toast from 'react-hot-toast'
import API from '../../services/api'


// StudentEditModal
// Responsibilities:
// - Show a modal for editing an existing Student (current grade, Class teacher)
// - Pre-fill the form from StudentData whenever the modal opens or the selected student changes
// - Submit updates to the backend and notify the parent via onSuccess()


function StudentEditModal({isOpen, onClose, studentData, onSuccess}){
    // Local editable copy of fields we allow the user to change.
    // This avoids editing classroonData directly and keeps the form controlled.
    const [formData, setFormData] = useState({ name: '', gender: "" })

    // Used to disable the submit button and show "Saving..." while API request is in progress
    const [submitting, setSubmitting] = useState(false)


    // Whenever the modal is opened (isOpen) and we have a selected student (studentData),
    // copy its values into local form state so the form is pre-filled correctly.
    //
    // The `??` provides safe defaults in case the backend returns null/undefined values.
    useEffect(() => {
    if (isOpen && studentData) {
        setFormData({
        name: studentData.name ?? '',
        gender: studentData.gender ?? "",
        })

    }
    }, [isOpen, studentData])


    // If modal is closed, render nothing (component stays mounted but invisible).
    // This avoids adding/removing DOM content for the modal when not needed.
    if (!isOpen) return null


    // Generic change handler:
    // - Supports both text inputs and checkboxes
    // - Updates the correct field based on the input's "name" attribute
    const handleChange = (e) => {
    const { name, type, value, checked } = e.target
    setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
    }))
    }


  // Submit handler:
  // - Validates we have a student selected and a non-empty name
  // - Sends update request to backend
  // - Shows toast notifications and triggers parent refresh/close callbacks
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Guard: the modal should only submit if a teacher is selected
    if (!studentData?.id) {
      toast.error('No Student selected')
      return
    }

    // Guard: avoid sending blank grade
    if (!formData.name) {
      toast.error('Student Name is required')
      return
    }

    // Guard: avoid sending blank class teacher id
    if (!formData.gender) {
      toast.error('Gender is required')
      return
    }

    // Lock the form while saving to prevent duplicate submits
    setSubmitting(true)

    try {
      // Update teacher record in backend.
      // Endpoint is expected to accept { name, gender } in the request body.
      await API.put(`/students/${studentData.id}/`, formData)

      toast.success('Student updated successfully!')

      // Optional chaining: these props might be undefined depending on how the modal is used
      onSuccess?.()
      onClose?.()
    } catch (error) {
      // Prefer server-provided error detail if available, fallback to a generic message
      toast.error(error.response?.data?.detail || 'Failed to update Student')
    } finally {
      // Always unlock the form after request finishes
      setSubmitting(false)
    }


  }


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop:
            - visually dims the rest of the page
            - clicking it triggers onClose() (common UX pattern)
        */}

        <div className="absolute inset-0 bg-black/50" onClick={onClose}  />
        {/* Modal box (foreground) */}
        <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
            {/* Header: title + close button */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Edit Student Details</h3>

                {/* Close icon button */}
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600  transition-colors">
                    <LuX size={20} />
                </button>

            </div>


            {/* Form:
                - Controlled inputs (values come from formData)
                - Submission is handled by handleSubmit
            */}

            <form onSubmit={handleSubmit} className='space-y-4'>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Student Name
                    </label>
                    <input
                    type='text'
                    name='name'
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                                focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                    </input>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Student Gender
                    </label>
                    <input
                    type='text'
                    name='gender'
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                                focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                    </input>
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
                    {submitting ? 'Updating...' : 'Update Student'}
                </button>   


            </form>

        </div>


    </div>
  )



}


export default StudentEditModal