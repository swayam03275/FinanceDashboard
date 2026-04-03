import asyncHandler from "../middleware/asyncHandler.js";
import Record from "../models/Record.js";

const buildRecordFilter = (query, role, userId) => {
  const filter = {};

  if (!query.includeDeleted) {
    filter.isDeleted = false;
  }

  if (query.type) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.search) {
    const regex = new RegExp(query.search, "i");
    filter.$or = [{ category: regex }, { notes: regex }];
  }

  if (
    typeof query.minAmount === "number" ||
    typeof query.maxAmount === "number"
  ) {
    filter.amount = {};
    if (typeof query.minAmount === "number") {
      filter.amount.$gte = query.minAmount;
    }
    if (typeof query.maxAmount === "number") {
      filter.amount.$lte = query.maxAmount;
    }
  }

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) {
      filter.date.$gte = query.startDate;
    }
    if (query.endDate) {
      filter.date.$lte = query.endDate;
    }
  }

  if (role === "viewer") {
    filter.createdBy = userId;
  }

  return filter;
};

const createRecord = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    createdBy: req.user._id,
  };

  const record = await Record.create(payload);
  res.status(201).json(record);
});

const listRecords = asyncHandler(async (req, res) => {
  const query = req.validated?.query || req.query;
  const { page, limit, sortBy, sortOrder } = query;
  const filter = buildRecordFilter(query, req.user.role, req.user._id);
  const sortDirection = sortOrder === "asc" ? 1 : -1;
  const sort = { [sortBy]: sortDirection, createdAt: -1 };

  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Record.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "name email role")
      .lean(),
    Record.countDocuments(filter),
  ]);

  res.json({
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    filters: {
      type: query.type ?? null,
      category: query.category ?? null,
      search: query.search ?? null,
      minAmount: query.minAmount ?? null,
      maxAmount: query.maxAmount ?? null,
      startDate: query.startDate ?? null,
      endDate: query.endDate ?? null,
      sortBy,
      sortOrder,
    },
    data: records,
  });
});

const getRecordById = asyncHandler(async (req, res) => {
  const record = await Record.findById(req.params.id)
    .populate("createdBy", "name email role")
    .lean();

  if (!record || record.isDeleted) {
    const err = new Error("Record not found");
    err.statusCode = 404;
    throw err;
  }

  if (
    req.user.role === "viewer" &&
    String(record.createdBy._id) !== String(req.user._id)
  ) {
    const err = new Error("Not allowed to access this record");
    err.statusCode = 403;
    throw err;
  }

  res.json(record);
});

const updateRecord = asyncHandler(async (req, res) => {
  const existing = await Record.findById(req.params.id);

  if (!existing || existing.isDeleted) {
    const err = new Error("Record not found");
    err.statusCode = 404;
    throw err;
  }

  const isOwner = String(existing.createdBy) === String(req.user._id);
  if (req.user.role !== "admin" && !isOwner) {
    const err = new Error("Not allowed to update this record");
    err.statusCode = 403;
    throw err;
  }

  Object.assign(existing, req.body);
  await existing.save();

  res.json(existing);
});

const deleteRecord = asyncHandler(async (req, res) => {
  const existing = await Record.findById(req.params.id);

  if (!existing || existing.isDeleted) {
    const err = new Error("Record not found");
    err.statusCode = 404;
    throw err;
  }

  const isOwner = String(existing.createdBy) === String(req.user._id);
  if (req.user.role !== "admin" && !isOwner) {
    const err = new Error("Not allowed to delete this record");
    err.statusCode = 403;
    throw err;
  }

  existing.isDeleted = true;
  await existing.save();

  res.status(204).send();
});

export {
  buildRecordFilter,
  createRecord,
  deleteRecord,
  getRecordById,
  listRecords,
  updateRecord,
};
