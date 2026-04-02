const express = require("express");
const { body } = require("express-validator");
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  toggleTask,
  deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All task routes are protected
router.use(protect);

// Validation for create/update
const taskValidation = [
  body("title")
    .trim()
    .notEmpty().withMessage("Task title is required")
    .isLength({ max: 255 }).withMessage("Title must be under 255 characters"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high"]).withMessage("Priority must be low, medium, or high"),
  body("status")
    .optional()
    .isIn(["pending", "in_progress", "completed"]).withMessage("Invalid status"),
  body("due_date")
    .optional({ nullable: true })
    .isISO8601().withMessage("Due date must be a valid date (YYYY-MM-DD)"),
];

router.get("/", getTasks);
router.get("/:id", getTask);
router.post("/", taskValidation, createTask);
router.put("/:id", taskValidation, updateTask);
router.patch("/:id/toggle", toggleTask);
router.delete("/:id", deleteTask);

module.exports = router;
