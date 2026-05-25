import 'dotenv/config';
import { db } from './index.js';
import { employee } from './schema.js';
import pool from './pool.js';

const now = new Date();
const prefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;

const employees = [
  { name: 'Budi Santoso',       nik: 'FIN001', sex: true,  birthdate: '1990-03-15', salary: '8500000',  address: 'Jl. Sudirman No. 12, Jakarta' },
  { name: 'Siti Rahayu',        nik: 'FIN002', sex: false, birthdate: '1992-07-22', salary: '7200000',  address: 'Jl. Gatot Subroto No. 5, Jakarta' },
  { name: 'Ahmad Fauzi',        nik: 'FIN003', sex: true,  birthdate: '1988-11-08', salary: '12000000', address: 'Jl. Thamrin No. 88, Jakarta' },
  { name: 'Dewi Kusuma',        nik: 'FIN004', sex: false, birthdate: '1995-01-30', salary: '6500000',  address: 'Jl. Kebon Jeruk No. 3, Jakarta' },
  { name: 'Rudi Hermawan',      nik: 'FIN005', sex: true,  birthdate: '1987-06-18', salary: '15000000', address: 'Jl. Rasuna Said No. 20, Jakarta' },
  { name: 'Rina Wulandari',     nik: 'FIN006', sex: false, birthdate: '1993-09-11', salary: '9000000',  address: 'Jl. Hayam Wuruk No. 45, Jakarta' },
  { name: 'Hendra Wijaya',      nik: 'FIN007', sex: true,  birthdate: '1991-04-25', salary: '11000000', address: 'Jl. Mangga Dua No. 7, Jakarta' },
  { name: 'Yuni Astuti',        nik: 'FIN008', sex: false, birthdate: '1994-12-03', salary: '7800000',  address: 'Jl. Pluit Raya No. 14, Jakarta' },
  { name: 'Teguh Prasetyo',     nik: 'FIN009', sex: true,  birthdate: '1986-08-14', salary: '18000000', address: 'Jl. Ciputat Raya No. 33, Tangerang' },
  { name: 'Maya Sari',          nik: 'FIN010', sex: false, birthdate: '1996-02-27', salary: '5500000',  address: 'Jl. Daan Mogot No. 9, Jakarta' },
  { name: 'Fajar Nugroho',      nik: 'FIN011', sex: true,  birthdate: '1989-05-19', salary: '13500000', address: 'Jl. Puri Indah No. 2, Jakarta' },
  { name: 'Lestari Ningrum',    nik: 'FIN012', sex: false, birthdate: '1997-10-07', salary: '6000000',  address: 'Jl. Kelapa Gading No. 77, Jakarta' },
  { name: 'Agus Setiawan',      nik: 'FIN013', sex: true,  birthdate: '1984-01-23', salary: '20000000', address: 'Jl. Boulevard Raya No. 1, Jakarta' },
  { name: 'Fitri Handayani',    nik: 'FIN014', sex: false, birthdate: '1998-06-15', salary: '5800000',  address: 'Jl. Bekasi Timur No. 55, Bekasi' },
  { name: 'Doni Kurniawan',     nik: 'FIN015', sex: true,  birthdate: '1990-11-29', salary: '10500000', address: 'Jl. Cibinong No. 18, Bogor' },
  { name: 'Nurul Hidayah',      nik: 'FIN016', sex: false, birthdate: '1993-03-08', salary: '8200000',  address: 'Jl. Margonda Raya No. 40, Depok' },
  { name: 'Eko Susanto',        nik: 'FIN017', sex: true,  birthdate: '1985-07-17', salary: '16000000', address: 'Jl. Pahlawan No. 6, Bandung' },
  { name: 'Indah Permatasari',  nik: 'FIN018', sex: false, birthdate: '1999-09-04', salary: '5200000',  address: 'Jl. Asia Afrika No. 22, Bandung' },
  { name: 'Wahyu Hidayat',      nik: 'FIN019', sex: true,  birthdate: '1992-12-21', salary: '9500000',  address: 'Jl. Braga No. 11, Bandung' },
  { name: 'Sri Wahyuni',        nik: 'FIN020', sex: false, birthdate: '1991-08-06', salary: '7500000',  address: 'Jl. Diponegoro No. 30, Surabaya' },
];

const values = employees.map((e, i) => ({
  ID: `${prefix}${String(i + 1).padStart(5, '0')}`,
  Name: e.name,
  Birthdate: e.birthdate,
  Sex: e.sex,
  Address: e.address,
  Salary: e.salary,
  NIK: e.nik,
  EntryDate: now,
}));

await db.insert(employee).values(values).onConflictDoNothing();
console.log(`Seeded ${values.length} employees.`);
await pool.end();
