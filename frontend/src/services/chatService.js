import api from "./api";

const getChatHistory = async (buddyId, page = 1, limit = 50) => {
  const response = await api.get(
    `/chat/history/${buddyId}?page=${page}&limit=${limit}`
  );
  return response.data;
};

const markAsSeen = async (buddyId) => {
  const response = await api.put(`/chat/seen/${buddyId}`);
  return response.data;
};

const getUnreadCount = async () => {
  const response = await api.get("/chat/unread-count");
  return response.data;
};

const chatService = {
  getChatHistory,
  markAsSeen,
  getUnreadCount,
};

export default chatService;
