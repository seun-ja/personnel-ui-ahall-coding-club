"use client";

import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { getAppointments, updateAppointment } from "@/services/appointments";
import jwt, { Claims } from "@/services/jwt";
import { Appointment } from "@/types/appointments";
import AppointmentModal from "@/components/AppointmentModal";
import { useRouter } from "next/navigation";
import { useMemo, useEffect, useState } from "react";

function groupByDay(data: Appointment[]) {
  const groups: { [date: string]: Appointment[] } = {};

  data.forEach((appt: Appointment) => {
    const date = new Date(appt.date).toDateString();
    if (!groups[date]) groups[date] = [];
    groups[date].push(appt);
  });

  return Object.entries(groups).map(([date, items]) => ({
    date,
    items: (items as Appointment[]).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    ),
  }));
}

function formatTime(date: string | Date) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusColor(status: string) {
  switch (status) {
    case "pending":
      return "bg-green-100 text-green-700";
    case "ongoing":
      return "bg-blue-100 text-blue-700";
    case "completed":
      return "bg-gray-100 text-gray-600";
    case "cancelled":
      return "bg-red-100 text-red-600";
    case "noshow":
      return "bg-orange-100 text-orange-600";
    default:
      return "bg-gray-100";
  }
}

export default function DoctorDashboard() {
  const [claims, setClaims] = useState<Claims | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const grouped = useMemo(() => groupByDay(appointments), [appointments]);

  const stats = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      ongoing: appointments.filter((a) => a.status === "ongoing").length,
      completed: appointments.filter((a) => a.status === "completed").length,
    };
  }, [appointments]);

  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/");
      return;
    }

    try {
      const decoded = jwt(token);
      setClaims(decoded.claims);
    } catch {
      router.push("/");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!claims?.sub) return;

    getAppointments(claims.sub)
      .then((data) => setAppointments(data));
  }, [claims]);

  if (loading) {
    return <p className="p-6 text-gray-500">Loading...</p>;
  }

  // Map status to PascalCase for backend compatibility
  const statusMap: Record<string, string> = {
    pending: "Pending",
    ongoing: "OnGoing",
    completed: "Completed",
    cancelled: "Cancelled",
    noshow: "NoShow",
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Increased navbar spacing */}
        <div className="shadow-sm">
          <Navbar toggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        </div>

        <main className="flex-1 overflow-y-auto bg-[#F7F5F2] text-gray-900 px-8 py-8">
          {/* Floating Hamburger */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed bottom-8 left-8 z-40 hidden md:flex items-center justify-center w-14 h-14 bg-blue-500 text-white rounded-full shadow-xl hover:bg-emerald-800 hover:scale-110 transition-all"
          >
            ☰
          </button>

          {/* Header */}
          <div className="max-w-6xl mx-auto mb-10">
            <h1 className="text-3xl font-semibold">
              Welcome back, Dr. {claims?.firstName} 👋
            </h1>
            <p className="text-gray-500 mt-2">
              Here is your schedule for today
            </p>
          </div>

          {/* Stats */}
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
            <StatCard label="Total" value={stats.total} />
            <StatCard label="Pending" value={stats.pending} />
            <StatCard label="Ongoing" value={stats.ongoing} />
            <StatCard label="Completed" value={stats.completed} />
          </div>

          {/* Appointments */}
          <div className="max-w-6xl mx-auto space-y-8">
            {grouped.map((day) => (
              <div key={day.date}>
                <h2 className="text-lg font-semibold mb-3 text-gray-700">
                  {day.date}
                </h2>

                <div className="bg-white rounded-2xl shadow-sm divide-y">
                  {day.items.map((appt) => (
                    <div
                      key={appt.id}
                      className="grid grid-cols-[120px_1fr_140px_200px] items-center px-6 py-4 cursor-pointer hover:bg-blue-50 transition"
                      onClick={() => {
                        setSelectedAppointment(appt);
                        setModalOpen(true);
                      }}
                    >
                      {/* Time */}
                      <span className="font-medium text-gray-700">
                        {formatTime(appt.date)}
                      </span>

                      {/* Patient */}
                      <span className="text-gray-900">
                        {appt.patient_first_name}
                      </span>

                      {/* Status */}
                      <span
                        className={`text-sm px-3 py-1 rounded-full w-fit ${getStatusColor(
                          appt.status,
                        )}`}
                      >
                        {appt.status}
                      </span>

                      {/* Actions */}
                      <div className="flex gap-2 justify-end">
                        {/* Actions are now handled in modal */}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Appointment Modal */}
          <AppointmentModal
            open={modalOpen}
            appointment={selectedAppointment}
            onClose={() => setModalOpen(false)}
            loading={modalLoading}
            onSave={async ({ notes, status }) => {
              if (!selectedAppointment) return;
              setModalLoading(true);
              const mappedStatus = statusMap[status];
              try {
                // Determine event_type
                let event_type = "";
                const notesChanged = notes !== selectedAppointment.notes;
                const statusChanged = mappedStatus.toLowerCase() !== selectedAppointment.status;
                if (notesChanged && statusChanged) {
                  event_type = "NotesAndStatusUpdated";
                } else if (notesChanged) {
                  event_type = "NotesAdded";
                } else if (statusChanged) {
                  event_type = "StatusUpdated";
                }
                await updateAppointment(selectedAppointment.id, { notes, status: mappedStatus, event_type });
                setAppointments((prev) =>
                  prev.map((appt) =>
                    appt.id === selectedAppointment.id
                      ? { ...appt, status, notes }
                      : appt
                  )
                );
                setModalOpen(false);
              } catch (err) {
                alert("Failed to update appointment");
              } finally {
                setModalLoading(false);
              }
            }}
          />
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-semibold mt-1">{value}</p>
    </div>
  );
}
