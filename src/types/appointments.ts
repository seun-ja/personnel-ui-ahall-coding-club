export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  doctor_first_name: string;
  patient_first_name: string;
  date: string;
  status: Status;
  notes: string;
}

export enum Status {
  Pending = "pending",
  OnGoing = "ongoing",
  Cancelled = "cancelled",
  NoShow = "noshow",
  Completed = "completed",
}
