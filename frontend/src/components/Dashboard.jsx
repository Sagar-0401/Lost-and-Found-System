import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard({ token, handleLogout }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    itemName: '', description: '', type: 'Lost', location: '', date: '', contactInfo: ''
  });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [authUserId, setAuthUserId] = useState(null);

  const axiosInstance = axios.create({
    baseURL: '/api',
    headers: { Authorization: `Bearer ${token}` }
  });

  // Decode JWT to get user ID if possible (fallback for frontend UI)
  useEffect(() => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setAuthUserId(payload.id);
    } catch(e) {}
  }, [token]);

  const fetchItems = async () => {
    try {
      const res = await axiosInstance.get('/items');
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search) {
      return fetchItems();
    }
    try {
      const res = await axiosInstance.get(`/items/search?name=${search}`);
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axiosInstance.put(`/items/${editId}`, formData);
        setEditId(null);
      } else {
        await axiosInstance.post('/items', formData);
      }
      setFormData({ itemName: '', description: '', type: 'Lost', location: '', date: '', contactInfo: '' });
      fetchItems();
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving item');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setFormData({
      itemName: item.itemName,
      description: item.description,
      type: item.type,
      location: item.location,
      date: item.date.split('T')[0],
      contactInfo: item.contactInfo
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axiosInstance.delete(`/items/${id}`);
        fetchItems();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting item');
      }
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <h2 className="text-primary">Lost & Found Dashboard</h2>
        <button onClick={handleLogout} className="btn btn-outline-danger">Logout</button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        <div className="col-md-4 mb-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title fw-bold">{editId ? 'Update Item' : 'Report Item'}</h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-2">
                  <label className="form-label small mb-0">Item Name</label>
                  <input type="text" name="itemName" className="form-control" required value={formData.itemName} onChange={handleChange} />
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-0">Description</label>
                  <textarea name="description" className="form-control" required value={formData.description} onChange={handleChange}></textarea>
                </div>
                <div className="mb-2">
                   <label className="form-label small mb-0">Type (Lost / Found)</label>
                  <select name="type" className="form-select" value={formData.type} onChange={handleChange}>
                    <option value="Lost">Lost</option>
                    <option value="Found">Found</option>
                  </select>
                </div>
                <div className="mb-2">
                   <label className="form-label small mb-0">Location</label>
                  <input type="text" name="location" className="form-control" required value={formData.location} onChange={handleChange} />
                </div>
                <div className="mb-2">
                   <label className="form-label small mb-0">Date</label>
                  <input type="date" name="date" className="form-control" required value={formData.date} onChange={handleChange} />
                </div>
                <div className="mb-3">
                   <label className="form-label small mb-0">Contact Info</label>
                  <input type="text" name="contactInfo" className="form-control" required value={formData.contactInfo} onChange={handleChange} />
                </div>
                <button type="submit" className={`btn w-100 ${editId ? 'btn-warning' : 'btn-primary'}`}>
                  {editId ? 'Update Item' : 'Submit Item'}
                </button>
                {editId && <button type="button" className="btn btn-secondary w-100 mt-2" onClick={() => { setEditId(null); setFormData({ itemName: '', description: '', type: 'Lost', location: '', date: '', contactInfo: '' }); }}>Cancel</button>}
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <form className="d-flex mb-4" onSubmit={handleSearch}>
            <input type="text" className="form-control me-2" placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <button type="submit" className="btn btn-outline-primary">Search</button>
            <button type="button" className="btn btn-outline-secondary ms-2" onClick={() => { setSearch(''); fetchItems(); }}>Clear</button>
          </form>

          <div className="row">
            {items.length === 0 ? <p className="text-muted">No items found.</p> : items.map(item => (
              <div key={item._id} className="col-lg-6 mb-3">
                <div className={`card shadow-sm h-100 border-${item.type === 'Lost' ? 'danger' : 'success'}`}>
                  <div className="card-header bg-transparent d-flex justify-content-between align-items-center">
                    <span className={`badge bg-${item.type === 'Lost' ? 'danger' : 'success'}`}>{item.type}</span>
                    <small className="text-muted">{new Date(item.date).toLocaleDateString()}</small>
                  </div>
                  <div className="card-body">
                    <h5 className="card-title text-capitalize fw-bold">{item.itemName}</h5>
                    <p className="card-text small mb-1"><strong>Location:</strong> {item.location}</p>
                    <p className="card-text small mb-1"><strong>Description:</strong> {item.description}</p>
                    <p className="card-text small mb-3"><strong>Contact:</strong> {item.contactInfo}</p>
                    <p className="card-text"><small className="text-muted fst-italic">Reported by: {item.createdBy?.name || 'Unknown'}</small></p>
                  </div>
                  {(authUserId === item.createdBy?._id || authUserId === item.createdBy) && (
                    <div className="card-footer bg-transparent d-flex justify-content-between">
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => handleEdit(item)}>Edit</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item._id)}>Delete</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
