import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

// Request interceptor to automatically add authorization tokens and volunteer headers
API.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem("adminToken");
    const volunteerToken = localStorage.getItem("volunteerToken");

    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (volunteerToken) {
      config.headers.Authorization = `Bearer ${volunteerToken}`;
    }

    // Volunteer info (for fallback/backward compatibility if needed)
    const volunteerEmail = localStorage.getItem("volunteerEmail");
    const volunteerPhone = localStorage.getItem("volunteerPhone");
    if (volunteerEmail) {
      config.headers["x-volunteer-email"] = volunteerEmail;
    }
    if (volunteerPhone) {
      config.headers["x-volunteer-phone"] = volunteerPhone;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle session expiration or database errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;
      if (status === 401 || status === 403) {
        // Handle token expiration
        if (localStorage.getItem("adminToken")) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("adminUser");
          window.location.href = "/login?expired=true";
        } else if (localStorage.getItem("volunteerToken")) {
          localStorage.removeItem("volunteerToken");
          localStorage.removeItem("volunteerUser");
          localStorage.removeItem("volunteerPhone");
          localStorage.removeItem("volunteerEmail");
          localStorage.removeItem("volunteerName");
          localStorage.removeItem("volunteerApproved");
          window.location.href = "/login?expired=true";
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (username, password) => {
    const res = await API.post("/admin/login", { username, password });
    if (res.data.token) {
      localStorage.setItem("adminToken", res.data.token);
      localStorage.setItem("adminUser", JSON.stringify(res.data.admin));
    }
    return res.data;
  },
  logout: () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
  },
  getCurrentUser: () => {
    const user = localStorage.getItem("adminUser");
    return user ? JSON.parse(user) : null;
  },
  getStats: async () => {
    const res = await API.get("/admin/dashboard/stats");
    return res.data;
  },
};

export const villageService = {
  getAll: async (search = "") => {
    const res = await API.get("/villages", { params: { search } });
    return res.data;
  },
  getById: async (id) => {
    const res = await API.get(`/villages/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await API.post("/villages", data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await API.put(`/villages/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await API.delete(`/villages/${id}`);
    return res.data;
  },
  getPublicStats: async () => {
    const res = await API.get("/villages/stats/public");
    return res.data;
  },
};

export const locationService = {
  getApproved: async (params = {}) => {
    const res = await API.get("/locations", { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await API.get(`/locations/${id}`);
    return res.data;
  },
  getAllAdmin: async () => {
    const res = await API.get("/locations/all");
    return res.data;
  },
  checkDuplicate: async (latitude, longitude, villageId) => {
    const res = await API.get("/locations/check-duplicate", {
      params: { latitude, longitude, village_id: villageId },
    });
    return res.data;
  },
  submit: async (formData) => {
    const res = await API.post("/locations", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },
  update: async (id, data) => {
    const res = await API.put(`/locations/${id}`, data);
    return res.data;
  },
  updateStatus: async (id, action) => {
    const res = await API.put(`/locations/${id}/status`, { action });
    return res.data;
  },
  delete: async (id) => {
    const res = await API.delete(`/locations/${id}`);
    return res.data;
  },
};

export const permissionService = {
  request: async (data) => {
    const res = await API.post("/permissions/request", data);
    return res.data;
  },
  checkStatus: async (phone) => {
    const res = await API.post("/permissions/check-status", { phone });
    return res.data;
  },
  login: async (email, password) => {
    const res = await API.post("/permissions/login", { email, password });
    if (res.data.token) {
      localStorage.setItem("volunteerToken", res.data.token);
      localStorage.setItem("volunteerUser", JSON.stringify(res.data.user));
      // Sync legacy localStorage keys for backward compatibility
      localStorage.setItem("volunteerPhone", res.data.user.phone);
      localStorage.setItem("volunteerEmail", res.data.user.email);
      localStorage.setItem("volunteerName", res.data.user.name);
      localStorage.setItem("volunteerApproved", "true");
    }
    return res.data;
  },
  logout: () => {
    localStorage.removeItem("volunteerToken");
    localStorage.removeItem("volunteerUser");
    localStorage.removeItem("volunteerPhone");
    localStorage.removeItem("volunteerEmail");
    localStorage.removeItem("volunteerName");
    localStorage.removeItem("volunteerApproved");
  },
  getCurrentVolunteer: async () => {
    const res = await API.get("/permissions/me");
    if (res.data.user) {
      localStorage.setItem("volunteerUser", JSON.stringify(res.data.user));
      localStorage.setItem("volunteerPhone", res.data.user.phone);
      localStorage.setItem("volunteerEmail", res.data.user.email);
      localStorage.setItem("volunteerName", res.data.user.name);
      localStorage.setItem("volunteerApproved", "true");
    }
    return res.data;
  },
  getSavedVolunteer: () => {
    const user = localStorage.getItem("volunteerUser");
    return user ? JSON.parse(user) : null;
  },
  getAllAdmin: async () => {
    const res = await API.get("/permissions");
    return res.data;
  },
  updateStatus: async (id, status) => {
    const res = await API.put(`/permissions/${id}/status`, { status });
    return res.data;
  },
  searchVolunteers: async (name) => {
    const res = await API.get("/permissions/search", { params: { name } });
    return res.data;
  },
  getVolunteerProfileWithLocations: async (id) => {
    const res = await API.get(`/permissions/volunteer/${id}`);
    return res.data;
  },
};

export default API;
