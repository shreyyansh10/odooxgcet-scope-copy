import React, { useState, useEffect } from 'react';
import { FiArrowLeft, FiCalendar, FiUser, FiBookOpen, FiTrendingUp, FiDollarSign, FiFilter, FiSearch } from 'react-icons/fi';
import { useNavigate, useLocation } from 'react-router-dom';

const StudentDetailPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        leaveType: '',
        status: '',
        dateRange: ''
    });
    const [filteredLeaves, setFilteredLeaves] = useState([]);

    useEffect(() => {
        // Get student data from location state or fetch from API
        if (location.state?.student) {
            setStudent(location.state.student);
            setFilteredLeaves(location.state.student.previousLeaves || []);
            setLoading(false);
        } else {
            // If no student data, redirect back to dashboard
            navigate('/dean/dashboard');
        }
    }, [location.state, navigate]);

    // Filter leaves based on current filters
    useEffect(() => {
        if (!student?.previousLeaves) return;

        let filtered = [...student.previousLeaves];

        if (filters.leaveType) {
            filtered = filtered.filter(leave => leave.type === filters.leaveType);
        }

        if (filters.status) {
            filtered = filtered.filter(leave => leave.status === filters.status);
        }

        setFilteredLeaves(filtered);
    }, [student, filters]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const handleBack = () => {
        navigate('/dean/dashboard');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <div className="text-red-600 text-lg font-semibold">Student not found</div>
                <button
                    onClick={handleBack}
                    className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0">
                <div className="px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={handleBack}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <FiArrowLeft size={20} className="text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">{student.name}</h1>
                                <p className="text-sm text-gray-600">{student.guideName} - {student.department}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-hidden p-6">
                <div className="h-full grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left Column - Student Info & Summary */}
                    <div className="lg:col-span-1 space-y-4">
                        {/* Student Information Card */}
                        <div className="bg-white rounded-xl shadow-lg p-4">
                            <div className="flex items-center space-x-2 mb-3">
                                <div className="p-1.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg">
                                    <FiUser className="text-white" size={16} />
                                </div>
                                <h3 className="text-sm font-bold text-gray-900">Student Information</h3>
                            </div>
                            <div className="space-y-2 text-xs">
                                <div>
                                    <span className="font-medium text-gray-600">Name:</span>
                                    <p className="text-gray-900">{student.name}</p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">Guide:</span>
                                    <p className="text-gray-900">{student.guideName}</p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">Department:</span>
                                    <p className="text-gray-900">{student.department}</p>
                                </div>
                            </div>
                        </div>

                        {/* Leave Summary Card */}
                        <div className="bg-white rounded-xl shadow-lg p-4">
                            <div className="flex items-center space-x-2 mb-3">
                                <div className="p-1.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
                                    <FiTrendingUp className="text-white" size={16} />
                                </div>
                                <h3 className="text-sm font-bold text-gray-900">Leave Summary</h3>
                            </div>
                            <div className="space-y-3">
                                {/* CL Progress */}
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-medium text-gray-600">CL</span>
                                        <span className="text-xs font-semibold text-cyan-700">{student.clTaken}/{student.clTotal}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                        <div 
                                            className="bg-cyan-500 h-1.5 rounded-full" 
                                            style={{ width: `${(student.clTaken / student.clTotal) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* DL Progress */}
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-medium text-gray-600">DL</span>
                                        <span className="text-xs font-semibold text-blue-700">{student.dlTaken}/{student.dlTotal}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                        <div 
                                            className="bg-blue-500 h-1.5 rounded-full" 
                                            style={{ width: `${(student.dlTaken / student.dlTotal) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* LWP */}
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-medium text-gray-600">LWP</span>
                                        <span className="text-xs font-semibold text-orange-700">{student.lwpTaken}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                        <div 
                                            className="bg-orange-500 h-1.5 rounded-full" 
                                            style={{ width: student.lwpTaken > 0 ? '100%' : '0%' }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Total Leaves */}
                                <div className="pt-2 border-t border-gray-200">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-gray-900">Total</span>
                                        <span className="text-sm font-bold text-gray-900">{student.totalLeaves}</span>
                                    </div>
                                </div>

                                {/* Scholarship Cut - Only show if LWP taken */}
                                {student.lwpTaken > 0 && (
                                    <div className="pt-2 border-t border-gray-200">
                                        <div className="flex items-center space-x-1">
                                            <FiDollarSign className="text-red-500" size={12} />
                                            <span className="text-xs font-medium text-gray-600">Scholarship Cut:</span>
                                            <span className="text-sm font-bold text-red-600">₹{student.scholarshipCut}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Leave History with Filters */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-xl shadow-lg h-full flex flex-col">
                            {/* Header with Filters */}
                            <div className="p-4 border-b border-gray-200">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-2">
                                        <div className="p-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                                            <FiCalendar className="text-white" size={16} />
                                        </div>
                                        <h3 className="text-sm font-bold text-gray-900">All Leave Records</h3>
                                    </div>
                                </div>
                                
                                {/* Filters */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Leave Type</label>
                                        <select
                                            value={filters.leaveType}
                                            onChange={(e) => handleFilterChange('leaveType', e.target.value)}
                                            className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:border-transparent"
                                        >
                                            <option value="">All Types</option>
                                            <option value="CL">Casual Leave</option>
                                            <option value="DL">Duty Leave</option>
                                            <option value="LWP">Leave Without Pay</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                                        <select
                                            value={filters.status}
                                            onChange={(e) => handleFilterChange('status', e.target.value)}
                                            className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:border-transparent"
                                        >
                                            <option value="">All Status</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Total Records</label>
                                        <div className="px-3 py-1.5 text-xs bg-gray-100 rounded-lg">
                                            {filteredLeaves.length} leaves
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Leave List - Scrollable */}
                            <div className="flex-1 overflow-y-auto p-4">
                                {filteredLeaves && filteredLeaves.length > 0 ? (
                                    <div className="space-y-3">
                                        {filteredLeaves.map((leave, index) => (
                                            <div key={index} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center space-x-2">
                                                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            leave.type === 'CL' 
                                                                ? 'bg-cyan-100 text-cyan-800' 
                                                                : leave.type === 'DL'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-orange-100 text-orange-800'
                                                        }`}>
                                                            {leave.type}
                                                        </div>
                                                        <span className="font-semibold text-gray-900 text-sm">{leave.days} days</span>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        leave.status === 'Approved' 
                                                            ? 'bg-green-100 text-green-800' 
                                                            : leave.status === 'Pending'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {leave.status}
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                                                    <div>
                                                        <span className="font-medium text-gray-600">Date:</span>
                                                        <p className="text-gray-900">{leave.date}</p>
                                                    </div>
                                                    <div>
                                                        <span className="font-medium text-gray-600">Reason:</span>
                                                        <p className="text-gray-900">{leave.reason}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <FiCalendar className="mx-auto text-gray-400" size={32} />
                                        <h3 className="mt-2 text-sm font-medium text-gray-900">No Leave Records</h3>
                                        <p className="mt-1 text-xs text-gray-500">No leaves found matching the current filters.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDetailPage;
