import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Clock, Inbox, MessageCircle, Send } from "lucide-react";
import { getMessages, markMessageAsRead, replyToMessage } from "../../../api/services";
import { useAuth } from "../../../context/AuthContext";

const ACCENT = "#C51F5D";

function timeAgo(dateStr) {
  const date = new Date(dateStr);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function InboxTab() {
  const { user } = useAuth();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeThread, setActiveThread] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    getMessages()
      .then((data) => setThreads(data.messages || []))
      .catch((err) => console.error("Failed to fetch messages", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.replies?.length, activeThread]);

  function openThread(thread) {
    setActiveThread(thread);
    setReplyText("");

    if (thread.status !== "read") {
      markMessageAsRead(thread.id).catch(() => {});
      setThreads((prev) =>
        prev.map((t) => (t.id === thread.id ? { ...t, status: "read" } : t))
      );
    }
  }

  function closeThread() {
    setActiveThread(null);
    setReplyText("");
  }

  async function handleReply(e) {
    e.preventDefault();
    if (!replyText.trim() || sending) return;

    setSending(true);
    try {
      const data = await replyToMessage(activeThread.id, replyText.trim());
      const newReply = data.reply;

      setActiveThread((prev) => ({
        ...prev,
        replies: [...(prev.replies || []), newReply],
      }));
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, replies: [...(t.replies || []), newReply] }
            : t
        )
      );
      setReplyText("");
    } catch (err) {
      console.error("Failed to send reply", err);
    } finally {
      setSending(false);
    }
  }

  const unreadCount = threads.filter((t) => t.status !== "read").length;
  const userName = user?.first_name || user?.name || "You";

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div
          className="animate-spin rounded-full h-8 w-8 border-b-2"
          style={{ borderColor: ACCENT }}
        />
      </div>
    );
  }

  /* ── Thread detail view ─────────────────────────────────────── */
  if (activeThread) {
    const allMessages = [
      { ...activeThread, sent_by: "admin", _isRoot: true },
      ...(activeThread.replies || []),
    ];

    return (
      <div className="flex flex-col h-[600px]">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={closeThread}
            className="flex items-center gap-1.5 text-sm font-semibold transition"
            style={{ color: ACCENT }}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <span style={{ color: "rgba(36,52,71,0.2)" }}>|</span>
          <span
            className="text-sm font-bold truncate"
            style={{ color: "#141D26" }}
          >
            {activeThread.subject}
          </span>
        </div>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto space-y-4 pr-1"
          style={{ scrollbarWidth: "thin" }}
        >
          {allMessages.map((msg, idx) => {
            const isUser = msg.sent_by === "user";
            const senderName = isUser
              ? userName
              : msg.admin?.first_name
                ? `${msg.admin.first_name} ${msg.admin.last_name || ""}`.trim()
                : msg.admin?.name || "Admin";

            return (
              <div
                key={msg.id ?? idx}
                className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}
              >
                {/* Avatar */}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                  style={
                    isUser
                      ? { background: "rgba(36,52,71,0.08)", color: "#243447" }
                      : { background: ACCENT, color: "#fff" }
                  }
                >
                  {senderName.charAt(0).toUpperCase()}
                </div>

                {/* Bubble */}
                <div className={`max-w-[72%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
                  <p
                    className={`text-[11px] mb-1 font-semibold ${isUser ? "text-right" : ""}`}
                    style={{ color: "rgba(36,52,71,0.45)" }}
                  >
                    {senderName} · {timeAgo(msg.created_at)}
                  </p>
                  <div
                    className="px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                    style={
                      isUser
                        ? {
                            background: `${ACCENT}14`,
                            border: `1px solid ${ACCENT}25`,
                            color: "#141D26",
                            borderRadius: "18px 18px 4px 18px",
                          }
                        : {
                            background: "rgba(36,52,71,0.05)",
                            border: "1px solid rgba(36,52,71,0.08)",
                            color: "#243447",
                            borderRadius: "18px 18px 18px 4px",
                          }
                    }
                  >
                    {msg.message_body}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Reply input */}
        <form
          onSubmit={handleReply}
          className="mt-4 flex items-end gap-3"
        >
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleReply(e);
              }
            }}
            rows={2}
            placeholder="Write a reply… (Enter to send, Shift+Enter for new line)"
            className="flex-1 resize-none text-sm rounded-2xl px-4 py-3 focus:outline-none transition"
            style={{
              background: "rgba(36,52,71,0.04)",
              border: "1.5px solid rgba(36,52,71,0.1)",
              color: "#141D26",
            }}
            onFocus={(e) =>
              (e.target.style.border = `1.5px solid ${ACCENT}60`)
            }
            onBlur={(e) =>
              (e.target.style.border = "1.5px solid rgba(36,52,71,0.1)")
            }
          />
          <button
            type="submit"
            disabled={!replyText.trim() || sending}
            className="shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center transition"
            style={{
              background:
                !replyText.trim() || sending
                  ? "rgba(36,52,71,0.08)"
                  : ACCENT,
              color: !replyText.trim() || sending ? "rgba(36,52,71,0.3)" : "#fff",
            }}
          >
            {sending ? (
              <div
                className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
              />
            ) : (
              <Send size={16} />
            )}
          </button>
        </form>
      </div>
    );
  }

  /* ── Conversation list view ─────────────────────────────────── */
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-2xl font-bold" style={{ color: "#141D26" }}>
            Messages
          </h2>
          {unreadCount > 0 && (
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
              style={{ background: ACCENT }}
            >
              {unreadCount} new
            </span>
          )}
        </div>
        <p className="text-sm" style={{ color: "#243447", opacity: 0.55 }}>
          Direct conversations with the administration
        </p>
      </div>

      {/* Unread banner */}
      {unreadCount > 0 && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-2xl mb-6 text-sm font-semibold"
          style={{
            background: `${ACCENT}12`,
            border: `1px solid ${ACCENT}30`,
            color: ACCENT,
          }}
        >
          <div
            className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse"
            style={{ background: ACCENT }}
          />
          You have {unreadCount} unread message{unreadCount > 1 ? "s" : ""}.
        </div>
      )}

      {/* Empty state */}
      {threads.length === 0 ? (
        <div
          className="text-center py-16 px-4 border-2 border-dashed rounded-[24px]"
          style={{ borderColor: "rgba(36,52,71,0.1)" }}
        >
          <div className="w-16 h-16 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <Inbox size={28} style={{ color: "rgba(36,52,71,0.3)" }} />
          </div>
          <h3 className="text-lg font-bold" style={{ color: "#243447" }}>
            No Messages Yet
          </h3>
          <p
            className="text-sm mt-1 max-w-sm mx-auto"
            style={{ color: "#243447", opacity: 0.5 }}
          >
            When you receive direct communication from the platform
            administrators, it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {threads.map((thread) => {
            const isUnread = thread.status !== "read";
            const replyCount = (thread.replies || []).length;
            const lastMsg = replyCount > 0
              ? thread.replies[replyCount - 1]
              : thread;
            const lastIsUser = lastMsg?.sent_by === "user";
            const preview = lastMsg?.message_body || "";

            return (
              <button
                key={thread.id}
                onClick={() => openThread(thread)}
                className="w-full text-left rounded-[20px] px-5 py-4 flex items-start gap-4 transition-all"
                style={{
                  background: isUnread
                    ? `${ACCENT}08`
                    : "rgba(36,52,71,0.03)",
                  border: isUnread
                    ? `1px solid ${ACCENT}25`
                    : "1px solid rgba(36,52,71,0.06)",
                }}
              >
                {/* Icon */}
                <div className="shrink-0 mt-0.5 relative">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      background: isUnread ? `${ACCENT}18` : "rgba(36,52,71,0.06)",
                    }}
                  >
                    <MessageCircle
                      size={17}
                      style={{ color: isUnread ? ACCENT : "rgba(36,52,71,0.4)" }}
                    />
                  </div>
                  {isUnread && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white"
                      style={{ background: ACCENT }}
                    />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-0.5">
                    <h4
                      className={`text-sm truncate ${isUnread ? "font-extrabold" : "font-bold"}`}
                      style={{ color: "#141D26" }}
                    >
                      {thread.subject}
                    </h4>
                    <div
                      className="flex items-center gap-1 shrink-0 text-[11px] font-semibold"
                      style={{ color: "rgba(36,52,71,0.4)" }}
                    >
                      <Clock size={11} />
                      {timeAgo(lastMsg?.created_at || thread.created_at)}
                    </div>
                  </div>
                  <p
                    className="text-xs truncate"
                    style={{ color: "rgba(36,52,71,0.55)" }}
                  >
                    {lastIsUser ? "You: " : "Admin: "}
                    {preview}
                  </p>
                  {replyCount > 0 && (
                    <p
                      className="text-[11px] mt-1 font-semibold"
                      style={{ color: "rgba(36,52,71,0.35)" }}
                    >
                      {replyCount} {replyCount === 1 ? "reply" : "replies"}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
