import prisma from '../utils/prisma.js';

// Get all students with their leave data for dean dashboard
export const getAllStudentsWithLeaves = async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        guide: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        profile: {
          select: {
            nameOfGuide: true,
            department: true
          }
        },
        leaves: {
          select: {
            id: true,
            leaveType: true,
            startDate: true,
            endDate: true,
            status: true,
            applicationDate: true
          }
        }
      }
    });

    // Process the data to calculate leave statistics
    const processedStudents = students.map(student => {
      // Calculate leave counts by type
      const clLeaves = student.leaves.filter(leave => leave.leaveType === 'CL');
      const dlLeaves = student.leaves.filter(leave => leave.leaveType === 'DL');
      const lwpLeaves = student.leaves.filter(leave => leave.leaveType === 'LWP');

      // Calculate total days taken for each leave type
      const clTaken = clLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      const dlTaken = dlLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      const lwpTaken = lwpLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      return {
        id: student.id,
        name: student.user.name || 'Unknown',
        email: student.user.email,
        guideName: student.guide?.name || student.profile?.nameOfGuide || 'No Guide Assigned',
        department: student.profile?.department || student.department || 'Unknown',
        clTaken,
        clTotal: student.clLeavesRemaining + clTaken, // Total CL available
        dlTaken,
        dlTotal: 10, // Default DL total
        lwpTaken,
        lwpTotal: 0, // LWP has no limit
        totalLeaves: clTaken + dlTaken + lwpTaken,
        enrollmentYear: student.enrollmentYear,
        scholarshipType: student.scholarshipType,
        scholarshipAmount: student.scholarshipAmount
      };
    });

    res.status(200).json(processedStudents);
  } catch (error) {
    console.error('Error fetching students with leaves:', error);
    res.status(500).json({ error: 'Failed to fetch students data' });
  }
};

// Get monthly leave calendar aggregation for dean view
export const getMonthlyLeaveCalendar = async (req, res) => {
  try {
    const { year, month } = req.query;

    const numericYear = parseInt(year, 10);
    const numericMonth = parseInt(month, 10); // 1-12 expected

    if (
      Number.isNaN(numericYear) ||
      Number.isNaN(numericMonth) ||
      numericMonth < 1 ||
      numericMonth > 12
    ) {
      return res.status(400).json({ error: 'Invalid year or month' });
    }

    const monthStart = new Date(Date.UTC(numericYear, numericMonth - 1, 1, 0, 0, 0));
    const monthEnd = new Date(Date.UTC(numericYear, numericMonth, 0, 23, 59, 59, 999)); // last day of month

    // Pre-fetch total students for donut denominator
    const totalStudents = await prisma.student.count();

    // Fetch approved leaves that overlap with the month range
    const leaves = await prisma.leave.findMany({
      where: {
        status: 'APPROVED',
        OR: [
          { AND: [{ startDate: { lte: monthEnd } }, { endDate: { gte: monthStart } }] },
        ],
      },
      select: {
        id: true,
        studentId: true,
        leaveType: true,
        startDate: true,
        endDate: true,
      },
    });

    // Build a map for each day in the month
    const daysInMonth = new Date(numericYear, numericMonth, 0).getDate();
    const dayStats = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      CL: 0,
      DL: 0,
      LWP: 0,
      total: 0,
      uniqueStudentIds: new Set(),
    }));

    const monthUniqueStudentIds = new Set();

    leaves.forEach((leave) => {
      const leaveStart = new Date(leave.startDate);
      const leaveEnd = new Date(leave.endDate);

      // Clamp to month range
      const rangeStart = leaveStart < monthStart ? monthStart : leaveStart;
      const rangeEnd = leaveEnd > monthEnd ? monthEnd : leaveEnd;

      // Iterate days overlapped within the month
      let cursor = new Date(Date.UTC(rangeStart.getUTCFullYear(), rangeStart.getUTCMonth(), rangeStart.getUTCDate()));
      const endUTC = new Date(Date.UTC(rangeEnd.getUTCFullYear(), rangeEnd.getUTCMonth(), rangeEnd.getUTCDate()));

      while (cursor <= endUTC) {
        const dayIndex = cursor.getUTCDate() - 1;
        const stat = dayStats[dayIndex];
        if (stat) {
          stat[leave.leaveType] = (stat[leave.leaveType] || 0) + 1;
          stat.total += 1;
          stat.uniqueStudentIds.add(leave.studentId);
          monthUniqueStudentIds.add(leave.studentId);
        }
        // advance by 1 day
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
    });

    // Serialize sets
    const days = dayStats.map((s) => ({
      day: s.day,
      CL: s.CL,
      DL: s.DL,
      LWP: s.LWP,
      total: s.total,
      uniqueStudents: s.uniqueStudentIds.size,
    }));

    res.status(200).json({
      year: numericYear,
      month: numericMonth,
      days,
      monthUniqueAbsentStudents: monthUniqueStudentIds.size,
      totalStudents,
    });
  } catch (error) {
    console.error('Error fetching monthly leave calendar:', error);
    res.status(500).json({ error: 'Failed to fetch monthly leave calendar' });
  }
};

