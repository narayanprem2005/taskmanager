import { useState } from "react";
import { format } from "date-fns";
import { useTasks } from "../../context/TaskContext";

const priorityClass = { low: "badge-priority-low", medium: "badge-priority-medium", high: "badge-priority-high" };
const statusClass = { pending: "badge-status-pending", in_progress: "badge-status-in_progress", completed: "badge-status-completed" };

const TaskCard = ({ task, onEdit }) => {
  const { toggleTask, deleteTask } = useTasks();
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try { await toggleTask(task.id); } finally { setToggling(false); }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this task?")) return;
    setDeleting(true);
    try { await deleteTask(task.id); } finally { setDeleting(false); }
  };

  return (
    <div className={`card p-5 group transition-all duration-200 hover:border-ink-200/20 animate-slide-up
      ${task.completed ? "opacity-60" : ""}`}>

      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={handleToggle}
          disabled={toggling}
          className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 transition-all duration-150
            flex items-center justify-center
            ${task.completed
              ? "bg-acid-400 border-acid-400"
              : "border-ink-200/30 hover:border-acid-400/60"}`}
        >
          {task.completed && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="#0d0d09" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-base leading-snug mb-1.5 ${task.completed ? "line-through text-ink-200/40" : "text-white"}`}>
            {task.title}
          </h3>

          {task.description && (
            <p className="text-sm text-ink-200/50 mb-3 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className={priorityClass[task.priority]}>{task.priority}</span>
            <span className={statusClass[task.status]}>{task.status.replace("_", " ")}</span>
            {task.due_date && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono text-ink-200/50">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M9 1H8V0H7v1H5V0H4v1H3C2.45 1 2 1.45 2 2v8c0 .55.45 1 1 1h7c.55 0 1-.45 1-1V2c0-.55-.45-1-1-1zM3 10V4h7v6H3z"/>
                </svg>
                {format(new Date(task.due_date), "MMM d, yyyy")}
              </span>
            )}
          </div>
        </div>

        {/* Actions — show on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-2 rounded-lg text-ink-200/40 hover:text-white hover:bg-ink-200/10 transition-all"
            title="Edit"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61zm1.414 1.06a.25.25 0 00-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 000-.354l-1.086-1.086zM11.189 6.25L9.75 4.81l-6.286 6.287a.25.25 0 00-.064.108l-.558 1.953 1.953-.558a.249.249 0 00.108-.064l6.286-6.286z"/>
            </svg>
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-2 rounded-lg text-ink-200/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Delete"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M6.5 1.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V3h-3V1.75zm4.5 0V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675a.75.75 0 10-1.492.15l.66 6.6A1.75 1.75 0 005.41 15h5.178a1.75 1.75 0 001.746-1.576l.66-6.6a.75.75 0 00-1.492-.149l-.66 6.6a.25.25 0 01-.249.225H5.41a.25.25 0 01-.249-.225l-.66-6.6z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
