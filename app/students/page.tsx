import type { Metadata } from "next";
import StudentManager from "./StudentManager";

export const metadata: Metadata = {
  title: "Student Manager",
  description: "Add, view, edit, delete and search student records.",
};

// Server Component shell; the interactive part is the StudentManager client component.
export default function StudentsPage() {
  return (
    <main>
      <StudentManager />
    </main>
  );
}
