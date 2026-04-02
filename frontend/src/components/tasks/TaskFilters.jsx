import { useState } from "react";
import { useTasks } from "../../context/TaskContext";

const TaskFilters = () => {
  const { filters, setFilters, fetchTasks } = useTasks();
  const [search, setSearch] = useState(filters.search || "");

  const handleFilter = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchTasks(newFilters);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    handleFilter("search", search);
  };

  const clearAll = () => {
    const reset = { status: "", priority: "", search: "" };
    setSearch("");
    setFilters(reset);
    fetchTasks(reset);
  };

  const hasFilters = filters.status || filters.priority || filters.search;

  return (
    <div className="space-y-3">
      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="input flex-1 h-10 py-0"
        />
        <button type="submit" className="btn-primary py-2 px-4 h-10">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M10.68 11.74a6 6 0 01-7.922-8.982 6 6 0 018.982 7.922l3.04 3.04a.749.749 0 01-.326 1.275.749.749 0 01-.734-.215l-3.04-3.04zM11.5 7a4.499 4.499 0 11-8.997 0A4.499 4.499 0 0111.5 7z"/>
          </svg>
        </button>
      </form>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2 items-center">
        {/* Status filter */}
        <div className="flex gap-1">
          {["", "pending", "in_progress", "completed"].map((s) => (
            <button
              key={s}
              onClick={() => handleFilter("status", s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                ${filters.status === s
                  ? "bg-acid-400 text-ink-950"
                  : "bg-ink-200/5 text-ink-200/50 hover:text-white border border-ink-200/10"}`}
            >
              {s === "" ? "All" : s.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="w-px h-5 bg-ink-200/10" />

        {/* Priority filter */}
        <div className="flex gap-1">
          {["", "low", "medium", "high"].map((p) => (
            <button
              key={p}
              onClick={() => handleFilter("priority", p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                ${filters.priority === p
                  ? "bg-acid-400 text-ink-950"
                  : "bg-ink-200/5 text-ink-200/50 hover:text-white border border-ink-200/10"}`}
            >
              {p === "" ? "Any priority" : p}
            </button>
          ))}
        </div>

        {hasFilters && (
          <button onClick={clearAll} className="ml-auto text-xs text-ink-200/40 hover:text-red-400 transition-colors flex items-center gap-1">
            <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z"/>
            </svg>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskFilters;
