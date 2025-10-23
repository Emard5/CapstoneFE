// frontend/src/pages/home.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    deposits: 0,
    costs: 0,
    balance: 0,
  });

  const api = axios.create({
    baseURL: "http://localhost:5000/api/transactions",
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get("/");
      setTransactions(res.data);
      calculateSummary(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const calculateSummary = (data) => {
    const deposits = data
      .filter((t) => t.type === "deposit")
      .reduce((sum, t) => sum + t.price, 0);

    const costs = data
      .filter((t) => t.type === "cost")
      .reduce((sum, t) => sum + t.price, 0);

    setSummary({
      deposits,
      costs,
      balance: deposits - costs,
    });
  };

  return (
    <div style={{ maxWidth: 800, margin: "auto", padding: 20 }}>
      <h2>Dashboard</h2>

      <div style={{ display: "flex", justifyContent: "space-around", marginBottom: 20 }}>
        <div style={{ background: "#e0ffe0", padding: 20, borderRadius: 10 }}>
          <h3>Deposits</h3>
          <p>${summary.deposits.toFixed(2)}</p>
        </div>
        <div style={{ background: "#ffe0e0", padding: 20, borderRadius: 10 }}>
          <h3>Costs</h3>
          <p>${summary.costs.toFixed(2)}</p>
        </div>
        <div style={{ background: "#e0f0ff", padding: 20, borderRadius: 10 }}>
          <h3>Balance</h3>
          <p>${summary.balance.toFixed(2)}</p>
        </div>
      </div>

      <h3>Recent Transactions</h3>
      {transactions.length === 0 ? (
        <p>No transactions yet.</p>
      ) : (
        <table border="1" cellPadding="8" width="100%">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {transactions.slice(0, 5).map((t) => (
              <tr key={t._id}>
                <td>{t.title}</td>
                <td>{t.category}</td>
                <td>{t.type}</td>
                <td>${t.price.toFixed(2)}</td>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
