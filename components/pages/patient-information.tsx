"use client"

import React, { useEffect, useState } from "react"
import { Header } from "./header"
import axiosInstance from "../api/axiosInstance"
import ProjectApiList from "../api/ProjectApiList"

interface PatientData {
    slNo: string
    billNo: string
    date: string
    patientName: string
    sex: string
    age: string
    mobileNumber: string
    fatherHusbandName: string
    hospitalName: string
    referredByDr: string
    crn: string
    ward: string
    bed: string
    ipdNo: string
    dateOfIPD: string
}

interface PatientInformationProps {
    onSubmit: (data: PatientData) => void
}

const getCurrentDateTime = () => {
    const istDate = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );

    const year = istDate.getFullYear();
    const month = String(istDate.getMonth() + 1).padStart(2, "0");
    const day = String(istDate.getDate()).padStart(2, "0");
    const hours = String(istDate.getHours()).padStart(2, "0");
    const minutes = String(istDate.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
};


export default function PatientInformation({ onSubmit }: PatientInformationProps) {
    const [formData, setFormData] = useState<PatientData>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("patientFormData");
            if (saved) return JSON.parse(saved);
        }

        return {
            date: getCurrentDateTime(),
            slNo: "",
            billNo: "",
            patientName: "",
            sex: "",
            age: "",
            mobileNumber: "",
            fatherHusbandName: "",
            hospitalName: "",
            referredByDr: "",
            crn: "",
            ward: "",
            bed: "",
            ipdNo: "",
            dateOfIPD: "",
        };
    });


    const [errors, setErrors] = useState<{ [key: string]: string }>({})

    // Load saved form data when component loads
    useEffect(() => {
        const saved = localStorage.getItem("patientFormData");
        if (saved) {
            setFormData(JSON.parse(saved));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem("patientFormData", JSON.stringify(formData));
    }, [formData]);



    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target

        // TEXT ONLY FIELDS
        const textOnly = ["patientName", "fatherHusbandName", "hospitalName", "referredByDr"]
        if (textOnly.includes(name)) {
            const letters = value.replace(/[^A-Za-z\s]/g, "")
            setFormData(prev => ({ ...prev, [name]: letters }))
            setErrors(prev => ({ ...prev, [name]: "" }))
            return
        }

        // MOBILE NUMBER - digits only, max 12
        if (name === "mobileNumber") {
            const digits = value.replace(/\D/g, "").slice(0, 12)
            setFormData(prev => ({ ...prev, mobileNumber: digits }))
            setErrors(prev => ({ ...prev, mobileNumber: "" }))
            return
        }

        setFormData(prev => ({
            ...prev,
            [name]: value,
        }))
        setErrors(prev => ({ ...prev, [name]: "" }))
    }

    const validateForm = () => {
        const newErrors: { [key: string]: string } = {}

        if (!formData.date) newErrors.date = "Date is required"
        if (!formData.patientName.trim()) newErrors.patientName = "Patient name is required"
        if (!formData.sex) newErrors.sex = "Please select sex"
        if (!formData.age || parseInt(formData.age) <= 0) newErrors.age = "Enter valid age"
        if (!formData.mobileNumber || formData.mobileNumber.length !== 10)
            newErrors.mobileNumber = "Enter valid 10-digit mobile number"
        if (!formData.fatherHusbandName.trim()) newErrors.fatherHusbandName = "Required"
        if (!formData.hospitalName.trim()) newErrors.hospitalName = "Required"
        if (!formData.referredByDr.trim()) newErrors.referredByDr = "Required"
        if (!formData.crn.trim()) newErrors.crn = "Required"
        if (!formData.ward.trim()) newErrors.ward = "Required"
        if (!formData.bed.trim()) newErrors.bed = "Required"
        if (!formData.ipdNo.trim()) newErrors.ipdNo = "Required"
        if (!formData.dateOfIPD) newErrors.dateOfIPD = "Required"

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (validateForm()) {
            onSubmit(formData)   // ✔ Direct submit (NO confirmation)
        }
    }

    useEffect(() => {
    const fetchLastSerial = async () => {
        try {
            const res = await axiosInstance.get(ProjectApiList.billingsSerialNhumber);

            const lastSerial = Number(res.data.lastSerial || 0);
            const nextSerial = lastSerial + 1;

            setFormData((prev) => ({
                ...prev,
                slNo: nextSerial.toString(), // 👉 Auto-fill
            }));

            localStorage.setItem("patientFormData", JSON.stringify({
                ...formData,
                slNo: nextSerial.toString()
            }));
        } catch (err) {
            console.error("Failed to fetch last serial:", err);
        }
    };

    // Only fetch if no saved serial exists
    // const saved = localStorage.getItem("patientFormData");
    // if (!saved) {
    //     fetchLastSerial();
    // }
        fetchLastSerial();
}, []);


    const inputClass = (name: string) =>
        `w-full px-4 py-2 border rounded-md bg-secondary/50 focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/20 ${errors[name] ? "border-red-500" : "border-border"
        }`

    return (
        <div className="min-h-screen bg-red-50 p-5" >
            <Header />

            <div className=" mx-2 -mt-5">
                <div className="bg-white border p-8 shadow-sm">
                    <h2 className="text-2xl font-bold mb-8">Patient Information</h2>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Serial Number */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Serial No</label>
                                <input
                                disabled
                                    type="number"
                                    name="slNo"
                                    value={formData.slNo}
                                    onChange={handleChange}
                                    className={inputClass("slNo")}
                                    placeholder="Enter serial number"
                                />
                                {errors.slNo && <p className="text-red-500 text-sm mt-1">{errors.slNo}</p>}
                            </div>

                            {/* Date */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Date & Time</label>
                                <input
                                disabled
                                    type="datetime-local"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleChange}
                                    className={inputClass("date")}
                                    min={getCurrentDateTime()}
                                />
                                {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
                            </div>
                        </div>

                        {/* Patient Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Patient Name</label>
                                <input
                                    type="text"
                                    name="patientName"
                                    value={formData.patientName}
                                    onChange={handleChange}
                                    className={inputClass("patientName")}
                                />
                                {errors.patientName && <p className="text-red-500 text-sm mt-1">{errors.patientName}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Sex</label>
                                <select
                                    name="sex"
                                    value={formData.sex}
                                    onChange={handleChange}
                                    className={inputClass("sex")}
                                >
                                    <option value="">-Please Select-</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                                {errors.sex && <p className="text-red-500 text-sm mt-1">{errors.sex}</p>}
                            </div>
                        </div>

                        {/* Age & Mobile */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Age</label>
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className={inputClass("age")}
                                />
                                {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Mobile Number</label>
                                <div className="flex gap-2">
                                    <span className="px-4 py-2 border rounded-md bg-secondary/50">+91</span>
                                    <input
                                        type="number"
                                        name="mobileNumber"
                                        value={formData.mobileNumber}
                                        onChange={handleChange}
                                        className={inputClass("mobileNumber")}
                                    />
                                </div>
                                {errors.mobileNumber && (
                                    <p className="text-red-500 text-sm mt-1">{errors.mobileNumber}</p>
                                )}
                            </div>
                        </div>

                        {/* Guardian & Hospital */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Father/Husband Name</label>
                                <input
                                    type="text"
                                    name="fatherHusbandName"
                                    value={formData.fatherHusbandName}
                                    onChange={handleChange}
                                    className={inputClass("fatherHusbandName")}
                                />
                                {errors.fatherHusbandName && (
                                    <p className="text-red-500 text-sm mt-1">{errors.fatherHusbandName}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Hospital Name</label>
                                <input
                                    type="text"
                                    name="hospitalName"
                                    value={formData.hospitalName}
                                    onChange={handleChange}
                                    className={inputClass("hospitalName")}
                                />
                                {errors.hospitalName && <p className="text-red-500 text-sm mt-1">{errors.hospitalName}</p>}
                            </div>
                        </div>

                        {/* Referral & CRN */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Referred By Dr.</label>
                                <input
                                    type="text"
                                    name="referredByDr"
                                    value={formData.referredByDr}
                                    onChange={handleChange}
                                    className={inputClass("referredByDr")}
                                />
                                {errors.referredByDr && (
                                    <p className="text-red-500 text-sm mt-1">{errors.referredByDr}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">CRN</label>
                                <input
                                    type="text"
                                    name="crn"
                                    value={formData.crn}
                                    onChange={handleChange}
                                    className={inputClass("crn")}
                                />
                                {errors.crn && <p className="text-red-500 text-sm mt-1">{errors.crn}</p>}
                            </div>
                        </div>

                        {/* Ward & Bed */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Ward</label>
                                <input
                                    type="text"
                                    name="ward"
                                    value={formData.ward}
                                    onChange={handleChange}
                                    className={inputClass("ward")}
                                />
                                {errors.ward && <p className="text-red-500 text-sm mt-1">{errors.ward}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Bed</label>
                                <input
                                    type="text"
                                    name="bed"
                                    value={formData.bed}
                                    onChange={handleChange}
                                    className={inputClass("bed")}
                                />
                                {errors.bed && <p className="text-red-500 text-sm mt-1">{errors.bed}</p>}
                            </div>
                        </div>

                        {/* IPD & Date of IPD */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">IPD No.</label>
                                <input
                                    type="text"
                                    name="ipdNo"
                                    value={formData.ipdNo}
                                    onChange={handleChange}
                                    className={inputClass("ipdNo")}
                                />
                                {errors.ipdNo && <p className="text-red-500 text-sm mt-1">{errors.ipdNo}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Date of IPD</label>
                                <input
                                    type="date"
                                    name="dateOfIPD"
                                    value={formData.dateOfIPD}
                                    onChange={handleChange}
                                    className={inputClass("dateOfIPD")}
                                    max={new Date().toISOString().split("T")[0]}
                                />
                                {errors.dateOfIPD && <p className="text-red-500 text-sm mt-1">{errors.dateOfIPD}</p>}
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            className="w-full bg-[#C70414] text-white font-bold py-3 rounded-md hover:bg-[#C70414]/70 transition"
                        >
                            Start Billing
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                localStorage.removeItem("patientFormData");
                                window.location.reload();
                            }}
                            className="w-full mt-2 bg-gray-300 text-black font-bold py-3 rounded-md"
                        >
                            Reset Form
                        </button>

                    </form>
                </div>
            </div >
        </div >
    )
}
