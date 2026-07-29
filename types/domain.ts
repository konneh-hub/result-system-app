export type User = {
  id: string;
  name?: string;
  email?: string;
  roleId: string;
};

export type Role = {
  id: string;
  name: string;
  permissions: string[];
};

export type Course = {
  id: string;
  code: string;
  title: string;
  creditUnits: number;
  programmeId: string;
  semesterId: string;
};

export type Result = {
  id: string;
  studentId: string;
  courseId: string;
  score: number;
  grade: string;
  status: string;
};
