import axios from 'axios';

function resolveApiBaseUrl(url) {
  if (!url) return '';
  let normalized = url.trim().replace(/\/+$/, '');
  if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
    if (normalized.startsWith('localhost') || normalized.startsWith('127.0.0.1')) {
      normalized = `http://${normalized}`;
    } else if (!normalized.includes('.')) {
      normalized = `https://${normalized}.onrender.com`;
    } else {
      normalized = `https://${normalized}`;
    }
  }
  return normalized;
}

export function getApiBaseUrl() {
  const envUrl = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_URL || '');
  if (envUrl) {
    return envUrl;
  }

  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      if (host.endsWith('.onrender.com')) {
        const backendHost = host.includes('-frontend')
          ? host.replace('-frontend', '-backend')
          : 'erpnext-ai-meeting-backend.onrender.com';
        return `https://${backendHost}`;
      }
      return 'https://erpnext-ai-meeting-backend.onrender.com';
    }
  }

  return 'http://localhost:8000';
}

export const API_BASE_URL = getApiBaseUrl();

const apiClient = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  return config;
});

export const getProjects = async () => {
  const res = await apiClient.get('/api/projects');
  return res.data.projects;
};

export const getMeetings = async () => {
  const res = await apiClient.get('/api/meetings');
  return res.data;
};

export const getMeetingById = async (meetingId) => {
  const res = await apiClient.get(`/api/meetings/${meetingId}`);
  return res.data;
};

export const updateMeeting = async (meetingId, updateData) => {
  const res = await apiClient.put(`/api/meetings/${meetingId}`, updateData);
  return res.data;
};

export const createMeeting = async (meetingData) => {
  const res = await apiClient.post('/api/meetings', meetingData);
  return res.data;
};

export const addParticipantToMeeting = async (meetingId, email, name = '') => {
  const res = await apiClient.post(`/api/meetings/${meetingId}/invite`, { email, name });
  return res.data.meeting;
};

export const removeParticipantFromMeeting = async (meetingId, email) => {
  const res = await apiClient.delete(`/api/meetings/${meetingId}/invite/${encodeURIComponent(email)}`);
  return res.data.meeting;
};

export const addTranscriptLine = async (meetingId, line) => {
  const res = await apiClient.post(`/api/meetings/${meetingId}/transcript`, line);
  return res.data;
};

export const addBulkTranscript = async (meetingId, payload) => {
  const res = await apiClient.post(`/api/meetings/${meetingId}/transcript-bulk`, payload);
  return res.data;
};

export const extractAITasks = async (transcript, project, projectName, attendees = []) => {
  const res = await apiClient.post('/api/ai/extract-tasks', {
    transcript,
    project,
    projectName,
    attendees,
  });
  return res.data.tasks;
};

export const getERPConfig = async () => {
  const res = await apiClient.get('/api/erpnext/config');
  return res.data;
};

export const saveERPConfig = async (config) => {
  const res = await apiClient.post('/api/erpnext/config', config);
  return res.data;
};

export const testERPConnection = async (config) => {
  const res = await apiClient.post('/api/erpnext/test-connection', config);
  return res.data;
};

export const syncTaskToERPNext = async (task) => {
  const res = await apiClient.post('/api/erpnext/sync-task', task);
  return res.data;
};

export const getSyncedTasks = async () => {
  const res = await apiClient.get('/api/erpnext/synced-tasks');
  return res.data;
};
