// backend/controllers/adminController.js
const Report              = require("../models/ReportModel");
const User                = require("../models/User");
const AdoptionApplication = require("../models/AdoptionApplication");

/* ── helpers ──────────────────────────────────────────────────────── */
const pct = (curr, prev) => {
  if (prev === 0) return curr > 0 ? "+100% vs last month" : "No change";
  const diff = Math.round(((curr - prev) / prev) * 100);
  return diff >= 0 ? `+${diff}% vs last month` : `${diff}% vs last month`;
};

const timeAgo = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs  = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (days > 0) return `${days}d ago`;
  if (hrs  > 0) return `${hrs}h ago`;
  if (mins > 0) return `${mins}m ago`;
  return "just now";
};

/* ── GET /api/admin/stats ──────────────────────────────────────────── */
exports.getAdminStats = async (req, res) => {
  try {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    // Accept both capitalisation variants that may exist in DB
    const volunteerFilter   = { role: { $in: ["Volunteer", "volunteer"] } };
    const volunteerCountNow = await User.countDocuments(volunteerFilter);
    const volunteerCountOld = await User.countDocuments({
      ...volunteerFilter, createdAt: { $lt: lastMonth },
    });

    const [
      totalAnimals,
      totalAdoptionRequests,
      approvedAdoptions,
      pendingAdoptions,
      activeCases,
      lastMonthAnimals,
      lastMonthRequests,
      lastMonthApproved,
    ] = await Promise.all([
      Report.countDocuments({}),
      AdoptionApplication.countDocuments({}),
      AdoptionApplication.countDocuments({ status: "Approved" }),
      AdoptionApplication.countDocuments({ status: "Pending" }),
      Report.countDocuments({ status: "Assigned" }),
      Report.countDocuments({ createdAt: { $lt: lastMonth } }),
      AdoptionApplication.countDocuments({ createdAt: { $lt: lastMonth } }),
      AdoptionApplication.countDocuments({ status: "Approved", createdAt: { $lt: lastMonth } }),
    ]);

    res.json({
      totalAnimals:     { value: totalAnimals,          change: pct(totalAnimals, lastMonthAnimals) },
      adoptionRequests: { value: totalAdoptionRequests, change: pct(totalAdoptionRequests, lastMonthRequests) },
      approved:         { value: approvedAdoptions,     change: pct(approvedAdoptions, lastMonthApproved) },
      pending:          { value: pendingAdoptions,      change: "Awaiting action" },
      volunteers:       { value: volunteerCountNow,     change: pct(volunteerCountNow, volunteerCountOld) },
      liveChats:        { value: activeCases,           change: "Active rescue cases" },
    });
  } catch (err) {
    console.error("getAdminStats:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ── GET /api/admin/recent-adoptions ──────────────────────────────── */
exports.getRecentAdoptions = async (req, res) => {
  try {
    const apps = await AdoptionApplication.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({
        path: "reportId",
        select: "animalType leadVolunteer",
        populate: { path: "leadVolunteer", select: "name" },
      })
      .populate("adopterId", "name");

    const result = apps.map((app) => ({
      id:        `#A-${app._id.toString().slice(-4).toUpperCase()}`,
      animal:    app.reportId?.animalType          || "Unknown",
      adopter:   app.adopterId?.name               || "Unknown",
      volunteer: app.reportId?.leadVolunteer?.name || "Unassigned",
      status:    app.status,
      date: new Date(app.createdAt).toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric",
      }),
    }));

    res.json(result);
  } catch (err) {
    console.error("getRecentAdoptions:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ── GET /api/admin/activity-feed ─────────────────────────────────── */
exports.getActivityFeed = async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 14);

    const [recentApps, recentReports, recentUsers] = await Promise.all([
      AdoptionApplication.find({ createdAt: { $gte: since } })
        .sort({ createdAt: -1 }).limit(3)
        .populate("adopterId", "name")
        .populate({ path: "reportId", select: "animalType" }),
      Report.find({ createdAt: { $gte: since } })
        .sort({ createdAt: -1 }).limit(3)
        .populate("leadVolunteer", "name")
        .select("animalType status createdAt leadVolunteer"),
      User.find({ createdAt: { $gte: since } })
        .sort({ createdAt: -1 }).limit(2)
        .select("name role createdAt"),
    ]);

    const feed = [];

    recentApps.forEach((app) => {
      feed.push({
        type: "adoption", color: "#e86a78", _date: app.createdAt,
        text: `${app.adopterId?.name || "Someone"} applied to adopt a ${app.reportId?.animalType || "animal"}`,
        time: timeAgo(app.createdAt),
      });
    });

    recentReports.forEach((r) => {
      feed.push({
        type: r.leadVolunteer ? "volunteer" : "report",
        color: r.leadVolunteer ? "#b87ad4" : "#f0a45c",
        _date: r.createdAt,
        text: r.leadVolunteer
          ? `Volunteer ${r.leadVolunteer.name} assigned to rescue a ${r.animalType}`
          : `New ${r.animalType} rescue report submitted`,
        time: timeAgo(r.createdAt),
      });
    });

    recentUsers.forEach((u) => {
      feed.push({
        type: "user", color: "#7aaddc", _date: u.createdAt,
        text: `New ${u.role || "user"} joined: ${u.name}`,
        time: timeAgo(u.createdAt),
      });
    });

    feed.sort((a, b) => new Date(b._date) - new Date(a._date));
    res.json(feed.slice(0, 6).map(({ _date, ...rest }) => rest));
  } catch (err) {
    console.error("getActivityFeed:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ── GET /api/admin/monthly-chart ─────────────────────────────────── */
exports.getMonthlyChartData = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    const months = Array.from({ length: 12 }, (_, i) => ({
      start: new Date(year, i, 1),
      end:   new Date(year, i + 1, 0, 23, 59, 59),
      label: new Date(year, i, 1).toLocaleString("default", { month: "short" }),
    }));

    const [adoptionData, requestData] = await Promise.all([
      Promise.all(months.map(({ start, end }) =>
        AdoptionApplication.countDocuments({ createdAt: { $gte: start, $lte: end } })
      )),
      Promise.all(months.map(({ start, end }) =>
        Report.countDocuments({ createdAt: { $gte: start, $lte: end } })
      )),
    ]);

    res.json({
      labels:    months.map((m) => m.label),
      adoptions: adoptionData,
      requests:  requestData,
    });
  } catch (err) {
    console.error("getMonthlyChartData:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ── GET /api/admin/animal-breakdown ──────────────────────────────── */
exports.getAnimalBreakdown = async (req, res) => {
  try {
    const raw = await Report.aggregate([
      { $group: { _id: { $toLower: "$animalType" }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const total = raw.reduce((s, r) => s + r.count, 0);
    const COLOR_MAP = {
      dog: "#e86a78", cat: "#f0b85c", rabbit: "#d689d1",
      bird: "#9ad5e8", cow: "#72c472",
    };
    const pctOf = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);

    const TOP_N  = 4;
    const top    = raw.slice(0, TOP_N);
    const others = raw.slice(TOP_N).reduce((s, r) => s + r.count, 0);

    const labels = top.map((r) => {
      const name = r._id.charAt(0).toUpperCase() + r._id.slice(1);
      return `${name}s ${pctOf(r.count)}%`;
    });
    const data   = top.map((r) => r.count);
    const colors = top.map((r) => COLOR_MAP[r._id] || "#d6d6d6");

    if (others > 0) {
      labels.push(`Others ${pctOf(others)}%`);
      data.push(others);
      colors.push("#d6d6d6");
    }

    res.json({ labels, data, colors });
  } catch (err) {
    console.error("getAnimalBreakdown:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ── GET /api/admin/all-reports ───────────────────────────────────── */
exports.getAllReports = async (req, res) => {
  try {
    const { status, outcome, search, page = 1, limit = 15 } = req.query;
    const filter = {};

    if (status && status !== "all")   filter.status       = status;
    if (outcome && outcome !== "all") filter.finalOutcome = outcome;
    if (search) {
      filter.$or = [
        { animalType:         { $regex: search, $options: "i" } },
        { description:        { $regex: search, $options: "i" } },
        { "location.address": { $regex: search, $options: "i" } },
      ];
    }

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Report.countDocuments(filter);

    const reports = await Report.find(filter)
      .populate("citizenId",        "name email")
      .populate("leadVolunteer",     "name")
      .populate("supportVolunteers", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      reports,
      total,
      page:  parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    console.error("getAllReports:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ── DELETE /api/admin/reports/:id ───────────────────────────────── */
exports.deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findById(id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    // Cascade-delete linked adoption applications
    const deleted = await AdoptionApplication.deleteMany({ reportId: id });
    await Report.findByIdAndDelete(id);

    res.json({
      message: "Report permanently deleted",
      adoptionApplicationsDeleted: deleted.deletedCount,
      id,
    });
  } catch (err) {
    console.error("deleteReport:", err);
    res.status(500).json({ error: err.message });
  }
};