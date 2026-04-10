// backend/controllers/adminController.js
const Report              = require("../models/ReportModel");
const User                = require("../models/User");
const AdoptionApplication = require("../models/AdoptionApplication");

/* ─── helpers ──────────────────────────────────────────────────── */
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

/* ─── GET /api/admin/stats ─────────────────────────────────────── */
exports.getAdminStats = async (req, res) => {
  try {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    // ── Volunteer count: union of role-based + activity-based ──
    // Get IDs that appear in any report as lead or support
    const reportVolunteerIds = await Report.aggregate([
      {
        $project: {
          allVols: {
            $concatArrays: [
              { $ifNull: [{ $cond: [{ $ifNull: ["$leadVolunteer", false] }, ["$leadVolunteer"], []] }, []] },
              { $ifNull: ["$supportVolunteers", []] },
            ],
          },
        },
      },
      { $unwind: "$allVols" },
      { $group: { _id: "$allVols" } },
    ]);
    const activityIds = reportVolunteerIds.map((r) => r._id);

    // Also get users with role=Volunteer (any casing)
    const roleVolunteers = await User.find({
      role: { $regex: /^volunteer$/i },
    }).select("_id");
    const roleIds = roleVolunteers.map((u) => u._id);

    // Union of both sets (unique)
    const allVolIdStrings = [
      ...new Set([
        ...activityIds.map(String),
        ...roleIds.map(String),
      ]),
    ];
    const volunteerCount = allVolIdStrings.length;

    // last-month volunteer count (role-based only for comparison)
    const volunteerOld = await User.countDocuments({
      role: { $regex: /^volunteer$/i },
      createdAt: { $lt: lastMonth },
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
      AdoptionApplication.countDocuments({
        status: "Approved",
        createdAt: { $lt: lastMonth },
      }),
    ]);

    res.json({
      totalAnimals:     { value: totalAnimals,          change: pct(totalAnimals, lastMonthAnimals) },
      adoptionRequests: { value: totalAdoptionRequests, change: pct(totalAdoptionRequests, lastMonthRequests) },
      approved:         { value: approvedAdoptions,     change: pct(approvedAdoptions, lastMonthApproved) },
      pending:          { value: pendingAdoptions,      change: "Awaiting action" },
      volunteers:       { value: volunteerCount,        change: pct(volunteerCount, volunteerOld) },
      liveChats:        { value: activeCases,           change: "Active rescue cases" },
    });
  } catch (err) {
    console.error("getAdminStats:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── GET /api/admin/recent-adoptions ──────────────────────────── */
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

    res.json(
      apps.map((app) => ({
        id:        `#A-${app._id.toString().slice(-4).toUpperCase()}`,
        animal:    app.reportId?.animalType          || "Unknown",
        adopter:   app.adopterId?.name               || "Unknown",
        volunteer: app.reportId?.leadVolunteer?.name || "Unassigned",
        status:    app.status,
        date: new Date(app.createdAt).toLocaleDateString("en-US", {
          month: "short", day: "numeric", year: "numeric",
        }),
      }))
    );
  } catch (err) {
    console.error("getRecentAdoptions:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── GET /api/admin/activity-feed ─────────────────────────────── */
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
    recentApps.forEach((app) =>
      feed.push({
        type: "adoption", color: "#e86a78", _date: app.createdAt, time: timeAgo(app.createdAt),
        text: `${app.adopterId?.name || "Someone"} applied to adopt a ${app.reportId?.animalType || "animal"}`,
      })
    );
    recentReports.forEach((r) =>
      feed.push({
        type: r.leadVolunteer ? "volunteer" : "report",
        color: r.leadVolunteer ? "#b87ad4" : "#f0a45c",
        _date: r.createdAt, time: timeAgo(r.createdAt),
        text: r.leadVolunteer
          ? `Volunteer ${r.leadVolunteer.name} assigned to rescue a ${r.animalType}`
          : `New ${r.animalType} rescue report submitted`,
      })
    );
    recentUsers.forEach((u) =>
      feed.push({
        type: "user", color: "#7aaddc", _date: u.createdAt, time: timeAgo(u.createdAt),
        text: `New ${u.role || "user"} joined: ${u.name}`,
      })
    );

    feed.sort((a, b) => new Date(b._date) - new Date(a._date));
    res.json(feed.slice(0, 6).map(({ _date, ...rest }) => rest));
  } catch (err) {
    console.error("getActivityFeed:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── GET /api/admin/monthly-chart ─────────────────────────────── */
exports.getMonthlyChartData = async (req, res) => {
  try {
    const year   = new Date().getFullYear();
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
    res.json({ labels: months.map((m) => m.label), adoptions: adoptionData, requests: requestData });
  } catch (err) {
    console.error("getMonthlyChartData:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── GET /api/admin/animal-breakdown ──────────────────────────── */
exports.getAnimalBreakdown = async (req, res) => {
  try {
    const raw   = await Report.aggregate([
      { $group: { _id: { $toLower: "$animalType" }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const total  = raw.reduce((s, r) => s + r.count, 0);
    const COLORS = { dog: "#e86a78", cat: "#f0b85c", rabbit: "#d689d1", bird: "#9ad5e8", cow: "#72c472" };
    const pctOf  = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);
    const top    = raw.slice(0, 4);
    const others = raw.slice(4).reduce((s, r) => s + r.count, 0);
    const labels = top.map((r) => `${r._id.charAt(0).toUpperCase() + r._id.slice(1)}s ${pctOf(r.count)}%`);
    const data   = top.map((r) => r.count);
    const colors = top.map((r) => COLORS[r._id] || "#d6d6d6");
    if (others > 0) { labels.push(`Others ${pctOf(others)}%`); data.push(others); colors.push("#d6d6d6"); }
    res.json({ labels, data, colors });
  } catch (err) {
    console.error("getAnimalBreakdown:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── GET /api/admin/all-reports ───────────────────────────────── */
exports.getAllReports = async (req, res) => {
  try {
    const { status, outcome, search, page = 1, limit = 15 } = req.query;
    const filter = {};
    if (status  && status  !== "all") filter.status       = status;
    if (outcome && outcome !== "all") filter.finalOutcome = outcome;
    if (search)
      filter.$or = [
        { animalType:         { $regex: search, $options: "i" } },
        { description:        { $regex: search, $options: "i" } },
        { "location.address": { $regex: search, $options: "i" } },
      ];
    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Report.countDocuments(filter);
    const reports = await Report.find(filter)
      .populate("citizenId", "name email")
      .populate("leadVolunteer", "name")
      .populate("supportVolunteers", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    res.json({ reports, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error("getAllReports:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── DELETE /api/admin/reports/:id ────────────────────────────── */
exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });
    const deleted = await AdoptionApplication.deleteMany({ reportId: req.params.id });
    await Report.findByIdAndDelete(req.params.id);
    res.json({ message: "Report permanently deleted", adoptionApplicationsDeleted: deleted.deletedCount });
  } catch (err) {
    console.error("deleteReport:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── GET /api/admin/volunteers ────────────────────────────────── */
exports.getVolunteers = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 15 } = req.query;

    // Step 1: find all user IDs that appear in any report (lead or support)
    const reportAgg = await Report.aggregate([
      {
        $project: {
          allVols: {
            $concatArrays: [
              {
                $cond: [
                  { $ifNull: ["$leadVolunteer", false] },
                  ["$leadVolunteer"],
                  [],
                ],
              },
              { $ifNull: ["$supportVolunteers", []] },
            ],
          },
        },
      },
      { $unwind: "$allVols" },
      { $group: { _id: "$allVols" } },
    ]);
    const activityIds = reportAgg.map((r) => r._id);

    // Step 2: build user filter — match role OR appeared in reports
    const userFilter = {
      $or: [
        { role: { $regex: /^volunteer$/i } },
        { _id: { $in: activityIds } },
      ],
    };

    if (search) {
      userFilter.$and = [
        {
          $or: [
            { name:  { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        },
      ];
    }

    if (status === "blocked") userFilter.isBlocked = true;
    if (status === "active")  userFilter.isBlocked = { $ne: true };

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(userFilter);

    const volunteers = await User.find(userFilter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Step 3: attach per-volunteer case counts
    const withStats = await Promise.all(
      volunteers.map(async (v) => {
        const [totalCases, activeCases, completedCases] = await Promise.all([
          Report.countDocuments({
            $or: [{ leadVolunteer: v._id }, { supportVolunteers: v._id }],
          }),
          Report.countDocuments({
            status: "Assigned",
            $or: [{ leadVolunteer: v._id }, { supportVolunteers: v._id }],
          }),
          Report.countDocuments({
            status: "Rescued",
            $or: [{ leadVolunteer: v._id }, { supportVolunteers: v._id }],
          }),
        ]);

        return {
          _id:           v._id,
          name:          v.name,
          email:         v.email,
          avatar:        v.avatar  || null,
          isBlocked:     v.isBlocked || false,
          blockedAt:     v.blockedAt || null,
          createdAt:     v.createdAt,
          role:          v.role,
          totalCases,
          activeCases,
          completedCases,
        };
      })
    );

    res.json({ volunteers: withStats, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error("getVolunteers:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── PATCH /api/admin/volunteers/:id/block ────────────────────── */
exports.blockVolunteer = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.isBlocked = true;
    user.blockedAt = new Date();
    await user.save();
    res.json({ message: `${user.name} blocked`, id: user._id });
  } catch (err) {
    console.error("blockVolunteer:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── PATCH /api/admin/volunteers/:id/unblock ──────────────────── */
exports.unblockVolunteer = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.isBlocked = false;
    user.blockedAt = null;
    await user.save();
    res.json({ message: `${user.name} unblocked`, id: user._id });
  } catch (err) {
    console.error("unblockVolunteer:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── GET /api/admin/adopters ──────────────────────────────────── */
exports.getAdopters = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 15 } = req.query;

    // Build adoption application filter
    const appFilter = {};
    if (status && status !== "all") appFilter.status = status;

    // If searching, first find matching users
    let adopterIds = null;
    if (search) {
      const matchedUsers = await User.find({
        $or: [
          { name:  { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }).select("_id");
      adopterIds = matchedUsers.map((u) => u._id);
      // also match by animal type via report
      const matchedReports = await Report.find({
        animalType: { $regex: search, $options: "i" },
      }).select("_id");
      const reportIds = matchedReports.map((r) => r._id);

      appFilter.$or = [
        { adopterId: { $in: adopterIds } },
        { reportId:  { $in: reportIds  } },
      ];
    }

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await AdoptionApplication.countDocuments(appFilter);

    const apps = await AdoptionApplication.find(appFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("adopterId", "name email avatar isBlocked createdAt")
      .populate({
        path: "reportId",
        select: "animalType imageUrl location status finalOutcome leadVolunteer createdAt",
        populate: { path: "leadVolunteer", select: "name" },
      });

    const result = apps.map((app) => ({
      applicationId: app._id,
      status:        app.status,
      submittedAt:   app.createdAt,
      fullName:      app.fullName,
      phone:         app.phone,
      address:       app.address,
      reason:        app.reason,
      experience:    app.experience,
      adopter: {
        id:        app.adopterId?._id,
        name:      app.adopterId?.name      || app.fullName || "Unknown",
        email:     app.adopterId?.email     || "—",
        avatar:    app.adopterId?.avatar    || null,
        isBlocked: app.adopterId?.isBlocked || false,
        joinedAt:  app.adopterId?.createdAt,
      },
      report: {
        id:           app.reportId?._id,
        animalType:   app.reportId?.animalType   || "Unknown",
        imageUrl:     app.reportId?.imageUrl     || null,
        location:     app.reportId?.location?.address || "—",
        reportStatus: app.reportId?.status       || "—",
        finalOutcome: app.reportId?.finalOutcome || null,
        volunteer:    app.reportId?.leadVolunteer?.name || "Unassigned",
        reportedAt:   app.reportId?.createdAt,
      },
    }));

    res.json({ adopters: result, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error("getAdopters:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ─── PATCH /api/admin/adopters/:applicationId/status ──────────── */
exports.updateAdopterApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Approved", "Rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const app = await AdoptionApplication.findByIdAndUpdate(
      req.params.applicationId,
      { status },
      { new: true }
    );
    if (!app) return res.status(404).json({ message: "Application not found" });

    res.json({ message: `Application ${status}`, application: app });
  } catch (err) {
    console.error("updateAdopterApplicationStatus:", err);
    res.status(500).json({ error: err.message });
  }
};