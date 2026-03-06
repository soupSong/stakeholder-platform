import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import API from '../../services/api'
import { LuInfo } from "react-icons/lu"

function StudentForm({classrooms, schools, regions, onSuccess}){
    //Local form state
    const [formData, setFormData] = useState({
        name: '',
        classroom_id: '',
        gender: '',
        school_id: '',
        region_id: '',
        current_grade: '',
        section: ''
    });

    // Used to disable the submit button and show "Registering..." while the API call is in progress
    const [submitting, setSubmitting] = useState(false);
    
    // Creating functions that can get us filtered list of schools based on regions
    const filteredSchools = formData.region_id
        ? schools.filter(s => s.region_id === formData.region_id)
        : schools

    // creating functions that can give us:
        // 1) classroom_id based on selected school, current grade, and section
    const filteredClassrooms = formData.school_id && formData.current_grade && formData.section
        ? classrooms.filter(c => c.school_id === formData.school_id && c.current_grade === formData.current_grade && c.section === formData.section)
        : []
    

    // Grades and sections are static lists, so we can hardcode them here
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

    const sections = [
                    { value: "A", label: "Section A" },
                    { value: "B", label: "Section B" },
                    { value: "C", label: "Section C" },
                    { value: "D", label: "Section D" },
    ]

    // Handle form input changes
    const handleChange = (e) => {
        const { name, type, value, checked } = e.target

        // When region changes, we clear everything below it (school, grade, section, classroom) since they depend on the region
        if(name === 'region_id') {
            setFormData(prev => ({
                ...prev,
                region_id: value,
                school_id: '',
                current_grade: '',
                section: '',
                classroom_id: ''
            }))
            return
        }

        // Default handler
        setFormData(prev => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value
        }))
    }


    // Handle form submission (Currenty just logs the data, we will replace with APIs and all later)
    const handleSubmit = async (e) => {
        // Prevent default form submission behavior (page reload)
        e.preventDefault()

        // Basic validation: Check required fields
        if (!formData.name || !formData.classroom_id || !formData.gender) {
            toast.error("Please fill in all required fields")
            return
        }

        // lock the form and show submitting state
        setSubmitting(true)

        try {
            // console.log("Submitting form with data:", formData)

            // We will write the API calls
            await API.post("/students/", {
                name: formData.name,
                classroom_id: formData.classroom_id,
                gender: formData.gender
            })
            
            // On success, show a success toast and call the onSuccess callback to refresh the student list
            toast.success("Student registered successfully!")

            // We will use setFormData to clear the form after successful submission
            setFormData({
                name: '',
                classroom_id: '',
                gender: '',
                school_id: '',
                region_id: '',
                current_grade: '',
                section: ''
            })

            // Let the parent component know that we successfully added a student, so it can refresh the list
            onSuccess()
        } catch (error) {
            console.error("Error registering student:", error)
            // prefer backedend error message if available, otherwise show generic error
            const errorMessage = error.response?.data?.message || "Failed to register student. Please try again."
            toast.error(errorMessage)
        } finally {
            // Unlock the form
            setSubmitting(false)
        }
    }

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Register New Student
            </h2>


            {/* Info Box */}
            <div className="flex items-start gap-3 bg-stone-100 border border-stone-200 
                            text-stone-700 rounded-2xl p-5">
                <div className="mt-0.5 text-emerald-700">
                    <LuInfo size={20} />
                </div>
                <p className="text-sm leading-relaxed">
                    A <span className="font-semibold">New Student</span> can be registered here. 
                    Enter important student details here.
                </p>
            </div>

            {/* Form submit is handled in handleSubmit */}

            <form onSubmit={handleSubmit} className="space-y-4">

                {/* Now we will add the region and school fields */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Region
                    </label>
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
                        Select Current grade
                    </label>

                    {/* Grade sellections based on the values that are accepted by the backend */}
                    <select
                    name='current_grade'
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
                        Select Grade Section
                    </label>

                    {/* Section selections based on the values that are accepted by the backend */}
                    <select
                    name='section'
                    value={formData.section}
                    onChange={handleChange}
                    className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="">Select a Section</option>
                        {
                            sections.map((section) => (
                            <option key={section.value} value={section.value}>
                            {section.label}
                            </option>
                            ))
                        }

                    </select>
                </div>


                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select School
                    </label>
                    <select
                    name='school_id'
                    value={formData.school_id}
                    onChange={handleChange}
                    className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="">Select a School</option>
                        {
                            filteredSchools.map((school) => (
                            <option key={school.id} value={school.id}>
                            {school.name}
                            </option>
                            ))
                        }
                    </select>
                </div>

                {/* Now use use the school_id, current_grade, section fields to filter the available classroom_id_code */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Classroom
                    </label>
                        <select
                        name="classroom_id"
                        value={formData.classroom_id}
                        onChange={handleChange}
                        className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                        <option value="">Select a Classroom</option>

                        {formData.school_id && formData.current_grade && formData.section && filteredClassrooms.length === 0 ? (
                            <option key={""} value="" disabled>
                            No classroom found for selected school/grade/section
                            </option>
                        ) : (
                            filteredClassrooms.map((classroom) => (
                            <option key={classroom.id} value={classroom.id}>
                                {`${classroom.current_grade} - Section ${classroom.section} (${classroom.classroom_id_code})`}
                            </option>
                            ))
                        )}
                        </select>
                </div>

                {/* Now we will get the student related data */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Student Name
                    </label>
                    <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter student name"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Gender
                    </label>
                    <select
                    name='gender'
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full md:w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm
                                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option key="gender-select" value="">Select Gender</option>
                        <option key="MALE" value="MALE">Male</option>
                        <option key="FEMALE" value="FEMALE">Female</option>
                        <option key="OTHER" value="OTHER">Other</option>
                    </select>
                </div>

                <div>
                    {/* submit button uses submitting state to prevent duplicates */}
                    <button
                    type="submit"
                    disabled={submitting}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 
                            focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50
                            transition-all duration-200 ease-out transform hover:-translate-y-1"
                    >
                    {submitting ? "Registering..." : "Register Student"}
                    </button>
                </div>

            </form>

        </div>
    )


    
}


export default StudentForm