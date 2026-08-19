import axios from 'axios';

const BASE = 'http://localhost:8000/api';

const api = axios.create({ baseURL: BASE });

export const getDashboard = () => api.get('/dashboard').then(r => r.data);
export const getCases = () => api.get('/cases/').then(r => r.data);
export const getCase = (id) => api.get(`/cases/${id}`).then(r => r.data);
export const getEntities = (caseId) => api.get(`/entities/${caseId}`).then(r => r.data);
export const getGraph = (caseId) => api.get(`/graph/${caseId}`).then(r => r.data);
export const getTimeline = (caseId, source) => api.get(`/timeline/${caseId}`, { params: { source } }).then(r => r.data);
export const runBridgeAnalysis = (caseId) => api.get(`/bridge/${caseId}/run`).then(r => r.data);
export const getBridgeEvidence = (caseId, bridgeId) => api.get(`/bridge/${caseId}/evidence/${bridgeId}`).then(r => r.data);
export const getLeads = (caseId, priority) => api.get(`/leads/${caseId}`, { params: { priority } }).then(r => r.data);
export const getEvidence = (caseId, source) => api.get(`/evidence/${caseId}`, { params: { source } }).then(r => r.data);
export const getReport = (caseId) => api.get(`/reports/${caseId}`).then(r => r.data);

export default api;
