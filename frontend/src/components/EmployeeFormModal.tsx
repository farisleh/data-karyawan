import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '@/lib/api';
import type { Employee } from '@/types/employee';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

const schema = z.object({
  Name: z.string().min(1, 'Required').max(30, 'Max 30 characters'),
  Birthdate: z.string().min(1, 'Required').refine((val) => {
    const bdate = new Date(val);
    const ageDiff = Date.now() - bdate.getTime();
    const age = Math.abs(new Date(ageDiff).getUTCFullYear() - 1970);
    return age >= 15;
  }, 'Employee must be at least 15 years old'),
  Sex: z.boolean(),
  NIK: z.string().min(1, 'Required').max(10, 'Max 10 characters'),
  Salary: z.number().positive('Must be positive'),
  Address: z.string().max(200, 'Max 200 characters').optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  employee: Employee | null;
  onClose: () => void;
}

export function EmployeeFormModal({ open, employee, onClose }: Props) {
  const queryClient = useQueryClient();
  const isEdit = !!employee;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { Sex: true },
  });

  const sexValue = watch('Sex');

  useEffect(() => {
    if (open) {
      if (employee) {
        reset({
          Name: employee.Name,
          Birthdate: employee.Birthdate.split('T')[0],
          Sex: employee.Sex,
          NIK: employee.NIK,
          Salary: parseFloat(employee.Salary),
          Address: employee.Address ?? '',
        });
      } else {
        reset({ Name: '', Birthdate: '', Sex: true, NIK: '', Salary: 0, Address: '' });
      }
    }
  }, [open, employee, reset]);

  const createMutation = useMutation({
    mutationFn: (data: FormValues) =>
      employeeApi.create({ ...data, Salary: data.Salary }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormValues) =>
      employeeApi.update(employee!.ID, { Name: data.Name, Birthdate: data.Birthdate, Sex: data.Sex, Salary: data.Salary, Address: data.Address }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      onClose();
    },
  });

  function onSubmit(data: FormValues) {
    if (isEdit) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  }

  const apiError =
    (createMutation.error as { response?: { data?: { error?: string } } })?.response?.data?.error ??
    (updateMutation.error as { response?: { data?: { error?: string } } })?.response?.data?.error;

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="bg-blue-700 -mx-6 -mt-6 px-6 py-4 rounded-t-lg">
            <DialogTitle className="text-white text-lg">
              {isEdit ? 'Edit Employee Data' : 'Create Employee Data'}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {/* ID - auto generated */}
          <div className="grid grid-cols-3 items-center gap-4">
            <Label className="text-sm text-gray-500">ID</Label>
            <div className="col-span-2">
              <Input
                value={employee?.ID ?? '(Auto-generated)'}
                disabled
                className="bg-gray-100 text-gray-500"
              />
            </div>
          </div>

          {/* Nama */}
          <div className="grid grid-cols-3 items-start gap-4">
            <Label className="text-sm pt-2">Nama</Label>
            <div className="col-span-2">
              <Input {...register('Name')} placeholder="Nama karyawan" />
              {errors.Name && <p className="text-xs text-red-500 mt-1">{errors.Name.message}</p>}
            </div>
          </div>

          {/* Sex */}
          <div className="grid grid-cols-3 items-center gap-4">
            <Label className="text-sm">Sex</Label>
            <div className="col-span-2 flex gap-4">
              <label className="flex items-center gap-1 cursor-pointer text-sm">
                <input
                  type="radio"
                  checked={sexValue === true}
                  onChange={() => setValue('Sex', true)}
                  className="accent-blue-700"
                />
                Male
              </label>
              <label className="flex items-center gap-1 cursor-pointer text-sm">
                <input
                  type="radio"
                  checked={sexValue === false}
                  onChange={() => setValue('Sex', false)}
                  className="accent-blue-700"
                />
                Female
              </label>
            </div>
          </div>

          {/* NIK */}
          <div className="grid grid-cols-3 items-start gap-4">
            <Label className="text-sm pt-2">NIK</Label>
            <div className="col-span-2">
              <Input
                {...register('NIK')}
                placeholder="FIN001"
                disabled={isEdit}
                className={isEdit ? 'bg-gray-100' : ''}
              />
              {errors.NIK && <p className="text-xs text-red-500 mt-1">{errors.NIK.message}</p>}
            </div>
          </div>

          {/* Tanggal Lahir */}
          <div className="grid grid-cols-3 items-start gap-4">
            <Label className="text-sm pt-2">Tanggal Lahir</Label>
            <div className="col-span-2">
              <Input type="date" {...register('Birthdate')} />
              {errors.Birthdate && <p className="text-xs text-red-500 mt-1">{errors.Birthdate.message}</p>}
            </div>
          </div>

          {/* Gaji */}
          <div className="grid grid-cols-3 items-start gap-4">
            <Label className="text-sm pt-2">Gaji</Label>
            <div className="col-span-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Rp</span>
                <Input
                  type="number"
                  step="0.01"
                  {...register('Salary', { valueAsNumber: true })}
                  placeholder="10000000"
                />
              </div>
              {errors.Salary && <p className="text-xs text-red-500 mt-1">{errors.Salary.message}</p>}
            </div>
          </div>

          {/* Alamat */}
          <div className="grid grid-cols-3 items-start gap-4">
            <Label className="text-sm pt-2">Alamat</Label>
            <div className="col-span-2">
              <Textarea {...register('Address')} placeholder="Alamat lengkap" rows={3} />
              {errors.Address && <p className="text-xs text-red-500 mt-1">{errors.Address.message}</p>}
            </div>
          </div>

          {apiError && (
            <div className="bg-red-50 border border-red-200 rounded p-2 text-sm text-red-600">
              {apiError}
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-blue-700 hover:bg-blue-800 text-white">
              {isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
