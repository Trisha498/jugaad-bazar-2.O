
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

import {
  Search,
  Send,
  MessageCircle,
  ArrowLeft,
  MoreVertical,
  LoaderCircle,
  CheckCheck,
} from "lucide-react";

import api from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";
import "./Chat.css";

const normalizeId = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    if (value._id) return normalizeId(value._id);
    if (value.id) return normalizeId(value.id);
    if (value.$oid) return String(value.$oid);
    return "";
  }

  return String(value).trim();
};

const getCurrentUserId = (user) =>
  normalizeId(user?._id || user?.id || user?.userId);

const getSenderId = (message) =>
  normalizeId(message?.sender);

const getOtherParticipant = (conversation, currentUserId) => {
  return conversation?.participants?.find(
    (participant) =>
      normalizeId(participant) !== currentUserId
  );
};

const formatTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (date) => {
  if (!date) return "";

  const value = new Date(date);

  if (value.toDateString() === new Date().toDateString()) {
    return formatTime(date);
  }

  return value.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
};

function Chat() {
  const { user } = useAuth();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const currentUserId = getCurrentUserId(user);

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [search, setSearch] = useState("");

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [error, setError] = useState("");
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const activeConversationRef = useRef(null);
  const socketConnectedRef = useRef(false);

  const loadConversations = useCallback(async () => {
    try {
      setLoadingConversations(true);

      const response = await api.get("/chat/conversations");

      setConversations(response.data.conversations || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load conversations."
      );
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;

    try {
      setLoadingMessages(true);

      const response = await api.get(
        `/chat/${conversationId}/messages`
      );

      if (
        normalizeId(activeConversationRef.current?._id) !==
        normalizeId(conversationId)
      ) {
        return;
      }

      setMessages(response.data.messages || []);

      await api.patch(`/chat/${conversationId}/read`);

      setConversations((previous) =>
        previous.map((conversation) =>
          normalizeId(conversation._id) === normalizeId(conversationId)
            ? { ...conversation, unreadCount: 0 }
            : conversation
        )
      );

      if (socketConnectedRef.current) {
        socket.emit("mark_read", normalizeId(conversationId));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load messages."
      );
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const selectConversation = useCallback(
    (conversation) => {
      if (!conversation?._id) return;

      const previousId = activeConversationRef.current?._id;

      if (
        previousId &&
        normalizeId(previousId) !== normalizeId(conversation._id) &&
        socketConnectedRef.current
      ) {
        socket.emit("leave_conversation", normalizeId(previousId));
      }

      activeConversationRef.current = conversation;

      setActiveConversation(conversation);
      setMessages([]);
      setMessageText("");
      setError("");
      setMobileChatOpen(true);

      loadMessages(conversation._id);

      if (socketConnectedRef.current) {
        socket.emit("join_conversation", normalizeId(conversation._id));
      }
    },
    [loadMessages]
  );

  const startConversation = useCallback(
    async (userId) => {
      if (!userId || normalizeId(userId) === currentUserId) return;

      try {
        const response = await api.post("/chat/conversations", {
          userId: normalizeId(userId),
        });

        const conversation = response.data.conversation;

        if (!conversation?._id) {
          throw new Error("Conversation could not be created.");
        }

        setConversations((previous) => [
          conversation,
          ...previous.filter(
            (item) =>
              normalizeId(item._id) !== normalizeId(conversation._id)
          ),
        ]);

        selectConversation(conversation);
        navigate("/chat", { replace: true });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to start conversation."
        );
      }
    },
    [currentUserId, navigate, selectConversation]
  );

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    const conversationId = searchParams.get("conversationId");
    const userId = searchParams.get("userId");

    if (!currentUserId) return;

    if (conversationId) {
      if (loadingConversations) return;

      const conversation = conversations.find(
        (item) =>
          normalizeId(item._id) === normalizeId(conversationId)
      );

      if (
        conversation &&
        normalizeId(activeConversationRef.current?._id) !==
          normalizeId(conversation._id)
      ) {
        selectConversation(conversation);
      }

      return;
    }

    if (userId) {
      startConversation(userId);
    }
  }, [
    searchParams,
    currentUserId,
    loadingConversations,
    conversations,
    selectConversation,
    startConversation,
  ]);

  useEffect(() => {
    if (!currentUserId) return;

    const onConnect = () => {
      socketConnectedRef.current = true;
      setSocketConnected(true);

      const conversationId =
        activeConversationRef.current?._id;

      if (conversationId) {
        socket.emit("join_conversation", normalizeId(conversationId));
      }
    };

    const onDisconnect = () => {
      socketConnectedRef.current = false;
      setSocketConnected(false);
    };

    const onConnectError = () => {
      socketConnectedRef.current = false;
      setSocketConnected(false);
      setError("Chat connection failed. Please retry.");
    };

    const onNewMessage = (message) => {
      const conversationId = normalizeId(message.conversation);
      const activeId = normalizeId(
        activeConversationRef.current?._id
      );

      if (conversationId === activeId) {
        setMessages((previous) => {
          const exists = previous.some(
            (item) =>
              normalizeId(item._id) === normalizeId(message._id)
          );

          if (exists) return previous;

          return [...previous, message];
        });

        if (getSenderId(message) !== currentUserId) {
          api
            .patch(`/chat/${conversationId}/read`)
            .then(() => {
              socket.emit("mark_read", conversationId);
            })
            .catch(() => {});
        }
      }

      loadConversations();
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("new_message", onNewMessage);

    if (!socket.connected) {
      socket.connect();
    } else {
      onConnect();
    }

    return () => {
      const conversationId =
        activeConversationRef.current?._id;

      if (conversationId && socket.connected) {
        socket.emit("leave_conversation", normalizeId(conversationId));
      }

      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("new_message", onNewMessage);

      socketConnectedRef.current = false;
      socket.disconnect();
    };
  }, [currentUserId, loadConversations]);

  useEffect(() => {
    if (socketConnected && activeConversation?._id) {
      socket.emit(
        "join_conversation",
        normalizeId(activeConversation._id)
      );
    }
  }, [socketConnected, activeConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const handleSendMessage = (event) => {
    event.preventDefault();

    const text = messageText.trim();
    const conversationId = normalizeId(activeConversation?._id);

    if (!text || !conversationId || sending) return;

    if (!socket.connected) {
      setError("Chat is disconnected. Please wait and retry.");
      return;
    }

    setSending(true);
    setError("");

    socket.emit(
      "send_message",
      { conversationId, text },
      (response) => {
        setSending(false);

        if (!response?.success) {
          setError(response?.message || "Message sending failed.");
          return;
        }

        setMessageText("");
      }
    );
  };

  const filteredConversations = conversations.filter(
    (conversation) => {
      const other = getOtherParticipant(
        conversation,
        currentUserId
      );

      return (
        other?.name?.toLowerCase().includes(search.toLowerCase()) ||
        other?.college?.toLowerCase().includes(search.toLowerCase())
      );
    }
  );

  const otherParticipant = getOtherParticipant(
    activeConversation,
    currentUserId
  );

  return (
    <div className="chat-page">
      <div className="chat-container">
        <aside
          className={`chat-sidebar ${
            mobileChatOpen ? "chat-sidebar-hidden" : ""
          }`}
        >
          <div className="chat-sidebar-header">
            <div>
              <span className="chat-eyebrow">YOUR MESSAGES</span>
              <h1>Inbox</h1>
              <p>Connect with your campus community.</p>
            </div>

            <div className="chat-header-icon">
              <MessageCircle size={22} />
            </div>
          </div>

          <div className="chat-search">
            <Search size={18} />
            <input
              placeholder="Search conversations..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="chat-list-heading">
            <span>ALL MESSAGES</span>
            <span>{conversations.length}</span>
          </div>

          <div className="conversation-list">
            {loadingConversations ? (
              <div className="chat-loading">
                <LoaderCircle className="spin" size={24} />
                <span>Loading conversations...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="chat-empty-list">
                <div className="chat-empty-icon">
                  <MessageCircle size={25} />
                </div>
                <h3>No conversations yet</h3>
                <p>
                  Start chatting with students from the marketplace.
                </p>
                <button
                  className="chat-browse-button"
                  onClick={() => navigate("/marketplace")}
                >
                  Explore marketplace
                </button>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const other = getOtherParticipant(
                  conversation,
                  currentUserId
                );

                return (
                  <button
                    type="button"
                    key={conversation._id}
                    className={`conversation-item ${
                      normalizeId(activeConversation?._id) ===
                      normalizeId(conversation._id)
                        ? "conversation-active"
                        : ""
                    }`}
                    onClick={() => selectConversation(conversation)}
                  >
                    <div className="conversation-avatar">
                      {other?.avatar ? (
                        <img src={other.avatar} alt={other.name} />
                      ) : (
                        <span>
                          {other?.name?.charAt(0).toUpperCase() || "S"}
                        </span>
                      )}
                    </div>

                    <div className="conversation-info">
                      <div className="conversation-top">
                        <h3>{other?.name || "Student"}</h3>
                        <time>
                          {formatDate(conversation.lastMessageAt)}
                        </time>
                      </div>

                      <div className="conversation-bottom">
                        <p>
                          {conversation.lastMessage ||
                            "Start a conversation"}
                        </p>

                        {conversation.unreadCount > 0 && (
                          <span className="unread-badge">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>

                      <span className="conversation-college">
                        {other?.college || "Student"}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <main
          className={`chat-main ${
            mobileChatOpen ? "chat-main-visible" : ""
          }`}
        >
          {activeConversation && otherParticipant ? (
            <>
              <header className="chat-conversation-header">
                <button
                  className="chat-back-button"
                  onClick={() => setMobileChatOpen(false)}
                  aria-label="Back"
                >
                  <ArrowLeft size={21} />
                </button>

                <div className="chat-person-avatar">
                  {otherParticipant.avatar ? (
                    <img
                      src={otherParticipant.avatar}
                      alt={otherParticipant.name}
                    />
                  ) : (
                    <span>
                      {otherParticipant.name?.charAt(0).toUpperCase() ||
                        "S"}
                    </span>
                  )}
                </div>

                <div className="chat-person-info">
                  <h2>{otherParticipant.name}</h2>
                  <p>
                    {otherParticipant.college || "Jugaad Bazar student"}
                  </p>
                </div>

                <div className="chat-header-actions">
                  <span
                    className={`chat-connection-status ${
                      socketConnected ? "connected" : ""
                    }`}
                  >
                    <span />
                    {socketConnected ? "Connected" : "Connecting"}
                  </span>

                  <button className="chat-more-button" type="button">
                    <MoreVertical size={21} />
                  </button>
                </div>
              </header>

              {error && (
                <div className="chat-error">
                  <span>{error}</span>
                  <button onClick={() => setError("")}>Dismiss</button>
                </div>
              )}

              <div className="chat-messages">
                <div className="chat-date-divider">
                  <span>MESSAGES</span>
                </div>

                {loadingMessages ? (
                  <div className="chat-loading">
                    <LoaderCircle className="spin" size={25} />
                    <span>Loading messages...</span>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="chat-first-message">
                    <div className="chat-first-avatar">
                      <MessageCircle size={30} />
                    </div>
                    <h3>Say hello! 👋</h3>
                    <p>
                      Start a conversation with {otherParticipant.name}.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const senderId = getSenderId(message);

                    const isMine =
  Boolean(currentUserId) &&
  Boolean(senderId) &&
  senderId === currentUserId;
                    return (
                      <div
                        key={message._id}
                        className={`message-row ${
                          isMine ? "message-mine" : "message-theirs"
                        }`}
                        data-sender-id={senderId}
                        data-current-user-id={currentUserId}
                      >
                        {!isMine && (
                          <div className="message-avatar">
                            {message.sender?.avatar ? (
                              <img
                                src={message.sender.avatar}
                                alt={message.sender.name}
                              />
                            ) : (
                              <span>
                                {message.sender?.name
                                  ?.charAt(0)
                                  .toUpperCase() || "S"}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="message-content">
                          <div className="message-bubble">
                            {message.text}
                          </div>

                          <div className="message-meta">
                            <time>{formatTime(message.createdAt)}</time>

                            {isMine && (
                              <CheckCheck
                                size={14}
                                className="message-read-icon"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>

              <form
                className="chat-composer"
                onSubmit={handleSendMessage}
              >
                <div className="chat-input-wrapper">
                  <input
                    type="text"
                    placeholder="Write a message..."
                    value={messageText}
                    onChange={(event) =>
                      setMessageText(event.target.value)
                    }
                    maxLength={3000}
                    disabled={!socketConnected}
                  />

                  <span className="chat-character-count">
                    {messageText.length}/3000
                  </span>
                </div>

                <button
                  type="submit"
                  className="chat-send-button"
                  disabled={
                    !messageText.trim() ||
                    sending ||
                    !socketConnected
                  }
                  aria-label="Send message"
                >
                  {sending ? (
                    <LoaderCircle className="spin" size={20} />
                  ) : (
                    <Send size={19} />
                  )}
                </button>
              </form>

              <div className="chat-safety-note">
                <span>🔒</span>
                Keep your transactions safe. Never share passwords or OTPs.
              </div>
            </>
          ) : (
            <div className="chat-welcome">
              <div className="chat-welcome-art">
                <div className="welcome-bubble bubble-one">
                  <MessageCircle size={24} />
                </div>

                <div className="welcome-bubble bubble-two">
                  <Send size={20} />
                </div>

                <div className="welcome-main-icon">
                  <MessageCircle size={48} />
                </div>
              </div>

              <span className="chat-eyebrow">
                YOUR CAMPUS COMMUNITY
              </span>

              <h2>Good conversations start here.</h2>

              <p>
                Connect with students, ask questions, discuss products,
                and make campus trading easier.
              </p>

              <button
                className="chat-welcome-button"
                onClick={() => navigate("/marketplace")}
              >
                Explore marketplace
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Chat;
