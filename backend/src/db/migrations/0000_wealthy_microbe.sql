CREATE TABLE "employee" (
	"ID" varchar(11) PRIMARY KEY NOT NULL,
	"Name" varchar(30) NOT NULL,
	"Birthdate" date NOT NULL,
	"Sex" boolean NOT NULL,
	"Address" varchar(200),
	"Salary" numeric(12, 4) NOT NULL,
	"NIK" varchar(10) NOT NULL,
	"EntryDate" timestamp,
	"UpdateDate" timestamp,
	CONSTRAINT "employee_NIK_unique" UNIQUE("NIK")
);
--> statement-breakpoint
CREATE INDEX "idx_employee_name" ON "employee" USING btree ("Name");--> statement-breakpoint
CREATE INDEX "idx_employee_birthdate" ON "employee" USING btree ("Birthdate");--> statement-breakpoint
CREATE INDEX "idx_employee_sex" ON "employee" USING btree ("Sex");--> statement-breakpoint
CREATE INDEX "idx_employee_salary" ON "employee" USING btree ("Salary");