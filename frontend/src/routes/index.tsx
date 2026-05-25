import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Pencil, Trash2, Plus, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { employeeApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmployeeFormModal } from '@/components/EmployeeFormModal';
import { DeleteConfirmDialog } from '@/components/DeleteConfirmDialog';
import type { Employee } from '@/types/employee';
import { format } from 'date-fns';

export const Route = createFileRoute('/')({
  component: EmployeesPage,
});

type SortField = 'Name' | 'Birthdate' | 'Sex' | 'Salary';

function SortIcon({ field, sortBy, sortDir }: { field: SortField; sortBy: string; sortDir: string }) {
  if (sortBy !== field) return <ArrowUpDown className="h-4 w-4 opacity-40" />;
  return sortDir === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
}

function formatSalary(salary: string) {
  const n = parseFloat(salary);
  return (
    'Rp ' +
    n.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) +
    ',-'
  );
}

function formatDate(dateStr: string) {
  try {
    return format(new Date(dateStr), 'dd MMM yyyy');
  } catch {
    return dateStr;
  }
}

function EmployeesPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('Name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['employees', debouncedSearch, sortBy, sortDir, page, limit],
    queryFn: () => employeeApi.list({ search: debouncedSearch, sortBy, sortDir, page, limit }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => employeeApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setDeleteTarget(null);
    },
  });

  function handleSort(field: SortField) {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
    setPage(1);
  }

  function handleSearch(val: string) {
    setSearch(val);
    clearTimeout((window as unknown as { _searchTimer: ReturnType<typeof setTimeout> })._searchTimer);
    (window as unknown as { _searchTimer: ReturnType<typeof setTimeout> })._searchTimer = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 400);
  }

  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Data Karyawan</h2>
      </div>

      <div className="bg-white rounded-lg border shadow-sm p-4">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-sm">
            <span>Show</span>
            <select
              className="border rounded px-2 py-1 text-sm"
              value={limit}
              onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-2">
              <span className="text-sm">Search</span>
              <Input
                className="w-48"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search name or NIK..."
              />
            </div>
            <Button
              size="sm"
              onClick={() => { setEditEmployee(null); setFormOpen(true); }}
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </div>

        {/* Table */}
        <Table>
          <TableHeader>
            <TableRow className="bg-blue-700 hover:bg-blue-700">
              <TableHead
                className="text-white cursor-pointer"
                onClick={() => handleSort('Name')}
              >
                <div className="flex items-center gap-1">
                  Nama <SortIcon field="Name" sortBy={sortBy} sortDir={sortDir} />
                </div>
              </TableHead>
              <TableHead
                className="text-white cursor-pointer"
                onClick={() => handleSort('Birthdate')}
              >
                <div className="flex items-center gap-1">
                  Tanggal Lahir <SortIcon field="Birthdate" sortBy={sortBy} sortDir={sortDir} />
                </div>
              </TableHead>
              <TableHead
                className="text-white cursor-pointer"
                onClick={() => handleSort('Sex')}
              >
                <div className="flex items-center gap-1">
                  Sex <SortIcon field="Sex" sortBy={sortBy} sortDir={sortDir} />
                </div>
              </TableHead>
              <TableHead
                className="text-white cursor-pointer"
                onClick={() => handleSort('Salary')}
              >
                <div className="flex items-center gap-1">
                  Gaji <SortIcon field="Salary" sortBy={sortBy} sortDir={sortDir} />
                </div>
              </TableHead>
              <TableHead className="text-white">NIK</TableHead>
              <TableHead className="text-white">Status</TableHead>
              <TableHead className="text-white">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-400">
                  Loading...
                </TableCell>
              </TableRow>
            ) : data?.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-400">
                  No data found
                </TableCell>
              </TableRow>
            ) : (
              data?.data.map((emp) => (
                <TableRow key={emp.ID}>
                  <TableCell className="font-medium">{emp.Name}</TableCell>
                  <TableCell>{formatDate(emp.Birthdate)}</TableCell>
                  <TableCell>{emp.Sex ? 'Male' : 'Female'}</TableCell>
                  <TableCell>{formatSalary(emp.Salary)}</TableCell>
                  <TableCell>{emp.NIK}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        emp.Sex ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {emp.Sex ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <button
                        className="text-blue-600 hover:underline text-sm"
                        onClick={() => { setEditEmployee(emp); setFormOpen(true); }}
                      >
                        <Pencil className="h-4 w-4 inline" /> Edit
                      </button>
                      <span className="text-gray-300">/</span>
                      <button
                        className="text-red-500 hover:underline text-sm"
                        onClick={() => setDeleteTarget(emp)}
                      >
                        <Trash2 className="h-4 w-4 inline" /> Delete
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
          <span>
            Showing {total === 0 ? 0 : (page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} entries
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = i + 1;
              return (
                <Button
                  key={p}
                  variant={page === p ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPage(p)}
                >
                  {p}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Create/Edit modal */}
      <EmployeeFormModal
        open={formOpen}
        employee={editEmployee}
        onClose={() => { setFormOpen(false); setEditEmployee(null); }}
      />

      {/* Delete confirm */}
      <DeleteConfirmDialog
        open={!!deleteTarget}
        employeeName={deleteTarget?.Name ?? ''}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.ID)}
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
