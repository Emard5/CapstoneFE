import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Approvals() {
  const { token } = useAuth();
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch pending approvals
  const fetchApprovals = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/approvals/pending", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApprovals(res.data);
    } catch (err) {
      console.error("Error fetching approvals:", err);
      alert("Failed to load approvals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  // 🔹 Approve or Reject
  const handleAction = async (id, action) => {
    try {
      await axios.put(
        `http://localhost:5000/api/approvals/${id}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Transaction ${action}ed`);
      fetchApprovals(); // Refresh list
    } catch (err) {
      alert("Action failed");
      console.error(err);
    }
  };

  if (loading) return <p>Loading approvals...</p>;
  if (approvals.length === 0) return <p>No pending approvals 🎉</p>;

  return (
    <div className="approvals">
      <h2>Pending Approvals</h2>
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Requested By</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {approvals.map((a) => (
            <tr key={a._id}>
              <td>{a.transaction?.title || "Untitled"}</td>
              <td>{a.requestedBy?.email || "Unknown"}</td>
              <td>{a.status}</td>
              <td>
                <button onClick={() => handleAction(a._id, "approve")}>✅ Approve</button>
                <button onClick={() => handleAction(a._id, "reject")}>❌ Reject</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
