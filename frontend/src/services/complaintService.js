import api from './api';

export const complaintService = {
  submitComplaint: async (data, file) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => formData.append(key, data[key]));
    if (file) formData.append('file', file);
    
    const res = await api.post('/complaint', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  getMyComplaints: async () => {
    const res = await api.get('/complaint/mine');
    return res.data;
  },

  // Admin: all complaints with optional filters
  getAllComplaints: async (filters = {}) => {
    const res = await api.get('/complaint', { params: filters });
    return res.data;
  },

  // Staff: department queue (own dept + General)
  getStaffComplaints: async () => {
    const res = await api.get('/complaint/assigned');
    return res.data;
  },

  updateStatus: async (id, status, file) => {
    const formData = new FormData();
    formData.append('status', status);
    if (file) formData.append('file', file);
    
    const res = await api.patch(`/complaint/${id}/status`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  // Admin: assign dept and/or specific staff
  assignComplaint: async (id, payload) => {
    const res = await api.patch(`/complaint/${id}/assign`, payload);
    return res.data;
  },

  getAnalytics: async () => {
    const res = await api.get('/complaint/analytics');
    return res.data;
  },

  deleteComplaint: async (id) => {
    await api.delete(`/complaint/${id}`);
  },

  // Admin: get all staff list for assignment dropdown
  getAllStaff: async () => {
    const res = await api.get('/admin/staff');
    return res.data;
  },

  // Admin: get all users
  getAllUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data;
  },

  // Admin: create user
  createUser: async (data) => {
    const res = await api.post('/admin/users', data);
    return res.data;
  },

  // Admin: change role
  changeRole: async (id, role) => {
    const res = await api.patch(`/admin/users/${id}/role`, { role });
    return res.data;
  },

  // Admin: change department
  changeDepartment: async (id, department) => {
    const res = await api.patch(`/admin/users/${id}/department`, { department });
    return res.data;
  },

  // Admin: delete user
  deleteUser: async (id) => {
    await api.delete(`/admin/users/${id}`);
  },
};