// Get students filtered by guide
export const getStudentsByGuide = async (req, res) => {
  const { guideId } = req.params;
  
  try {
    const students = await prisma.student.findMany({
      where: {
        guideId: guideId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        guide: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        profile: {
          select: {
            nameOfGuide: true,
            department: true
          }
        },
        leaves: {
          select: {
            id: true,
            leaveType: true,
            startDate: true,
            endDate: true,
            status: true
          }
        }
      }
    });

    // Process the data similar to getAllStudentsWithLeaves
    const processedStudents = students.map(student => {
      const clLeaves = student.leaves.filter(leave => leave.leaveType === 'CL');
      const dlLeaves = student.leaves.filter(leave => leave.leaveType === 'DL');
      const lwpLeaves = student.leaves.filter(leave => leave.leaveType === 'LWP');

      const clTaken = clLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      const dlTaken = dlLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      const lwpTaken = lwpLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      return {
        id: student.id,
        name: student.user.name || 'Unknown',
        email: student.user.email,
        guideName: student.guide?.name || student.profile?.nameOfGuide || 'No Guide Assigned',
        department: student.profile?.department || student.department || 'Unknown',
        clTaken,
        clTotal: student.clLeavesRemaining + clTaken,
        dlTaken,
        dlTotal: 10,
        lwpTaken,
        lwpTotal: 0,
        totalLeaves: clTaken + dlTaken + lwpTaken
      };
    });

    res.status(200).json(processedStudents);
  } catch (error) {
    console.error('Error fetching students by guide:', error);
    res.status(500).json({ error: 'Failed to fetch students by guide' });
  }
};

// Get all guides for filter dropdown
export const getAllGuides = async (req, res) => {
  try {
    const guides = await prisma.user.findMany({
      where: {
        role: 'GUIDE'
      },
      select: {
        id: true,
        name: true,
        email: true
      }
    });

    res.status(200).json(guides);
  } catch (error) {
    console.error('Error fetching guides:', error);
    res.status(500).json({ error: 'Failed to fetch guides' });
  }
};

// Get leave statistics for dean dashboard
export const getLeaveStatistics = async (req, res) => {
  try {
    const totalStudents = await prisma.student.count();
    
    const studentsWithLeaves = await prisma.student.findMany({
      include: {
        leaves: {
          select: {
            leaveType: true,
            startDate: true,
            endDate: true,
            status: true
          }
        }
      }
    });

    // Calculate statistics
    let highClUsage = 0;
    let activeLwp = 0;
    let totalLeavesUsed = 0;

    studentsWithLeaves.forEach(student => {
      const clLeaves = student.leaves.filter(leave => leave.leaveType === 'CL');
      const lwpLeaves = student.leaves.filter(leave => leave.leaveType === 'LWP');
      
      const clTaken = clLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      const lwpTaken = lwpLeaves.reduce((total, leave) => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return total + days;
      }, 0);

      const clTotal = student.clLeavesRemaining + clTaken;
      const clPercentage = clTotal > 0 ? (clTaken / clTotal) * 100 : 0;

      if (clPercentage >= 80) {
        highClUsage++;
      }

      if (lwpTaken > 0) {
        activeLwp++;
      }

      totalLeavesUsed += clTaken + lwpTaken;
    });

    const avgLeaveUsage = totalStudents > 0 ? Math.round(totalLeavesUsed / totalStudents) : 0;

    res.status(200).json({
      totalStudents,
      highClUsage,
      activeLwp,
      avgLeaveUsage,
      totalLeavesUsed
    });
  } catch (error) {
    console.error('Error fetching leave statistics:', error);
    res.status(500).json({ error: 'Failed to fetch leave statistics' });
  }
};
