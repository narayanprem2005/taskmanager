const { validationResult } = require("express-validator");
const { pool } = require("../config/database");

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for the authenticated user
 * @access  Protected
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;

    let query = "SELECT * FROM tasks WHERE user_id = ?";
    const params = [req.user.id];

    // Optional filters
    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
    if (priority) {
      query += " AND priority = ?";
      params.push(priority);
    }
    if (search) {
      query += " AND (title LIKE ? OR description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY created_at DESC";

    const [tasks] = await pool.execute(query, params);

    res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tasks/:id
 * @desc    Get a single task by ID (must belong to user)
 * @access  Protected
 */
const getTask = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    res.json({ success: true, task: rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Protected
 */
const createTask = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  const { title, description, priority, due_date, status } = req.body;

  try {
    const [result] = await pool.execute(
      `INSERT INTO tasks (user_id, title, description, priority, due_date, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title,
        description || null,
        priority || "medium",
        due_date || null,
        status || "pending",
      ]
    );

    // Fetch the newly created task
    const [rows] = await pool.execute("SELECT * FROM tasks WHERE id = ?", [
      result.insertId,
    ]);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update a task (must belong to user)
 * @access  Protected
 */
const updateTask = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  try {
    // Verify ownership
    const [existing] = await pool.execute(
      "SELECT id FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const { title, description, priority, due_date, status, completed } =
      req.body;

    await pool.execute(
      `UPDATE tasks
       SET title = COALESCE(?, title),
           description = COALESCE(?, description),
           priority = COALESCE(?, priority),
           due_date = COALESCE(?, due_date),
           status = COALESCE(?, status),
           completed = COALESCE(?, completed)
       WHERE id = ? AND user_id = ?`,
      [
        title,
        description,
        priority,
        due_date,
        status,
        completed !== undefined ? (completed ? 1 : 0) : null,
        req.params.id,
        req.user.id,
      ]
    );

    const [rows] = await pool.execute("SELECT * FROM tasks WHERE id = ?", [
      req.params.id,
    ]);

    res.json({
      success: true,
      message: "Task updated successfully",
      task: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/tasks/:id/toggle
 * @desc    Toggle task completed status
 * @access  Protected
 */
const toggleTask = async (req, res, next) => {
  try {
    const [existing] = await pool.execute(
      "SELECT id, completed FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    const newCompleted = existing[0].completed ? 0 : 1;
    const newStatus = newCompleted ? "completed" : "pending";

    await pool.execute(
      "UPDATE tasks SET completed = ?, status = ? WHERE id = ? AND user_id = ?",
      [newCompleted, newStatus, req.params.id, req.user.id]
    );

    const [rows] = await pool.execute("SELECT * FROM tasks WHERE id = ?", [
      req.params.id,
    ]);

    res.json({ success: true, task: rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a task (must belong to user)
 * @access  Protected
 */
const deleteTask = async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      "DELETE FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    res.json({ success: true, message: "Task deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, toggleTask, deleteTask };
