"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import styles from "./student-manager.module.css";

// ---------- Types ----------
type Student = {
  id: number; // internal stable key (never shown, never edited)
  srn: string;
  name: string;
  course: string;
};

type StudentForm = Omit<Student, "id">;
type FormErrors = Partial<Record<keyof StudentForm, string>>;

const EMPTY_FORM: StudentForm = { srn: "", name: "", course: "" };

// ---------- Validation (plain helper, no extra libraries) ----------
function validate(
  form: StudentForm,
  students: Student[],
  editingId: number | null
): FormErrors {
  const errors: FormErrors = {};
  const srn = form.srn.trim();
  const name = form.name.trim();
  const course = form.course.trim();

  if (!srn) errors.srn = "SRN / ID is required.";
  else if (
    students.some(
      (s) => s.srn.toLowerCase() === srn.toLowerCase() && s.id !== editingId
    )
  )
    errors.srn = "A student with this SRN / ID already exists.";

  if (!name) errors.name = "Name is required.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";

  if (!course) errors.course = "Course is required.";

  return errors;
}

export default function StudentManager() {
  // ---------- Concept 1: useState ----------
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState<StudentForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [nextId, setNextId] = useState(1);
  const [message, setMessage] = useState("");

  // ---------- Concept 2: Forms (controlled inputs) ----------
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // clear the error for this field as the user fixes it
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setErrors({});
    setEditingId(null);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // no page reload

    const found = validate(form, students, editingId);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setMessage("");
      return;
    }

    const clean: StudentForm = {
      srn: form.srn.trim(),
      name: form.name.trim(),
      course: form.course.trim(),
    };

    if (editingId === null) {
      // ---------- Concept 3: CRUD — Create ----------
      setStudents((prev) => [...prev, { id: nextId, ...clean }]);
      setNextId((n) => n + 1);
      setMessage(`Added ${clean.name}.`);
    } else {
      // ---------- CRUD — Update (immutable, only the selected row) ----------
      setStudents((prev) =>
        prev.map((s) => (s.id === editingId ? { ...s, ...clean } : s))
      );
      setMessage(`Updated ${clean.name}.`);
    }
    resetForm();
  }

  function handleEdit(student: Student) {
    setEditingId(student.id);
    setForm({ srn: student.srn, name: student.name, course: student.course });
    setErrors({});
    setMessage("");
  }

  // ---------- CRUD — Delete (immutable, only the selected row) ----------
  function handleDelete(student: Student) {
    if (!window.confirm(`Delete ${student.name} (${student.srn})?`)) return;
    setStudents((prev) => prev.filter((s) => s.id !== student.id));
    if (editingId === student.id) resetForm();
    setMessage(`Deleted ${student.name}.`);
  }

  // ---------- CRUD — Read + search (derived from state, not stored) ----------
  const query = search.trim().toLowerCase();
  const visible = query
    ? students.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.srn.toLowerCase().includes(query) ||
          s.course.toLowerCase().includes(query)
      )
    : students;

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <h1 className={styles.title}>Student Manager</h1>
        <input
          type="search"
          className={styles.search}
          placeholder="Search by name, SRN or course…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search students"
        />
      </header>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>
          {editingId === null ? "Add Student" : "Edit Student"}
        </h2>

        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="srn">SRN / ID</label>
            <input
              id="srn"
              name="srn"
              value={form.srn}
              onChange={handleChange}
              placeholder="e.g. 01"
              className={errors.srn ? styles.inputError : undefined}
              aria-invalid={!!errors.srn}
            />
            {errors.srn && <span className={styles.error}>{errors.srn}</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Sanjai"
              className={errors.name ? styles.inputError : undefined}
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className={styles.error}>{errors.name}</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="course">Course</label>
            <input
              id="course"
              name="course"
              value={form.course}
              onChange={handleChange}
              placeholder="e.g. MCA"
              className={errors.course ? styles.inputError : undefined}
              aria-invalid={!!errors.course}
            />
            {errors.course && (
              <span className={styles.error}>{errors.course}</span>
            )}
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.primary}>
              {editingId === null ? "Add Student" : "Save Changes"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                className={styles.secondary}
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && (
          <p className={styles.success} role="status">
            {message}
          </p>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>
          Students{" "}
          <span className={styles.count}>
            ({visible.length}
            {query ? ` of ${students.length}` : ""})
          </span>
        </h2>

        {students.length === 0 ? (
          <p className={styles.empty}>
            No students yet. Add one using the form above.
          </p>
        ) : visible.length === 0 ? (
          <p className={styles.empty}>
            No students match &ldquo;{search.trim()}&rdquo;.
          </p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Course</th>
                  <th>Edit</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr
                    key={s.id}
                    className={s.id === editingId ? styles.editingRow : undefined}
                  >
                    <td data-label="ID">{s.srn}</td>
                    <td data-label="Name">{s.name}</td>
                    <td data-label="Course">{s.course}</td>
                    <td>
                      <button
                        className={styles.editBtn}
                        onClick={() => handleEdit(s)}
                      >
                        Edit
                      </button>
                    </td>
                    <td>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(s)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className={styles.note}>
        Records are kept in React state only and reset when the page reloads.
      </p>
    </div>
  );
}
