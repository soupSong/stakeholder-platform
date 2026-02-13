import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import API from '../../services/api'

function TeacherForm({ schools, regions, onSuccess }) {
    const [formData, setFormData] = useState({
        name: "",
        is_principal: false,
        school_id: "",
        region_code: "",
    });
    const [submitting, setSubmitting] = useState(false);

    // Filtering schools
    const filteredSchools = formData.region_code
    ? schools.filter(s => s.region_id === formData.region_code)
    : schools

    const handleChange = (e) => {
    const { name, type, value, checked } = e.target

    if (name === "region_code") {
        setFormData(prev => ({
        ...prev,
        region_code: value,
        school_id: ""   // reset school when region changes
        }))
        return
    }

    setFormData(prev => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value
    }))
    }


    const handleSubmit = async (e) => {
        console.log('Submitting form with data:', formData)
        e.preventDefault();

        if (!formData.name || !formData.school_id) {
        toast.error("Please fill in all fields");
        return;
        }

        setSubmitting(true);

        try {
        await API.post("/teachers/", {
        name: formData.name,
        school_id: formData.school_id,
        is_principal: formData.is_principal,
        });
        toast.success("Teacher registered successfully!");
        setFormData({ name: "", is_principal: false, school_id: "", region_code: "" });
        onSuccess();
        } catch (error) {
        toast.error(error.response?.data?.detail || "Failed to register teacher");
        } finally {
        setSubmitting(false);
        }

    }

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Register New Teacher
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Teacher Name
                    </label>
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
                    <select
                        name="region_code"
                        value={formData.region_code}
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
                    <button
                        type="submit"
                        disabled={submitting}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50
                            transition-all duration-200 ease-out transform hover:-translate-y-1"
                    >
                        {submitting ? "Registering..." : "Register Teacher"}
                    </button>
                </div>
            </form>
        </div>
    );
}


export default TeacherForm
