# Research Connect Admin Portal - File-by-File Documentation

This document explains every file in the project and what functionality is implemented in each file.

---

## 📁 ROOT CONFIGURATION FILES

### `package.json`
**Purpose:** Defines project dependencies and scripts

**Key Dependencies:**
- `next@15.5.4` - Next.js framework
- `@prisma/client@6.16.3` - Database client
- `prisma@6.16.3` - Prisma CLI
- `bcryptjs@3.0.3` - Password hashing
- `react@19.1.0` - React library
- `tailwindcss@4` - CSS framework

**Scripts:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run create-admin` - Create admin user

---

### `.env`
**Purpose:** Environment variables

**Content:**
```
DATABASE_URL="file:./prisma/research_connect.db"
```

**What it does:** Tells Prisma where to find the SQLite database file.

---

### `tsconfig.json`
**Purpose:** TypeScript configuration

**Key Settings:**
- Path alias `@/` maps to `src/` directory
- Enables strict type checking
- Next.js optimizations

---

## 📁 DATABASE LAYER

### `prisma/schema.prisma`
**Purpose:** Database schema definition - defines all tables and relationships

**Models Defined:**
1. **User** - Authentication (email, passwordHash, role: ADMIN/SUPERVISOR/STUDENT)
2. **Student** - Student information (regNo, name, email, phone, status, program, cohort)
3. **Supervisor** - Supervisor information (empNo, name, email, phone, specialization)
4. **Program** - Degree programs (name, degreeLevel, durationMonths)
5. **Cohort** - Student groups (label, season, startDate, endDate, program)
6. **Thesis** - Thesis records (title, area, status, synopsisFile, thesisFile, verification status)
7. **Document** - Uploaded files (fileName, filePath, fileType, verified)
8. **Milestone** - Thesis milestones (name, dueDate, submittedAt, grade)
9. **Defense** - Defense scheduling (scheduledAt, venue, decision)
10. **StudentSupervisor** - Many-to-many relationship (links students to supervisors)
11. **Enrollment** - Student enrollment records

**Relationships:**
- Student → Program (many-to-one)
- Student → Cohort (many-to-one)
- Student → Thesis (one-to-one)
- Student ↔ Supervisor (many-to-many)
- Cohort → Program (many-to-one)

**How to modify:**
- Add field: Add `fieldName Type?` to model
- Add relationship: Add `relationName ModelName @relation(...)`
- After changes: Run `npx prisma db push`

---

### `src/lib/prisma.ts`
**Purpose:** Creates singleton Prisma client instance

**What it does:**
- Creates one database connection
- Reuses connection in development (prevents multiple connections)
- Exports `prisma` for use throughout the app

**Usage:**
```typescript
import prisma from "@/lib/prisma";
const students = await prisma.student.findMany();
```

---

## 📁 AUTHENTICATION SYSTEM

### `src/lib/auth.ts`
**Purpose:** Authentication functions (login, logout, session management)

**Functions Implemented:**

1. **`login(email, password)`**
   - Finds user by email
   - Verifies password with bcrypt
   - Creates HTTP-only session cookie (7 days)
   - Returns error or success

2. **`logout()`**
   - Deletes session cookie
   - Redirects to login page

3. **`getSession()`**
   - Reads `admin_session` cookie
   - Returns session ID or null

4. **`requireAuth()`**
   - Checks if user is logged in
   - Redirects to login if not authenticated

5. **`getCurrentUser()`**
   - Returns current logged-in user info

**Security Features:**
- Passwords hashed with bcrypt (one-way encryption)
- HTTP-only cookies (not accessible via JavaScript)
- Session-based authentication

---

### `src/middleware.ts`
**Purpose:** Protects admin routes from unauthorized access

**What it does:**
- Runs on every request to `/admin/*` routes
- Checks for `admin_session` cookie
- If no cookie → redirects to `/admin/login`
- If cookie exists → allows access
- Login page redirects to dashboard if already logged in

**How to modify:**
- Add protected routes: Add paths to `matcher` config
- Change redirect: Modify redirect URL

---

### `src/app/admin/login/page.tsx`
**Purpose:** Login page (Server Component)

**What it does:**
- Renders login page UI
- Displays `LoginForm` client component

---

### `src/app/admin/login/LoginForm.tsx`
**Purpose:** Login form (Client Component)

**Features:**
- Email and password input fields
- Uses `useActionState` (React 19) for form state
- Calls `loginAction` server action
- Displays error messages
- Redirects to dashboard on success

**Why Client Component:** Needs React hooks (`useState`, form handling)

---

### `src/app/admin/login/actions.ts`
**Purpose:** Login server action

**What it does:**
1. Receives form data (email, password)
2. Calls `login()` from `auth.ts`
3. Returns error message or redirects to dashboard

**Server Actions:** Functions marked with `"use server"` that run on server. Can be called directly from client components.

---

### `src/scripts/create-admin.ts`
**Purpose:** Script to create first admin user

**How to run:**
```bash
npm run create-admin
```

**What it does:**
- Creates admin user with email and hashed password
- Stores in User table with role "ADMIN"

---

## 📁 ADMIN LAYOUT & NAVIGATION

### `src/app/admin/layout.tsx`
**Purpose:** Layout wrapper for all admin pages

**Features:**
- Navigation menu (Dashboard, Students, Supervisors, Programs, Cohorts, Reports)
- Logout button (calls `logout()` server action)
- Consistent header and layout
- Wraps all `/admin/*` pages

**How to modify:**
- Add menu items: Add new `Link` components
- Change styling: Modify Tailwind classes
- Add user info: Display current user name/email

---

## 📁 STUDENT MANAGEMENT

### `src/app/admin/students/page.tsx`
**Purpose:** Student list page (Server Component)

**Features:**
- Lists all students in a table
- Search functionality (by name, regNo, email)
- Shows: Reg No, Name, Email, Program, Cohort, Supervisor, Progress, Status
- Links to "Add Student", "Import CSV", "Search"
- Displays thesis progress (synopsis/thesis verification status)

**Database Query:**
- Fetches students with relations (program, cohort, thesis, supervisors)
- Filters by search term if provided
- Orders by creation date (newest first)
- Limits to 100 records

---

### `src/app/admin/students/new/page.tsx`
**Purpose:** Create student form page (Client Component)

**Features:**
- Form fields: regNo, name, email, phone, program
- Program dropdown (MS Software Engineering, MS Computer Science)
- Auto-extracts cohort year from regNo (e.g., "21 arid 762" → "Fall 21")
- Error handling and display
- Loading state during submission
- Redirects to student list on success

**Why Client Component:** Needs form state and router navigation

---

### `src/app/admin/students/new/actions.ts`
**Purpose:** Create student server action

**What it does:**
1. Validates required fields (regNo, name, email)
2. Extracts year from regNo using `extractYearFromRegNo()`
3. Checks for duplicate regNo and email (pre-validation)
4. Finds or creates Program if programName provided
5. Gets or creates Cohort using `getOrCreateCohort()` (auto-creates "Fall XX" cohort)
6. Creates student record in database
7. Returns success or error message

**Error Handling:**
- Pre-validates duplicates before database insert
- Catches Prisma unique constraint errors (P2002)
- Returns user-friendly error messages

---

### `src/app/admin/students/[id]/page.tsx`
**Purpose:** Student detail page (Server Component)

**Features:**
- Shows detailed student information
- Displays: Program, Cohort, Status, Supervisors
- Shows thesis information (title, status, verification)
- Shows document verification status (synopsis, thesis)
- Links to: Edit, Assign Supervisor, Create Thesis, Upload Document

**Dynamic Route:** `[id]` means URL is `/admin/students/abc123` where `abc123` is student ID

**Database Query:**
- Fetches student with all relations (program, cohort, thesis, supervisors, documents)

---

### `src/app/admin/students/[id]/edit/page.tsx`
**Purpose:** Edit student page (Server Component)

**What it does:**
- Fetches current student data
- Renders `EditStudentForm` client component
- Renders `DeleteStudentButton` client component

---

### `src/app/admin/students/[id]/edit/EditStudentForm.tsx`
**Purpose:** Edit student form (Client Component)

**Features:**
- Pre-filled form with current student data
- Dropdowns for: Program, Cohort, Status
- Auto-updates cohort if regNo or program changes
- Error handling and display
- Loading state during submission
- Redirects to student detail page on success

---

### `src/app/admin/students/[id]/edit/actions.ts`
**Purpose:** Update student server action

**What it does:**
1. Validates input
2. Checks for duplicate regNo/email (excluding current student)
3. Auto-updates cohort if regNo or programId changes
4. Updates student record in database
5. Returns success or error message

**Error Handling:**
- Pre-validates duplicates
- Handles Prisma errors gracefully

---

### `src/app/admin/students/[id]/edit/DeleteStudentButton.tsx`
**Purpose:** Delete student button (Client Component)

**Features:**
- Shows confirmation dialog before deletion
- Calls DELETE API endpoint (`/api/students/[id]`)
- Shows loading state
- Refreshes page after deletion

**Why separate component:** Server components can't have onClick handlers, so we need a client component.

---

### `src/app/admin/students/[id]/actions.ts`
**Purpose:** Server actions for student detail page

**What it does:**
- Contains actions for assigning supervisors, creating thesis, etc.
- Can be called from student detail page

---

### `src/app/admin/students/[id]/assign-supervisor/page.tsx`
**Purpose:** Assign supervisor page

**Features:**
- Form to assign supervisor to student
- Dropdown to select supervisor
- Option to set as primary supervisor

---

### `src/app/admin/students/[id]/thesis/page.tsx`
**Purpose:** Create thesis page

**Features:**
- Form to create thesis record for student
- Fields: title, area, status
- Links thesis to student

---

### `src/app/admin/students/[id]/documents/page.tsx`
**Purpose:** Document upload page

**Features:**
- File upload form
- Document type selection (SYNOPSIS, THESIS)
- Shows list of uploaded documents
- Links to download/view documents

---

### `src/app/admin/students/import/page.tsx`
**Purpose:** Bulk import students page

**Features:**
- File upload form for CSV file
- Instructions for CSV format
- Shows import results (success count, errors)
- Links to download CSV template

---

### `src/app/admin/students/search/page.tsx`
**Purpose:** Advanced search page

**Features:**
- Search form with multiple filters
- Search by name, regNo, email, program, cohort
- Displays search results

---

## 📁 SUPERVISOR MANAGEMENT

### `src/app/admin/supervisors/page.tsx`
**Purpose:** Supervisor list page

**Features:**
- Lists all supervisors in a table
- Shows: Employee No, Name, Email, Phone, Specialization, Active Status
- Links to "Add Supervisor", "Import CSV"

---

### `src/app/admin/supervisors/new/page.tsx`
**Purpose:** Create supervisor page

**Features:**
- Form fields: empNo, name, email, phone, specialization
- Creates supervisor record

---

### `src/app/admin/supervisors/import/page.tsx`
**Purpose:** Bulk import supervisors page

**Features:**
- File upload form for CSV file
- Instructions for CSV format
- Shows import results

---

## 📁 PROGRAM MANAGEMENT

### `src/app/admin/programs/page.tsx`
**Purpose:** Program list page

**Features:**
- Lists all programs
- Shows: Name, Degree Level, Duration
- Link to "Add Program"

---

### `src/app/admin/programs/new/page.tsx`
**Purpose:** Create program page

**Features:**
- Form fields: name, degreeLevel, durationMonths
- Creates program record

---

## 📁 COHORT MANAGEMENT

### `src/lib/cohort-utils.ts`
**Purpose:** Cohort helper functions

**Functions:**

1. **`extractYearFromRegNo(regNo: string)`**
   - Extracts first 2 digits from registration number
   - Example: "21 arid 762" → "21"
   - Returns null if format invalid

2. **`getOrCreateCohort(year, programId, programName)`**
   - Creates cohort label: "Fall [year]" (defaults to Fall)
   - Checks if cohort exists for program + label
   - Creates new cohort if doesn't exist
   - Sets start date to September 1st of that year
   - Returns cohort object

**How to modify:**
- Change season logic: Modify to detect Spring/Fall from regNo
- Change date calculation: Modify start date logic

---

### `src/app/admin/cohorts/page.tsx`
**Purpose:** Cohort list page

**Features:**
- Lists all cohorts
- Shows: Label, Season, Program, Start Date, Student Count
- Students sorted by program name within cohorts
- Links to detail and edit pages

**Database Query:**
- Fetches cohorts with program and student count
- Groups students by program for display

---

### `src/app/admin/cohorts/new/page.tsx`
**Purpose:** Create cohort page (Server Component)

**What it does:**
- Fetches all programs for dropdown
- Renders `NewCohortForm` client component

---

### `src/app/admin/cohorts/new/NewCohortForm.tsx`
**Purpose:** Create cohort form (Client Component)

**Features:**
- Form fields: Program, Start Date, Season (Spring/Fall), End Date
- Auto-generates label: "Fall 21" or "Spring 22" based on year and season
- Real-time label preview (updates as you type)
- Error handling and display
- Loading state during submission
- Redirects to cohort list on success

**Auto-label Logic:**
- Extracts year from start date (last 2 digits)
- Combines with season: `[Season] [Year]`
- Example: Start date 2024-09-01, Season "Fall" → "Fall 24"

---

### `src/app/admin/cohorts/new/actions.ts`
**Purpose:** Create cohort server action

**What it does:**
1. Validates required fields (programId, startDate, season)
2. Auto-generates label from startDate year + season
3. Validates duplicate (programId + label must be unique)
4. Creates cohort record in database
5. Returns success or error message

**Error Handling:**
- Checks for duplicates before insert
- Returns user-friendly error messages

---

### `src/app/admin/cohorts/[id]/page.tsx`
**Purpose:** Cohort detail page

**Features:**
- Shows cohort information (label, season, program, dates)
- Lists all students in cohort
- Students grouped and sorted by program
- Shows student count per program

---

### `src/app/admin/cohorts/[id]/edit/page.tsx`
**Purpose:** Edit cohort page (Server Component)

**What it does:**
- Fetches current cohort data
- Renders `EditCohortForm` client component
- Renders `DeleteCohortButton` client component

---

### `src/app/admin/cohorts/[id]/edit/EditCohortForm.tsx`
**Purpose:** Edit cohort form (Client Component)

**Features:**
- Pre-filled form with current cohort data
- Season dropdown (Spring/Fall)
- Auto-generates label when date or season changes
- Error handling and display
- Loading state during submission
- Redirects to cohort detail page on success

---

### `src/app/admin/cohorts/[id]/edit/actions.ts`
**Purpose:** Update cohort server action

**What it does:**
1. Validates input
2. Auto-generates label from startDate + season
3. Checks for duplicate (excluding current cohort)
4. Updates cohort record
5. Returns success or error message

---

### `src/app/admin/cohorts/[id]/edit/DeleteCohortButton.tsx`
**Purpose:** Delete cohort button (Client Component)

**Features:**
- Shows confirmation dialog
- Calls DELETE API endpoint (`/api/cohorts/[id]`)
- Shows loading state
- Refreshes page after deletion

---

## 📁 API ROUTES

### `src/app/api/students/[id]/route.ts`
**Purpose:** Student DELETE API endpoint

**What it does:**
- Handles DELETE HTTP request
- Deletes student from database
- Returns success/error response

**Usage:** Called by `DeleteStudentButton` component

---

### `src/app/api/cohorts/[id]/route.ts`
**Purpose:** Cohort DELETE API endpoint

**What it does:**
- Handles DELETE HTTP request
- Before deleting: Sets `cohortId = null` for all students in that cohort
- Deletes cohort from database
- Returns success/error response

**Why set cohortId to null:** Prevents orphaned records (students with invalid cohortId)

---

### `src/app/api/upload/route.ts`
**Purpose:** File upload API endpoint

**What it does:**
1. Receives file from form upload
2. Creates directory: `public/uploads/[studentId]/`
3. Saves file with timestamp: `synopsis_[timestamp].pdf` or `thesis_[timestamp].pdf`
4. Returns file path for database storage

**File Storage:**
- Location: `public/uploads/[studentId]/[filename]`
- Format: `[fileType]_[timestamp].[extension]`

**How to modify:**
- Change storage location: Modify file path
- Add file validation: Check file type, size
- Add cloud storage: Integrate AWS S3, Google Cloud Storage

---

### `src/app/api/import/route.ts`
**Purpose:** Bulk import API endpoint (CSV import)

**Functions:**

1. **`parseCSV(csvText)`**
   - Custom CSV parser
   - Handles quoted fields, commas in values
   - Returns array of rows

2. **`csvToObjects(csvLines)`**
   - Converts CSV rows to JavaScript objects
   - Uses first row as headers
   - Maps headers to lowercase

**Import Logic (Students):**
1. Reads CSV file from form upload
2. Parses CSV rows
3. For each row:
   - Validates required fields (regNo, name, email)
   - Checks for duplicate regNo
   - Finds or creates Program
   - Extracts year from regNo using `extractYearFromRegNo()`
   - Gets or creates Cohort automatically using `getOrCreateCohort()`
   - Creates student record
4. Collects errors for failed rows
5. Returns success count and error list

**Import Logic (Supervisors):**
- Similar process for supervisors
- Validates empNo, name, email
- Creates supervisor records

**Error Handling:**
- Continues importing even if some rows fail
- Returns detailed error report with row numbers

**How to modify:**
- Add more fields: Add field mapping in import logic
- Change CSV format: Modify header mapping
- Add validation: Add custom validation rules

---

### `src/app/api/import/template/students/route.ts`
**Purpose:** CSV template download for students

**What it does:**
- Returns CSV file with headers
- Users can download and fill it
- Headers: regNo, name, email, phone, programName

---

### `src/app/api/import/template/supervisors/route.ts`
**Purpose:** CSV template download for supervisors

**What it does:**
- Returns CSV file with headers
- Headers: empNo, name, email, phone, specialization

---

### `src/app/api/reports/csv/students/route.ts`
**Purpose:** Student CSV export

**What it does:**
1. Fetches all students with relations (program, cohort)
2. Formats data as CSV
3. Returns file for download

**CSV Format:**
- Headers: Reg No, Name, Email, Phone, Program, Cohort, Status
- One row per student

**How to modify:**
- Add more columns: Add fields to CSV
- Add filters: Filter students before export
- Add PDF export: Use library like `pdfkit` or `puppeteer`

---

### `src/app/api/reports/csv/supervisors/route.ts`
**Purpose:** Supervisor CSV export

**What it does:**
1. Fetches all supervisors
2. Formats data as CSV
3. Returns file for download

---

## 📁 DASHBOARD

### `src/app/admin/page.tsx`
**Purpose:** Admin dashboard (Server Component)

**Features:**
- KPI cards showing statistics:
  - Total Students
  - Active Students
  - Supervisors
  - Programs
  - Cohorts
  - Thesis Projects
  - Pending Synopsis Verification
  - Pending Thesis Verification
- Recent Activity feed
- Links to main sections

**Database Queries:**
- Uses `Promise.all()` to fetch all counts in parallel
- Counts students, supervisors, programs, cohorts, theses
- Counts pending verifications (files uploaded but not verified)

**How to modify:**
- Add more KPIs: Add new cards with statistics
- Add charts: Use Chart.js or Recharts
- Add filters: Add date range filters

---

### `src/app/admin/RecentActivity.tsx`
**Purpose:** Recent activity component (Client Component)

**Features:**
- Fetches recent student additions
- Shows recent document uploads
- Shows recent verifications
- Updates automatically

**Why Client Component:** Uses `useEffect` to fetch data on component mount

---

## 📁 REPORTS

### `src/app/admin/reports/page.tsx`
**Purpose:** Reports page

**Features:**
- Buttons to download CSV reports
- Student report download
- Supervisor report download
- Links to API endpoints for file downloads

---

## 📁 DOCUMENT MANAGEMENT

### `src/app/admin/students/[id]/DocumentActions.tsx`
**Purpose:** Document actions component (Client Component)

**Features:**
- Buttons to verify/unverify documents
- Updates document verification status
- Shows verification history

---

## 📁 STYLING

### `src/app/globals.css`
**Purpose:** Global CSS styles

**What it does:**
- Imports Tailwind CSS
- Defines global styles
- Custom CSS variables if needed

---

## 📁 GENERATED FILES

### `src/generated/prisma/`
**Purpose:** Auto-generated Prisma client

**What it contains:**
- TypeScript types for all models
- Database query functions
- Generated by `npx prisma generate`

**When to regenerate:** After modifying `prisma/schema.prisma`, run `npx prisma generate`

---

## 🔑 KEY CONCEPTS

### Server Components vs Client Components

**Server Components (default):**
- Run on server
- Can access database directly
- No JavaScript sent to browser
- Example: `page.tsx` files that fetch data

**Client Components (`"use client"`):**
- Run in browser
- Can use React hooks (`useState`, `useEffect`)
- Interactive UI (forms, buttons)
- Example: Forms, buttons with onClick

### Server Actions

- Functions marked with `"use server"`
- Run on server
- Can be called from client components
- Handle form submissions, database operations
- Example: `createStudentAction`, `loginAction`

### API Routes

- REST API endpoints
- Located in `src/app/api/`
- Handle HTTP methods (GET, POST, DELETE, PUT)
- Example: `/api/upload`, `/api/students/[id]`

### Dynamic Routes

- Routes with parameters: `[id]`, `[slug]`
- Example: `/admin/students/[id]` → `/admin/students/abc123`
- Access parameter: `await params` in Server Components

---

## 🛠️ COMMON MODIFICATIONS

### Add a New Field to Student

1. Update `prisma/schema.prisma`:
   ```prisma
   model Student {
     // ... existing fields
     newField String?
   }
   ```
2. Run: `npx prisma db push`
3. Run: `npx prisma generate`
4. Update `src/app/admin/students/new/page.tsx` (add form field)
5. Update `src/app/admin/students/new/actions.ts` (add field to create logic)
6. Update `src/app/admin/students/[id]/edit/EditStudentForm.tsx` (add form field)
7. Update `src/app/admin/students/[id]/edit/actions.ts` (add field to update logic)
8. Update `src/app/api/import/route.ts` (add field to import logic)
9. Update `src/app/api/reports/csv/students/route.ts` (add field to export)

### Add a New Page

1. Create folder: `src/app/admin/new-page/`
2. Create `page.tsx` (Server Component)
3. Add link in `src/app/admin/layout.tsx` navigation

### Change Validation Rules

1. Find relevant action file (e.g., `src/app/admin/students/new/actions.ts`)
2. Modify validation logic
3. Update error messages

### Add a New Report

1. Create API route: `src/app/api/reports/csv/new-report/route.ts`
2. Fetch data from database
3. Format as CSV
4. Return file
5. Add button in `src/app/admin/reports/page.tsx`

### Change Cohort Auto-creation Logic

1. Modify `src/lib/cohort-utils.ts`
   - Change `extractYearFromRegNo()` to detect Spring/Fall
   - Modify `getOrCreateCohort()` to use different season logic
2. Update `src/app/admin/students/new/actions.ts` if needed
3. Update `src/app/api/import/route.ts` if needed

---

## 📝 FILE STRUCTURE SUMMARY

```
admin-portal/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── research_connect.db    # SQLite database file
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── login/         # Login page and form
│   │   │   ├── students/      # Student management
│   │   │   ├── supervisors/  # Supervisor management
│   │   │   ├── programs/      # Program management
│   │   │   ├── cohorts/       # Cohort management
│   │   │   ├── reports/       # Reports page
│   │   │   ├── layout.tsx     # Admin layout
│   │   │   └── page.tsx       # Dashboard
│   │   └── api/               # API routes
│   │       ├── students/      # Student API
│   │       ├── cohorts/       # Cohort API
│   │       ├── upload/        # File upload API
│   │       ├── import/        # CSV import API
│   │       └── reports/       # Report export API
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client
│   │   ├── auth.ts            # Authentication
│   │   ├── cohort-utils.ts    # Cohort helpers
│   │   └── email.ts           # Email utilities
│   ├── middleware.ts          # Route protection
│   └── scripts/
│       └── create-admin.ts    # Admin creation script
├── public/
│   └── uploads/               # Uploaded files
├── package.json
├── .env
└── tsconfig.json
```

---

This documentation covers all files and their functionality. Use it as a reference when making changes or explaining the project to your professor.

