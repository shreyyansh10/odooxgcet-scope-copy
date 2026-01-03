# Dean Dashboard Components

This directory contains all the components for the Dean Dashboard functionality.

## Components

### DeanDashboardContent.jsx
The main content component for the dean dashboard featuring:
- **Student Leave Overview Table**: Shows all students with their leave statistics
- **Advanced Filtering**: Filter by guide name, leave type (CL/DL/LWP)
- **Sorting Options**: Sort by student name, CL taken, DL taken, LWP taken, or total leaves
- **Visual Indicators**: Color-coded progress bars and percentages for leave usage
- **Statistics Cards**: Overview of total students, high CL usage, active LWP, and average leave usage

### DeanDashboardHeader.jsx
Header component matching the existing dashboard styling with:
- SCOPE logo
- "Dean Dashboard" label
- Reset Password button
- Logout functionality

### DeanSidebar.jsx
Navigation sidebar with dean-specific menu items:
- Dashboard
- All Students
- Leave Analytics
- Leave Calendar
- Reports

## Features

### Leave Management
- **CL (Casual Leave)**: Shows taken/total with visual progress bar (e.g., 13/30)
- **DL (Duty Leave)**: Shows taken/total with visual progress bar (e.g., 5/10)
- **LWP (Leave Without Pay)**: Shows count of LWP days taken
- **Color Coding**: 
  - Green: < 60% usage
  - Yellow: 60-80% usage
  - Red: > 80% usage

### Filtering & Sorting
- **Guide Name Filter**: Search students by their guide's name
- **Leave Type Filter**: Filter by specific leave types
- **Sort Options**: Multiple sorting criteria with ascending/descending order
- **Real-time Updates**: Filters and sorting apply immediately

### Statistics Dashboard
- Total number of students
- Students with high CL usage (≥80%)
- Students with active LWP
- Average leave usage across all students

## API Integration

The dashboard integrates with the backend API endpoints:
- `GET /api/dean/students` - Fetch all students with leave data
- `GET /api/dean/guides` - Fetch all guides for filtering
- `GET /api/dean/statistics` - Fetch leave statistics

## Styling

The components use the same styling patterns as the existing student and admin dashboards:
- Tailwind CSS for styling
- Consistent color scheme (cyan theme)
- Responsive design
- Matching header, sidebar, and footer layouts
