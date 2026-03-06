import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import API from '../../services/api'
import RegionModal from './RegionModal'

// School registration form
// Responsibilities:
// - Collect school details (name, code, region)
// - Submit a new school to the backend
// - Allow creating a new Region from within the flow (via RegionModal)
// - Notify the parent component via onSuccess() after successful actions
function SchoolForm({ regions, onSuccess }) {
  // Local form state: one object so we can submit and reset the form in a single step
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    region_id: "",
  });

  // Used to disable the submit button and show progress text while the API call is running
  const [submitting, setSubmitting] = useState(false);

  // Controls whether the "Add New Region" modal is visible
  const [showRegionModal, setShowRegionModal] = useState(false);

  // Generic input/select change handler for this form.
  // It updates the formData key that matches the input's "name" attribute.
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit handler:
  // - Prevents default browser form submit behavior
  // - Validates required fields
  // - Sends POST request to create a school record
  // - Shows toast notifications and resets the form on success
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic front-end validation before contacting the backend
    if (!formData.name || !formData.code || !formData.region_id) {
      toast.error("Please fill in all fields");
      return;
    }

    // Lock the form while the request is in progress to avoid accidental double submissions
    setSubmitting(true);

    try {
      // Backend is expected to accept { name, code, region_id } in the request body
      await API.post("/schools/", formData);

      // User feedback + reset to a clean state for the next entry
      toast.success("School registered successfully!");
      setFormData({ name: "", code: "", region_id: "" });

      // Let the parent refresh its list / dropdown options
      onSuccess();
    } catch (error) {
      // Prefer backend error details if provided, fallback to a generic message
      toast.error(error.response?.data?.detail || "Failed to register school");
    } finally {
      // Always unlock the form when request completes (success or failure)
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Register New School
      </h2>

      {/* Form submission is handled by handleSubmit */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            School Name
          </label>

          {/* Controlled input: value comes from formData, changes go through handleChange */}
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Green Valley Primary"
            className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            School Code
          </label>

          {/* School code is collected as plain text; backend validation (uniqueness/format) is assumed */}
          <input
            type="text"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="e.g. GVP"
            className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Region
          </label>

          {/* Region dropdown: options come from the parent-provided regions list */}
          <select
            name="region_id"
            value={formData.region_id}
            onChange={handleChange}
            className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select a region</option>
            {regions.map((region) => (
              <option key={region.id} value={region.id}>
                {region.name}
              </option>
            ))}
          </select>

          {/* Opens a modal to create a new Region without leaving this page */}
          <button
            type="button"
            onClick={() => setShowRegionModal(true)}
            className="text-green-700 text-sm font-medium hover:text-green-800 
                                whitespace-nowrap transition-all duration-200 ease-out 
                                transform hover:-translate-y-1 pl-3 cursor-pointer"
          >
            + Add New
          </button>
        </div>

        {/* Submit button:
            - disabled while submitting
            - label changes to show progress
        */}
        <button
          type="submit"
          disabled={submitting}
          className="bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium
                     hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? "Registering..." : "Register School"}
        </button>
      </form>

      {/* Region Modal
          - isOpen controls visibility
          - onClose hides the modal
          - onSuccess calls the parent onSuccess so region lists can refresh after creation
      */}
      <RegionModal
        isOpen={showRegionModal}
        onClose={() => setShowRegionModal(false)}
        onSuccess={onSuccess}
      />
    </div>
  );
}

export default SchoolForm;
