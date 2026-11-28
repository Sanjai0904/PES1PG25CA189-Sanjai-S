# Student Profile Management System

A small student register built with **Next.js (App Router) + TypeScript + CSS Modules**.
You can add, view, edit, delete and search student records.

> Records are kept in React state only and **reset on page reload** (as required by the project scope; database persistence is not part of this project).

## Required files

| Path | Purpose |
|---|---|
| `app/students/page.tsx` | Server Component route `/students`; renders the manager |
| `app/students/StudentManager.tsx` | `'use client'` component: state, form, CRUD, search |
| `app/students/student-manager.module.css` | Scoped, responsive styles |

`app/page.tsx` simply redirects `/` → `/students`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000/students
npm run build      # production build check
```

## Core concepts used (and why)

1. **useState** – All application data lives in React state: the `students` array, the form values, validation `errors`, the `editingId` of the row being edited, and the `search` text. Changing state re-renders the UI instantly with no page reload, which is exactly what a small client-side register needs.
2. **Forms (controlled inputs)** – The SRN/ID, Name and Course inputs are controlled (`value` + `onChange`). On submit, `preventDefault()` stops a reload and a validation step blocks blank fields, too-short names and duplicate SRNs, showing an error under each field. The same form is reused for both Add and Edit.
3. **CRUD operations (client-side state)** –
   - **Create:** `setStudents(prev => [...prev, newStudent])`
   - **Read / Search:** the visible list is *derived* from state by filtering name, SRN or course as the user types
   - **Update:** `prev.map(s => s.id === editingId ? {...s, ...changes} : s)` changes only the selected row
   - **Delete:** `prev.filter(s => s.id !== id)` removes only the selected row
   All updates are immutable (new arrays/objects), so React detects the change correctly. Each row uses a stable internal `id` as its `key`.

## Test evidence (verified on the production URL)

All 8 checklist tests passed: 4 successful and 4 unsuccessful (invalid or no-match) scenarios.

| # | Type | Scenario | Input | Expected result | Result |
|---|---|---|---|---|---|
| 1 | Unsuccessful | Submit empty form | All fields blank | 3 "required" errors; nothing added | Pass |
| 2 | Successful | Add student | 01 / Luffy / M Tech | Row added without page reload | Pass |
| 3 | Successful | Add second student | 02 / Rahul / BCA | Second row added | Pass |
| 4 | Unsuccessful | Duplicate SRN | 01 again | "A student with this SRN / ID already exists." | Pass |
| 5 | Successful | Edit student | Luffy course → M Tech (AI) | Only Luffy's row changes | Pass |
| 6 | Successful | Delete student | Delete Rahul | Only Rahul's row removed | Pass |
| 7 | Successful | Search partial name | luf | Only Luffy shown | Pass |
| 8 | Unsuccessful | Search with no match | zzz | "No students match "zzz"." | Pass |

All test data is synthetic.

## Deploy to Vercel

1. Create a GitHub repo named `PES1PG25CA189-Sanjai-S` and push:
   ```bash
   git init
   git add .
   git commit -m "Student Profile Management System"
   git branch -M main
   git remote add origin https://github.com/Sanjai0904/PES1PG25CA189-Sanjai-S.git
   git push -u origin main
   ```
2. On vercel.com → **Add New → Project** → import the repo → framework preset **Next.js** → **Deploy**.
3. No environment variables are needed (no database or API keys).
4. Open `https://pes-1-pg-25-ca-189-sanjai-s.vercel.app/students` and repeat the test table above on the live URL.
