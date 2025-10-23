import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Transactions() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    title: "",
    category: "",
    type: "deposit",
    price: "",
    date: new Date().toISOString,
  });
  const [editingId, setEditingId] = useState(null);

  const API_URL = "http://localhost:5000/api/transactions";

  // Fetch transactions
  useEffect(() => {
    if (!token) return;
    axios
      .get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setTransactions(res.data))
      .catch((err) => console.error(err));
  }, [token]);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Add or update transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        // update
        const res = await axios.put(
          `${API_URL}/${editingId}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setTransactions(
          transactions.map((t) => (t._id === editingId ? res.data : t))
        );
        setEditingId(null);
      } else {
        // create
        const res = await axios.post(API_URL, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTransactions([res.data, ...transactions]);
      }

      setForm({ title: "", category: "", type: "deposit", price: "", date: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save transaction");
    }
  };

  // Edit
  const handleEdit = (t) => {
    setEditingId(t._id);
    setForm({
      title: t.title,
      category: t.category,
      type: t.type,
      price: t.price,
      date: t.date ? t.date.slice(0, 10) : "",
    });
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(transactions.filter((t) => t._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete transaction");
    }
  };

  return (
    <div className="transactions-page">
      <h2>💸 Transactions</h2>

      {/* Transaction Form */}
      <form onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <input
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={handleChange}
          required
        />
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="deposit">Deposit</option>
          <option value="cost">Cost</option>
        </select>
        <input
          name="price"
          type="number"
          placeholder="Amount"
          value={form.price}
          onChange={handleChange}
          required
        />
        <input
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
        />
        <button type="submit">{editingId ? "Update" : "Add"} Transaction</button>
      </form>

      {/* Transactions List */}
      <ul>
        {transactions.map((t) => (
          <li key={t._id}>
            <strong>{t.title}</strong> — {t.category} — {t.type} — ${t.price}
            <br />
            <small>{new Date(t.date).toLocaleDateString()}</small>
            <div>
              <button onClick={() => handleEdit(t)}>Edit</button>
              <button onClick={() => handleDelete(t._id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
