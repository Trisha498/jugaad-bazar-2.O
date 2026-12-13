
import React, { useState } from "react";
import "./MessageSellerButton.css";
import { useNavigate } from "react-router-dom";
import { MessageCircle, LoaderCircle } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function MessageSellerButton({
  sellerId,
  productId,
  className = "",
  children,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const currentUserId = user?._id || user?.id;

  const handleMessageSeller = async () => {
    setError("");

    if (!user) {
      navigate("/login");
      return;
    }

    if (!sellerId) {
      setError("Seller information is unavailable.");
      return;
    }

    if (sellerId.toString() === currentUserId?.toString()) {
      setError("You cannot message yourself.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/chat/conversations", {
        userId: sellerId,
      });

      const conversationId = response.data.conversation?._id;

      if (!conversationId) {
        throw new Error("Unable to open this conversation.");
      }

      navigate(`/chat?conversationId=${conversationId}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start a conversation."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`message-seller-wrapper ${className}`}>
      <button
        type="button"
        className="message-seller-button"
        onClick={handleMessageSeller}
        disabled={loading}
      >
        {loading ? (
          <LoaderCircle className="message-seller-spinner" size={17} />
        ) : (
          <MessageCircle size={17} />
        )}

        {children || (loading ? "Opening chat..." : "Message Seller")}
      </button>

      {error && (
        <p className="message-seller-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default MessageSellerButton;
