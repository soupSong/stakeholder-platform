import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import API from '../../services/api'
import { LuInfo } from "react-icons/lu"


function ClassroomForm({regions, schools, teachers, onSuccess}){
    // Local form state (single object so it's easy to reset / submit together)
    const [formData, setFormData] = useState({
        current_grade: "",
        grade_one_year: "",
        region_id: "",
        school_id: "",
        class_teacher_id: "",
        section: "A"
    });

    // Used to disable the submit button and show "Registering..." while the API call is in progress
    const [submitting, setSubmitting] = useState(false);

    // Note: This assumes schools have a "region_id" field, and region_code stores the region id.
    const filteredSchools = formData.region_id
    ? schools.filter(s => s.region_id === formData.region_id)
    : schools

    // Note: This assumes teachers have a "school_id" field, and school_id stores the region id.
    const filteredTeachers = formData.school_id
    ? teachers.filter(t => t.school_id === formData.school_id)
    : teachers

    // Grades list according to the acceptable backend values
    const grades = [
                    { value: "NURSERY", label: "Nursery" },
                    { value: "LKG", label: "LKG" },
                    { value: "UKG", label: "UKG" },
                    { value: "KG", label: "KG" },
                    { value: "G1", label: "Grade 1" },
                    { value: "G2", label: "Grade 2" },
                    { value: "G3", label: "Grade 3" },
                    { value: "G4", label: "Grade 4" },
                    { value: "G5", label: "Grade 5" },
                    { value: "G6", label: "Grade 6" },
                    { value: "G7", label: "Grade 7" },
                    { value: "G8", label: "Grade 8" },
    ]

    // Year selection options
    const currentYear = new Date().getFullYear()

    const years = Array.from({ length: 10 }, (_, i) => currentYear + i)
    // This gives: [2025, 2026, 2027, ...]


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
            school_id: "",   // reset school when region changes
            class_teacher_id: "" // reset teacher when region changes
            }))
            return
        }

        // Special case: when school changes, we clear the selected teacher.
        // Reason: a teacher selected under one school may not be valid under another.
        if (name === "school_id") {
            setFormData(prev => ({
            ...prev,
            school_id: value,
            class_teacher_id: ""   // reset teacher when school changes
            }))
            return
        }

        // Default handler
        setFormData(prev => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value
        }))
    }



    // Submit handler:
    // - Validates minimum required fields
    // - Sends the POST request to create a classroom
    // - Shows toast notifications for success/failure
    // - Resets the form and calls onSuccess() so the parent can refresh its list
    const handleSubmit = async (e) => {
        // Prevent the browser from doing a full page reload on form submit
        e.preventDefault();

        console.log(formData)

        // Basic front-end validation before calling the API
        // Note: The error message says "all fields", but it currently checks only name and school.
        if (!formData.current_grade || !formData.grade_one_year || !formData.section || !formData.school_id || !formData.class_teacher_id) {
        toast.error("Please fill in all fields");
        return;
        }
        // Lock the form while submitting to prevent double submissions
        setSubmitting(true);

        try {
        // Create classroom record in backend.
        // Note: region_id is only used for filtering in the UI; it is not sent to the API here.
        await API.post("/classrooms/", {
            grade_one_year: formData.grade_one_year,
            section: formData.section,
            school_id: formData.school_id,
            class_teacher_id: formData.class_teacher_id,
            current_grade: formData.current_grade
        });

        // Notify user and reset the form for the next entry
        toast.success("Classroom registered successfully!");
        setFormData({ current_grade: "", grade_one_year: "", region_id: "", school_id: "", class_teacher_id: "", section: "A" });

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
                Register New classroom
            </h2>

            {/*Info box */}
            <div className="flex items-start gap-3 bg-stone-100 border border-stone-200 
                            text-stone-700 rounded-2xl p-5">
            <div className="mt-0.5 text-emerald-700">
                <LuInfo size={20} />
            </div>

            <p className="text-sm leading-relaxed">
                A <span className="font-semibold">Classroom</span> is not the same as a 
                <span className="font-semibold"> Grade</span>. 
                This classroom is tracked over years as it progresses across grades.
            </p>
            </div>

            {/* Form submit is handled in handleSubmit */}
            <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Current Grade
                    </label>

                    {/*Grade sellections based on the values that are accepted by the backend */}
                    <select
                    name = "current_grade"
                    value={formData.current_grade}
                    onChange={handleChange}
                    className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                    
                    <option value="">Select a Grade</option>
                    {
                        grades.map((grade) => (
                        <option key={grade.value} value={grade.value}>
                        {grade.label}
                        </option>
                        ))
                    }
                        
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Year in which this classroom will be/Was in Grade 1
                    </label>

                    <select
                        name="grade_one_year"
                        value={formData.grade_one_year}
                        onChange={handleChange}
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="">Select Year</option>
                        {years.map((year) => (
                        <option key={year} value={year}>
                            {year}
                        </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Filter by region (Optional)
                    </label>

                    {/* Controlled select: updates region_code; also resets school_id via handleChange special case */}

                    <select
                    name='region_id'
                    value={formData.region_id}
                    onChange={handleChange}
                    className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"

                    
                    >
                        <option value="">Select a Region</option>
                        {
                            regions.map((region) => (
                                <option key={region.id} value={region.id}>
                                    {region.name}
                                </option>
                            ))
                        }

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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Class Teacher
                    </label>

                    {/* Teacher dropdown uses filteredTeachers so the options match the selected School (if any) */}
                    <select
                        name="class_teacher_id"
                        value={formData.class_teacher_id}
                        onChange={handleChange}
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="">Select a teacher</option>
                        {filteredTeachers.map((teacher) => (
                            <option key={teacher.id} value={teacher.id}>
                                {teacher.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Section (It's "A" by default)
                    </label>

                    {/* Sections dropdown */}
                    <select
                        name="section"
                        value={formData.section}
                        onChange={handleChange}
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        
                    </select>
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
                        {submitting ? "Registering..." : "Register Classroom"}
                    </button>
                </div>

            </form>



        </div>
    )

}


export default ClassroomForm