import { useState, useEffect } from 'react'
import { LuX } from 'react-icons/lu'
import toast from 'react-hot-toast'
import API from '../../services/api'

function StudentTransferModal({ isOpen, onClose, studentData, classrooms, onSuccess }) {
  const [toClassroomId, setToClassroomId] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Reset selection when modal opens with new student
  useEffect(() => {
    if (isOpen) {
      setToClassroomId("")
    }
  }, [isOpen, studentData])

  if (!isOpen) return null

  // Find the student's current classroom, then filter to same school only
  const currentClassroom = classrooms.find(c => c.id === studentData?.classroom_id)
  const availableClassrooms = classrooms.filter(
    c => c.school_id === currentClassroom?.school_id && c.id !== studentData?.classroom_id
  )

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!toClassroomId) {
      toast.error("Please select a classroom")
      return
    }

    setSubmitting(true)

    try {
      await API.patch(`/students/${studentData.id}/transfer`, {
        to_classroom_id: toClassroomId,
      })

      toast.success(`${studentData.name} transferred successfully!`)
      onSuccess()
      onClose()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to transfer student')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Transfer Student</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <LuX size={20} />
          </button>
        </div>

        <div className="bg-stone-100 border border-stone-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-stone-700">
            Transferring <span className="font-semibold">{studentData?.name}</span>
            {" "}({studentData?.student_id_code})
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Transfer to Classroom
            </label>
            <select
              value={toClassroomId}
              onChange={(e) => setToClassroomId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">Select a classroom</option>
              {availableClassrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.classroom_id_code} — {classroom.current_grade} {classroom.section}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium
                       hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Transferring...' : 'Transfer Student'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default StudentTransferModal