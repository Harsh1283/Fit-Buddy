import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import chatService from "../../services/chatService";

export const fetchChatHistory = createAsyncThunk(
  "chat/fetchChatHistory",
  async (buddyId, { rejectWithValue }) => {
    try {
      const response = await chatService.getChatHistory(buddyId);
      return {
        buddyId,
        messages: response.data.messages,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch chat history"
      );
    }
  }
);

export const markMessagesAsSeen = createAsyncThunk(
  "chat/markMessagesAsSeen",
  async (buddyId, { rejectWithValue }) => {
    try {
      await chatService.markAsSeen(buddyId);
      return buddyId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to mark messages as seen"
      );
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    activeBuddy: null,
    messages: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    setActiveBuddy: (state, action) => {
      state.activeBuddy = action.payload;
      state.messages = [];
      state.error = null;
    },
    addMessage: (state, action) => {
      const message = action.payload;
      const alreadyExists = state.messages.some(
        (existingMessage) => existingMessage._id === message._id
      );

      if (alreadyExists) {
        state.messages = state.messages.map((existingMessage) =>
          existingMessage._id === message._id
            ? {
                ...existingMessage,
                ...message,
              }
            : existingMessage
        );
        return;
      }

      const activeBuddyId = state.activeBuddy?._id?.toString();

      if (!activeBuddyId) {
        return;
      }

      const senderId = message.sender?.toString();
      const receiverId = message.receiver?.toString();

      if (senderId === activeBuddyId || receiverId === activeBuddyId) {
        state.messages.push(message);
      }
    },
    markBuddyMessagesSeen: (state, action) => {
      const seenBy = action.payload?.toString();

      if (!seenBy) {
        return;
      }

      state.messages = state.messages.map((message) => {
        const receiverId = message.receiver?.toString();

        if (receiverId === seenBy) {
          return {
            ...message,
            isRead: true,
          };
        }

        return message;
      });
    },
    clearChat: (state) => {
      state.activeBuddy = null;
      state.messages = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChatHistory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChatHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages = action.payload.messages || [];
      })
      .addCase(fetchChatHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(markMessagesAsSeen.fulfilled, (state, action) => {
        const buddyId = action.payload?.toString();

        state.messages = state.messages.map((message) => {
          const senderId = message.sender?.toString();

          if (senderId === buddyId) {
            return {
              ...message,
              isRead: true,
            };
          }

          return message;
        });
      });
  },
});

export const { setActiveBuddy, addMessage, markBuddyMessagesSeen, clearChat } =
  chatSlice.actions;
export default chatSlice.reducer;
