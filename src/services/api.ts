
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';
// const API_BASE_URL = 'https://logistics-management-1-0eul.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth token if needed
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
export const distributionCenterApi = {
  getAll: () => api.get('/distribution-centers'), // Adjust endpoint as needed
};
// Product API calls
export const productApi = {
  
  // getAllProducts: () => api.get('/products'),
    getAllProducts: () => api.get('/api/inventory'), // <-- change this line

  getProductById: (id: string) => api.get(`/products/${id}`),
  createProduct: (product: any) => api.post('/store/inventory', product),
  updateProduct: (id: string, product: any) => api.put(`/products/${id}`, product),
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
  trackProduct: (barcode: string) => api.get(`/products/track/${barcode}`),
};

// Inventory API calls
export const inventoryApi = {
  getAllInventory: () => api.get('/api/inventory'),
  getInventoryById: (id: string) => api.get(`/api/inventory/${id}`),
  updateStock: (id: string, quantity: number) => api.patch(`/api/inventory/${id}/stock`, { quantity }),
  getLowStockItems: () => api.get('/api/inventory/low-stock'),
  getExpiringItems: () => api.get('/api/inventory/expiring'),
  bulkUploadCsv: (formData: FormData) => api.post('/api/upload/csv', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
}),
  //  moveProduct: (data: { product_id: string; from_location: string; to_location: string; quantity: number }) =>
  //   api.post('/api/move', [data]), // expects an array for bulk move, or just data for single

  moveProduct: (data: { product_id: string; from_location: string; to_location: string; quantity: number; customer_id: string; driver_id: string }) =>
  api.post('/api/move', data),
  
     createInventory: (data: { product_id: string; location_id: string; quantity: number }) =>
    api.post('/store/inventory', data),
  };

// Feedback API calls
export const feedbackApi = {
  getAllFeedback: () => api.get('/feedback'),
  createFeedback: (feedback: any) => api.post('/feedback', feedback),
  getFeedbackByProduct: (productId: string) => api.get(`/feedback/product/${productId}`),
  getFeedbackStats: () => api.get('/feedback/stats'),
};

// Analytics API calls
export const analyticsApi = {
  getDashboardMetrics: () => api.get('/analytics/dashboard'),
  getProductMovement: () => api.get('/analytics/movement'),
  getExpiryAlerts: () => api.get('/analytics/expiry-alerts'),
  getDefectTracing: () => api.get('/analytics/defects'),
};

// User/Auth API calls
// ...existing imports and code...
export const authApi = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/auth/login', credentials),
  signup: (data: { username: string; email: string; password: string; role: string }) =>
    api.post('/auth/signup', data),
  getProfile: () => api.get('/auth/profile'),
  logout: () => api.post('/auth/logout'),
};
export default api;
