import { Appointment } from "@/types/appointments";
import api from "./api";

export const getAppointments = async (
  doctor_id: string,
): Promise<Appointment[]> => {
  const res = await api.get<{ appointments: Appointment[] }>(
    `/dr/appointments/${doctor_id}`,
  );
  return res.data.appointments;
};

export const updateAppointment = async (
  appointmentId: string,
  data: { notes: string; status: string; event_type?: string },
): Promise<void> => {
  await api.patch(`/appointment/${appointmentId}`, data);
};
