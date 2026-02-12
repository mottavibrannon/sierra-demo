# Add Page

Add a new page with routing. **Use the structure that matches the current project.**

---

## Next.js App Router (app directory)

Use this when the project has `src/app/` or `app/` with `layout.tsx` and `page.tsx` (file-based routing).

1. **Create a new route**  
   Add a folder under `src/app/` (or `app/`) for the path, then add `page.tsx` inside it.  
   Example: for path `/dashboard` create `src/app/dashboard/page.tsx`.

2. **Page component**  
   - Default export, React server or client component as needed.  
   - Use `'use client'` only if the page uses hooks or browser APIs.  
   - Match existing app styling (e.g. Tailwind, shadcn).

```tsx
// e.g. src/app/dashboard/page.tsx
export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {/* page content */}
    </div>
  );
}
```

3. **Navigation**  
   - Add a link to the new page in the main navigation (sidebar, nav bar, etc.).  
   - Use Next.js `Link`: `import Link from 'next/link'` and `<Link href="/dashboard">Dashboard</Link>`.  
   - If the sidebar or nav lives only on the home page, move it into a shared layout (e.g. `src/app/(app)/layout.tsx` or the root `layout.tsx`) so all pages show it, then add the new link there.

4. **Project rules**  
   - No business logic in the page component; use API routes and/or lib functions.  
   - Use explicit TypeScript types; validate at API boundaries.  
   - One clear responsibility per file; keep the page thin.

Ask for: **page name, URL path, and what it should display** (and whether it needs an API or data) before implementing.

---

## React Router (if applicable)

Use this only when the project has `App.tsx` with `<Routes>` and `<Route>` (e.g. Create React App + React Router).

1. Create the page component in `src/pages/`.  
2. Add `<Route path="/new-page" element={<NewPage />} />` inside `<Routes>`.  
3. Add `<Link to="/new-page">New Page</Link>` in the sidebar/navigation.

If unsure which structure the project uses, check for `src/app/` and `page.tsx` (Next.js App Router) vs `App.tsx` and `Routes` (React Router).
