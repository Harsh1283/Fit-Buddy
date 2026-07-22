import { useEffect, useMemo, useState } from "react";
import { FaPaperPlane, FaUserCircle } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../../components/common/Navbar";
import { fetchMyBuddies } from "../../redux/slices/buddySlice";
import {
  addMessage,
  fetchChatHistory,
  markBuddyMessagesSeen,
  markMessagesAsSeen,
  setActiveBuddy,
} from "../../redux/slices/chatSlice";
import { connectSocket, getSocket } from "../../socket/socket";

const formatMessageTime = (date) =>
  new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

export default function ChatScreen() {
  const dispatch = useDispatch();
  const [messageText, setMessageText] = useState("");
  const [typingUserId, setTypingUserId] = useState(null);
  const [socketError, setSocketError] = useState("");

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { myBuddies, buddiesLoading, buddiesError } = useSelector(
    (state) => state.buddy
  );
  const { activeBuddy, messages, isLoading, error } = useSelector(
    (state) => state.chat
  );

  const socket = useMemo(() => {
    if (!isAuthenticated) {
      return null;
    }

    return connectSocket();
  }, [isAuthenticated]);

  useEffect(() => {
    dispatch(fetchMyBuddies());
  }, [dispatch]);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleConnect = () => {
      setSocketError("");
    };

    const handleConnectError = (error) => {
      setSocketError(error.message || "Socket connection failed");
    };

    const handleChatError = (error) => {
      setSocketError(error.message || "Chat error");
    };

    const handleReceiveMessage = (message) => {
      dispatch(addMessage(message));
    };

    const handleMessagesSeen = ({ seenBy }) => {
      dispatch(markBuddyMessagesSeen(seenBy));
    };

    const handleTyping = ({ userId }) => {
      setTypingUserId(userId);
    };

    const handleStopTyping = () => {
      setTypingUserId(null);
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("chatError", handleChatError);
    socket.on("receiveMessage", handleReceiveMessage);
    socket.on("messagesSeen", handleMessagesSeen);
    socket.on("userTyping", handleTyping);
    socket.on("userStopTyping", handleStopTyping);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("chatError", handleChatError);
      socket.off("receiveMessage", handleReceiveMessage);
      socket.off("messagesSeen", handleMessagesSeen);
      socket.off("userTyping", handleTyping);
      socket.off("userStopTyping", handleStopTyping);
    };
  }, [dispatch, socket]);

  const handleSelectBuddy = (buddy) => {
    dispatch(setActiveBuddy(buddy));
    dispatch(fetchChatHistory(buddy._id));

    getSocket()?.emit("joinRoom", {
      buddyId: buddy._id,
    });
  };

  useEffect(() => {
    if (!activeBuddy?._id || !user?._id) {
      return;
    }

    const hasUnreadIncoming = messages.some(
      (message) =>
        message.sender?.toString() === activeBuddy._id &&
        message.receiver?.toString() === user._id &&
        !message.isRead
    );

    if (!hasUnreadIncoming) {
      return;
    }

    dispatch(markMessagesAsSeen(activeBuddy._id)).then((result) => {
      if (markMessagesAsSeen.fulfilled.match(result)) {
        getSocket()?.emit("messagesSeen", { buddyId: activeBuddy._id });
      }
    });
  }, [activeBuddy?._id, dispatch, messages, user?._id]);

  const handleSendMessage = (event) => {
    event.preventDefault();

    if (!messageText.trim() || !activeBuddy) {
      return;
    }

    const liveSocket = getSocket();

    if (!liveSocket?.connected) {
      setSocketError("Socket is not connected. Refresh and try again.");
      return;
    }

    liveSocket.timeout(5000).emit("sendMessage", {
      receiverId: activeBuddy._id,
      content: messageText.trim(),
    }, (error, response) => {
      if (error) {
        setSocketError("Message send timed out.");
        return;
      }

      if (!response?.success) {
        setSocketError(response?.message || "Message failed.");
        return;
      }

      dispatch(addMessage(response.message));
    });

    getSocket()?.emit("stopTyping", {
      receiverId: activeBuddy._id,
    });

    setMessageText("");
  };

  const handleTyping = (event) => {
    setMessageText(event.target.value);

    if (!activeBuddy) {
      return;
    }

    getSocket()?.emit("typing", {
      receiverId: activeBuddy._id,
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      <Navbar />

      <main className="grid h-[calc(100vh-5rem)] grid-cols-1 gap-6 p-6 lg:grid-cols-[22rem_1fr]">
        <aside className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          <div className="border-b border-[#EFE3D2] px-6 py-5">
            <h1 className="text-2xl font-bold text-[#1E1E1E]">Chats</h1>
            <p className="mt-1 text-sm text-[#6F604D]">
              Message your accepted buddies.
            </p>
          </div>

          <div className="max-h-[calc(100vh-12rem)] overflow-y-auto p-4">
            {buddiesLoading && (
              <p className="p-4 text-[#6F604D]">Loading buddies...</p>
            )}

            {buddiesError && <p className="p-4 text-red-600">{buddiesError}</p>}

            {!buddiesLoading && myBuddies.length === 0 && (
              <p className="rounded-xl bg-[#FFF8EF] p-4 text-sm text-[#6F604D]">
                No accepted buddies yet. Accept or send a buddy request first.
              </p>
            )}

            <div className="space-y-3">
              {myBuddies.map((buddy) => (
                <button
                  key={buddy._id}
                  type="button"
                  onClick={() => handleSelectBuddy(buddy)}
                  className={`flex w-full items-center gap-3 rounded-xl p-4 text-left transition ${
                    activeBuddy?._id === buddy._id
                      ? "bg-[#FFD93D]"
                      : "bg-[#FFF8EF] hover:bg-[#FFF4CF]"
                  }`}
                >
                  <FaUserCircle className="h-9 w-9 shrink-0 text-[#B72A05]" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold capitalize text-[#1E1E1E]">
                      {buddy.username || "FitBuddy user"}
                    </p>
                    <p className="truncate text-sm capitalize text-[#6F604D]">
                      {buddy.goal || buddy.city || "Workout buddy"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="flex overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          {!activeBuddy ? (
            <div className="flex flex-1 items-center justify-center p-8 text-center">
              <div>
                <h2 className="text-3xl font-bold text-[#1E1E1E]">
                  Pick a buddy
                </h2>
                <p className="mt-2 text-[#6F604D]">
                  Select an accepted buddy to start chatting.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center gap-3 border-b border-[#EFE3D2] px-6 py-5">
                <FaUserCircle className="h-10 w-10 text-[#B72A05]" />
                <div>
                  <h2 className="text-xl font-bold capitalize text-[#1E1E1E]">
                    {activeBuddy.username || "FitBuddy user"}
                  </h2>
                  <p className="text-sm text-[#6F604D]">
                    {typingUserId === activeBuddy._id
                      ? "Typing..."
                      : activeBuddy.city || "Online when connected"}
                  </p>
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#FFFDF5] p-6">
                {isLoading && <p className="text-[#6F604D]">Loading chat...</p>}
                {error && <p className="text-red-600">{error}</p>}
                {socketError && (
                  <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {socketError}
                  </p>
                )}

                {!isLoading &&
                  messages.map((message) => {
                    const mine = message.sender?.toString() === user?._id;

                    return (
                      <div
                        key={message._id || `${message.createdAt}-${message.content}`}
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                            mine
                              ? "bg-[#B72A05] text-white"
                              : "bg-white text-[#1E1E1E]"
                          }`}
                        >
                          <p>{message.content}</p>
                          <p
                            className={`mt-1 text-xs ${
                              mine ? "text-white/75" : "text-[#8A7B68]"
                            }`}
                          >
                            {formatMessageTime(message.createdAt)}
                            {mine && (
                              <span className="ml-2">
                                {message.isRead ? "Seen" : "Sent"}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="flex gap-3 border-t border-[#EFE3D2] p-4"
              >
                <input
                  type="text"
                  value={messageText}
                  onChange={handleTyping}
                  placeholder="Type a message..."
                  className="h-12 flex-1 rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                />
                <button
                  type="submit"
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B72A05] text-white transition hover:bg-[#9f2405]"
                  aria-label="Send message"
                >
                  <FaPaperPlane />
                </button>
              </form>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
