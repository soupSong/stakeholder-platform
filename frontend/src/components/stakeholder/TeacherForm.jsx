import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import API from '../../services/api'

// Teacher registration form
// Responsibilities:
// - Collect teacher details (name, school, principal flag)
// - Optionally filter schools by region for easier selection
// - Submit the new teacher to the backend and notify the parent via onSuccess()
function TeacherForm({ schools, regions, onSuccess }) {
    // Local form state (single object so it's easy to reset / submit together)
    const [formData, setFormData] = useState({
        name: "",
        is_principal: false,
        school_id: "",
        region_id: "",
    });

    // Used to disable the submit button and show "Registering..." while the API call is in progress
    const [submitting, setSubmitting] = useState(false);

    // Derived list of schools to show in the School dropdown:
    // - If a region is selected, only show schools from that region
    // - Otherwise show all schools
    //
    // Note: This assumes schools have a "region_id" field, and region_id stores the region id.
    const filteredSchools = formData.region_id
    ? schools.filter(s => s.region_id === formData.region_id)
    : schools

    // Generic change handler for both <input> and <select>
    // - Reads name/type/value/checked from the DOM event
    // - Updates the matching field in formData
    const handleChange = (e) => {
    const { name, type, value, checked } = e.target

    // Special case: when region changes, we clear the selected school.
    // Reason: a school selected under one region may not be valid under another.
    if (name === "region_id") {
        setFormData(prev => ({
        ...prev,
        region_id: value,
        school_id: ""   // reset school when region changes
        }))
        return
    }

    // For checkboxes, use "checked" (boolean). For all others, use "value" (string).
    setFormData(prev => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value
    }))
    }

    // Submit handler:
    // - Validates minimum required fields
    // - Sends the POST request to create a teacher
    // - Shows toast notifications for success/failure
    // - Resets the form and calls onSuccess() so the parent can refresh its list
    const handleSubmit = async (e) => {
        // Prevent the browser from doing a full page reload on form submit
        e.preventDefault();

        // Basic front-end validation before calling the API
        // Note: The error message says "all fields", but it currently checks only name and school.
        if (!formData.name || !formData.school_id) {
        toast.error("Please fill in all fields");
        return;
        }

        // Lock the form while submitting to prevent double submissions
        setSubmitting(true);

        try {
        // Create teacher record in backend.
        // Note: region_id is only used for filtering in the UI; it is not sent to the API here.
        await API.post("/teachers/", {
        name: formData.name,
        school_id: formData.school_id,
        is_principal: formData.is_principal,
        });

        // Notify user and reset the form for the next entry
        toast.success("Teacher registered successfully!");
        setFormData({ name: "", is_principal: false, school_id: "", region_id: "" });

        // Let the parent component know the submission succeeded (typically triggers a data refresh)
        onSuccess();
        } catch (error) {
        // Prefer backend error detail if present, fallback to a generic message
        toast.error(error.response?.data?.detail || "Failed to register teacher");
        } finally {
        // Always re-enable the submit button after the API call finishes
        setSubmitting(false);
        }

    }

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Register New Teacher
            </h2>

            {/* Form submit is handled in handleSubmit */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Teacher Name
                    </label>

                    {/* Controlled input: value is always taken from state */}
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. John Doe"
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Filter by region (Optional)
                    </label>

                    {/* Controlled select: updates region_id; also resets school_id via handleChange special case */}
                    <select
                        name="region_id"
                        value={formData.region_id}
                        onChange={handleChange}
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="">Select a Region</option>
                        {regions.map((region) => (
                            <option key={region.id} value={region.id}>
                                {region.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        School
                    </label>

                    {/* School dropdown uses filteredSchools so the options match the selected region (if any) */}
                    <select
                        name="school_id"
                        value={formData.school_id}
                        onChange={handleChange}
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="">Select a school</option>
                        {filteredSchools.map((school) => (
                            <option key={school.id} value={school.id}>
                                {school.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="inline-flex items-center text-sm text-gray-700">
                        {/* Checkbox toggles boolean state (is_principal) */}
                        <input
                            type="checkbox"
                            name="is_principal"
                            checked={formData.is_principal}
                            onChange={handleChange}
                            className="form-checkbox h-4 w-4 text-green-600 transition duration-150 ease-in-out"
                        />
                        <span className="ml-2">Is Principal?</span>
                    </label>
                </div>

                <div>
                    {/* Submit button uses submitting state to prevent duplicate requests */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50
                            transition-all duration-200 ease-out transform hover:-translate-y-1"
                    >
                        {/* Small UX improvement: show progress state while API request is running */}
                        {submitting ? "Registering..." : "Register Teacher"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default TeacherForm
