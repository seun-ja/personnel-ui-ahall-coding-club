import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Appointment, Status } from "@/types/appointments";

interface AppointmentModalProps {
  open: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  onSave: (data: { notes: string; status: Status }) => void;
  loading?: boolean;
}

const statusOptions = [
  Status.Pending,
  Status.OnGoing,
  Status.Completed,
  Status.Cancelled,
  Status.NoShow,
];

export default function AppointmentModal({
  open,
  onClose,
  appointment,
  onSave,
  loading = false,
}: AppointmentModalProps) {
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<Status>(appointment?.status || Status.Pending);

  React.useEffect(() => {
    setNotes("");
    setStatus(appointment?.status || Status.Pending);
  }, [appointment]);

  return (
    <AnimatePresence>
      {open && appointment && (
        <motion.div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl relative"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-blue-500">
                Appointment Details
              </h3>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition absolute top-4 right-4"
              >
                ✕
              </button>
            </div>
            <div className="mb-6">
              <label className="block text-base font-semibold text-gray-700 mb-2">Patient</label>
              <div className="text-gray-900 font-medium text-lg mb-4">{appointment.patient_first_name}</div>
              <label className="block text-base font-semibold text-gray-700 mb-2">Notes</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-4 min-h-[180px] text-base focus:outline-none focus:ring-2 focus:ring-blue-400 mb-6 resize-vertical"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add detailed notes about the appointment, diagnosis, treatment, or next steps..."
                required
              />
              <label className="block text-base font-semibold text-gray-700 mb-2">Status</label>
              <select
                className="w-full border border-gray-300 rounded-lg p-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
              >
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-4 mt-2">
              <button
                className="px-5 py-2.5 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 text-base font-medium"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="px-6 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 text-base font-semibold shadow"
                onClick={() => onSave({ notes, status })}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
