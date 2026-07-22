import { useEffect, useMemo, useState } from "react";
import { FaCommentDots, FaPaperPlane, FaTimes, FaUserCircle } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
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

export default function FloatingChatWidget() {
  const dispatch = useDispatch();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [socketError, setSocketError] = useState("");

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { myBuddies, buddiesLoading } = useSelector((state) => state.buddy);
  const { activeBuddy, messages, isLoading } = useSelector(
    (state) => state.chat
  );

  const socket = useMemo(() => {
    if (!isAuthenticated) {
      return null;
    }

    return connectSocket();
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMyBuddies());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (!socket || myBuddies.length === 0) {
      return;
    }

    myBuddies.forEach((buddy) => {
      socket.emit("joinRoom", {
        buddyId: buddy._id,
      });
    });
  }, [myBuddies, socket]);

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
      const activeBuddyId = activeBuddy?._id?.toString();
      const senderId = message.sender?.toString();
      const receiverId = message.receiver?.toString();
      const belongsToActiveBuddy =
        activeBuddyId &&
        (senderId === activeBuddyId || receiverId === activeBuddyId);

      if (belongsToActiveBuddy) {
        dispatch(addMessage(message));
      }

      if (!isOpen || !belongsToActiveBuddy) {
        setUnreadCount((count) => count + 1);
      }
    };

    const handleMessagesSeen = ({ seenBy }) => {
      dispatch(markBuddyMessagesSeen(seenBy));
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("chatError", handleChatError);
    socket.on("receiveMessage", handleReceiveMessage);
    socket.on("messagesSeen", handleMessagesSeen);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("chatError", handleChatError);
      socket.off("receiveMessage", handleReceiveMessage);
      socket.off("messagesSeen", handleMessagesSeen);
    };
  }, [activeBuddy, dispatch, isOpen, socket]);

  useEffect(() => {
    if (!isOpen || !activeBuddy?._id || !user?._id) {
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
  }, [activeBuddy?._id, dispatch, isOpen, messages, user?._id]);

  if (!isAuthenticated || location.pathname === "/chat") {
    return null;
  }

  const handleOpen = () => {
    setIsOpen(true);
    setUnreadCount(0);
  };

  const handleSelectBuddy = (buddy) => {
    dispatch(setActiveBuddy(buddy));
    dispatch(fetchChatHistory(buddy._id));
    getSocket()?.emit("joinRoom", { buddyId: buddy._id });
    setUnreadCount(0);
  };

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

    setMessageText("");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="mb-4 flex h-[34rem] w-[46rem] max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl bg-white shadow-[0_20px_70px_rgb(0,0,0,0.25)]">
          <aside className="w-64 shrink-0 border-r border-[#EFE3D2] bg-[#FFF8EF]">
            <div className="flex items-center justify-between border-b border-[#EFE3D2] px-4 py-4">
              <div>
                <h2 className="font-bold text-[#1E1E1E]">Messages</h2>
                <p className="text-xs text-[#6F604D]">Your buddies</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full p-2 text-[#6F604D] hover:bg-[#FFF4CF]"
                aria-label="Close chat widget"
              >
                <FaTimes />
              </button>
            </div>

            <div className="h-[29rem] overflow-y-auto p-3">
              {buddiesLoading && (
                <p className="rounded-xl bg-white p-3 text-sm text-[#6F604D]">
                  Loading buddies...
                </p>
              )}

              {!buddiesLoading && myBuddies.length === 0 && (
                <p className="rounded-xl bg-white p-3 text-sm text-[#6F604D]">
                  No accepted buddies yet.
                </p>
              )}

              <div className="space-y-2">
                {myBuddies.map((buddy) => (
                  <button
                    key={buddy._id}
                    type="button"
                    onClick={() => handleSelectBuddy(buddy)}
                    className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                      activeBuddy?._id === buddy._id
                        ? "bg-[#FFD93D]"
                        : "bg-white hover:bg-[#FFF4CF]"
                    }`}
                  >
                    <FaUserCircle className="h-8 w-8 shrink-0 text-[#B72A05]" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold capitalize text-[#1E1E1E]">
                        {buddy.username || "FitBuddy user"}
                      </p>
                      <p className="truncate text-xs capitalize text-[#6F604D]">
                        {buddy.goal || buddy.city || "Buddy"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <section className="flex min-w-0 flex-1 flex-col">
            {!activeBuddy ? (
              <div className="flex flex-1 items-center justify-center p-8 text-center">
                <div>
                  <h3 className="text-2xl font-bold text-[#1E1E1E]">
                    Open a chat
                  </h3>
                  <p className="mt-2 text-sm text-[#6F604D]">
                    Pick a buddy to continue your conversation.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 border-b border-[#EFE3D2] px-5 py-4">
                  <FaUserCircle className="h-9 w-9 text-[#B72A05]" />
                  <div>
                    <h3 className="font-bold capitalize text-[#1E1E1E]">
                      {activeBuddy.username || "FitBuddy user"}
                    </h3>
                    <p className="text-xs text-[#6F604D]">
                      {activeBuddy.city || "Connected buddy"}
                    </p>
                  </div>
                </div>

                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#FFFDF5] p-5">
                  {isLoading && (
                    <p className="text-sm text-[#6F604D]">Loading chat...</p>
                  )}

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
                          key={
                            message._id ||
                            `${message.createdAt}-${message.content}`
                          }
                          className={`flex ${
                            mine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm ${
                              mine
                                ? "bg-[#B72A05] text-white"
                                : "bg-white text-[#1E1E1E]"
                            }`}
                          >
                            <p>{message.content}</p>
                            <p
                              className={`mt-1 text-[0.7rem] ${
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
                    onChange={(event) => setMessageText(event.target.value)}
                    placeholder="Message..."
                    className="h-11 flex-1 rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 text-sm outline-none focus:ring-2 focus:ring-[#FFD93D]"
                  />
                  <button
                    type="submit"
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B72A05] text-white transition hover:bg-[#9f2405]"
                    aria-label="Send message"
                  >
                    <FaPaperPlane />
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={handleOpen}
          className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#B72A05] text-white shadow-[0_12px_35px_rgb(183,42,5,0.45)] transition hover:scale-105"
          aria-label="Open messages"
        >
          <FaCommentDots className="h-7 w-7" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#FFD93D] px-1 text-xs font-bold text-[#B72A05]">
              {unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
