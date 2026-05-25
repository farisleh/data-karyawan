export interface Employee {
  ID: string;
  Name: string;
  Birthdate: string; // ISO date
  Sex: boolean; // true = Male
  Address: string | null;
  Salary: string; // numeric from postgres comes as string
  NIK: string;
  EntryDate: string | null;
  UpdateDate: string | null;
}

export interface EmployeeListResponse {
  data: Employee[];
  total: number;
  page: number;
  limit: number;
}

export interface EmployeeFormData {
  Name: string;
  Birthdate: string;
  Sex: boolean;
  Address?: string;
  Salary: number;
  NIK: string;
}
