import api from "./api";

const findBuddies = async (params = {}) => {
  const response = await api.get("/buddy/find", { params });
  return response.data;
};

const sendBuddyRequest = async (userId) => {
  const response = await api.post(`/buddy/request/${userId}`);
  return response.data;
};

const getMyBuddies = async () => {
  const response = await api.get("/buddy/list");
  return response.data;
};

const getPendingRequests = async () => {
  const response = await api.get("/buddy/pending");
  return response.data;
};

const respondToRequest = async (buddyId, status) => {
  const response = await api.put(`/buddy/respond/${buddyId}`, { status });
  return response.data;
};

const buddyService = {
  findBuddies,
  sendBuddyRequest,
  getMyBuddies,
  getPendingRequests,
  respondToRequest,
};

export default buddyService;
