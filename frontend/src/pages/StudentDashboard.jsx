import React, { useEffect, useState } from "react";
import api from "../api";

export default function StudentDashboard({ user }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchRequests = async () => {
    try {
      const res = await api.get("/api/classes/my-requests");
      setRequests(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestClass = async () => {
    try {
      await api.post("/api/classes/request", { status: "new" });
      setSuccessMessage(
        "Class request submitted. Please wait for a teacher to propose a time."
      );
      fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit class request."
      );
    }
  };

  const handleConfirmTime = async (id) => {
    try {
      await api.post(`/api/classes/${id}/confirm`);
      setSuccessMessage("Class time confirmed! Booking is complete.");
      fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to confirm class time."
      );
    }
  };

  const activeStatuses = ["new", "proposed", "confirmed"];
  const hasActiveRequest = requests.some((r) => activeStatuses.includes(r.status));

  useEffect(() => {
    fetchRequests();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4EBD9] py-10 px-4 font-['Lora']">
        <div className="text-center">
          <p className="text-[#3E2723]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4EBD9] py-10 px-4 font-['Lora']">
      <h1 className="font-['Cinzel'] text-3xl text-[#3E2723] mb-6">
        My Dashboard
      </h1>

      {error && (
        <div className="text-red-600 mb-4 px-4 py-3 bg-red-50 rounded-lg">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="text-green-600 mb-4 px-4 py-3 bg-green-50 rounded-lg">
          {successMessage}
        </div>
      )}

      {requests.length > 0 && (
        <div className="space-y-4">
          {requests.map((r) => (
            <div
              key={r.id}
              className="bg-[#FDFBF7] border border-[#E0C8A8] rounded-lg p-6 shadow-sm mb-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-[#3E2723] font-semibold">
                    Class Request #{r.id}
                  </span>

                  {r.status === "new" && (
                    <span className="inline-block bg-[#F4EBD9] text-[#3E2723] border border-[#E0C8A8] rounded-full px-3 py-1 text-xs font-['Cinzel']">
                      Waiting for teacher
                    </span>
                  )}

                  {r.status === "proposed" && r.proposed_time && (
                    <span className="text-[#3E2723] font-semibold">
                      Proposed: {new Date(r.proposed_time).toLocaleString()}
                    </span>
                  )}

                  {r.status === "confirmed" && (
                    <div className="text-[#3E2723]">
                      <span className="inline-block bg-[#2E7D32] text-white rounded-full px-3 py-1 text-xs font-['Cinzel']">
                        Class Confirmed!
                      </span>
                      <span className="ml-2 text-[#6B5A4A]">
                        Confirmed: {new Date(r.proposed_time).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                {r.status === "proposed" && (
                  <button
                    onClick={() => handleConfirmTime(r.id)}
                    className="bg-[#7B241C] hover:bg-[#D4AF37] text-white px-4 py-2 rounded-md font-['Cinzel']"
                  >
                    Confirm Time
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!requests.length ? (
        <div className="text-center">
          <p className="text-[#3E2723]">No class requests yet.</p>
          <button
            onClick={handleRequestClass}
            className="bg-[#7B241C] hover:bg-[#D4AF37] text-white px-6 py-3 rounded-md font-['Cinzel'] mt-4"
          >
            Request a Class
          </button>
        </div>
      ) : hasActiveRequest ? (
        <div className="text-center text-[#3E2723]">
          You already have an active class request. Please wait for the teacher.
        </div>
      ) : null}
    </div>
  );
}
