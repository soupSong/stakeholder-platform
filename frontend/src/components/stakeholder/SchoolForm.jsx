import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import API from '../../services/api'
import RegionModal from './RegionModal'

function SchoolForm({ regions, onSuccess }) {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    region_id: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [showRegionModal, setShowRegionModal] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.code || !formData.region_id) {
      toast.error("Please fill in all fields");
      return;
    }

    setSubmitting(true);
    try {
      await API.post("/schools/", formData);
      toast.success("School registered successfully!");
      setFormData({ name: "", code: "", region_id: "" });
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to register school");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Register New School
      </h2>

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
            placeholder="e.g. Green Valley Primary"
            className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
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

        <button
          type="submit"
          disabled={submitting}
          className="bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium
                     hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? "Registering..." : "Register School"}
        </button>
      </form>

      {/* Region Modal */}
      <RegionModal
        isOpen={showRegionModal}
        onClose={() => setShowRegionModal(false)}
        onSuccess={onSuccess}
      />
    </div>
  );
}

export default SchoolForm;