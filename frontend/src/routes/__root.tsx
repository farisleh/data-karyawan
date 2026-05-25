import { createRootRoute, Link, Outlet } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: () => (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-700 text-white px-6 py-4 shadow">
        <div className="max-w-7xl mx-auto flex items-center gap-6">
          <h1 className="text-xl font-bold">Employee Management</h1>
          <nav className="flex gap-4 text-sm">
            <Link to="/" className="hover:underline [&.active]:font-semibold">
              Data Karyawan
            </Link>
            <Link to="/ocr" className="hover:underline [&.active]:font-semibold">
              OCR Plate
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  ),
});
