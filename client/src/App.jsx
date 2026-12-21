import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen, Bot, GraduationCap, LogOut, Menu, MessageCircle, Moon,
  Plus, Send, Sparkles, Sun, User, X,
} from "lucide-react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import "./App.css";
import AuthPage from "./AuthPage.jsx";
import { useTheme } from "./ThemeContext.jsx";
import { useAuth } from "./useAuth.js";
import {
  getConversation,
  listConversations,
  sendChatMessage,
} from "./services/chatService";

const suggestions = [
  {
    icon: BookOpen,
    title: "Academic programmes",
    question: "What academic programmes does CITEC offer?",
  },
  {
    icon: GraduationCap,
    title: "Admission requirements",
    question: "What are the admission requirements at CITEC?",
  },
  {
    icon: MessageCircle,
    title: "School information",
    question: "Tell me more about CITEC.",
  },
];

function ChatApp() {
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [input, setInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversationId, setConversationId] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [chatError, setChatError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [authError, setAuthError] = useState("");
  const pendingRequest = useRef(null);
  const historyRequest = useRef(null);
  const historyListRequest = useRef(null);

  const loadConversations = useCallback(async () => {
    historyListRequest.current?.abort();
    const request = new AbortController();
    historyListRequest.current = request;

    try {
      const result = await listConversations(request.signal);
      if (!request.signal.aborted) {
        setConversations(result);
        setHistoryError("");
      }
    } catch {
      if (!request.signal.aborted) {
        setHistoryError("Could not load chat history.");
      }
    } finally {
      if (historyListRequest.current === request) {
        historyListRequest.current = null;
        setIsLoadingHistory(false);
      }
    }
  }, []);

  // Load persisted conversations when the authenticated assistant mounts.
  useEffect(() => {
    // The fetch updates state only after its network request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadConversations();
    return () => {
      pendingRequest.current?.abort();
      historyRequest.current?.abort();
      historyListRequest.current?.abort();
    };
  }, [loadConversations]);

  const openConversation = async (id) => {
    pendingRequest.current?.abort();
    pendingRequest.current = null;
    historyRequest.current?.abort();

    const request = new AbortController();
    historyRequest.current = request;
    setConversationId(id);
    setMessages([]);
    setIsSending(false);
    setIsLoadingConversation(true);
    setChatError("");
    if (window.matchMedia("(max-width: 700px)").matches) {
      setSidebarOpen(false);
    }

    try {
      const result = await getConversation(id, request.signal);
      if (!request.signal.aborted) setMessages(result.messages);
    } catch {
      if (!request.signal.aborted) {
        setChatError("Could not load this conversation. Please try again.");
      }
    } finally {
      if (historyRequest.current === request) {
        historyRequest.current = null;
        setIsLoadingConversation(false);
      }
    }
  };

  const handleLogout = async () => {
    setAuthError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setAuthError("Could not sign out. Please try again.");
    }
  };

  const handleSend = async (question = input) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || pendingRequest.current || isLoadingConversation) return;

    const request = new AbortController();
    pendingRequest.current = request;
    setIsSending(true);
    setChatError("");
    setMessages((previous) => [
      ...previous,
      { role: "user", content: trimmedQuestion },
    ]);
    setInput("");

    try {
      const result = await sendChatMessage(
        trimmedQuestion,
        conversationId,
        request.signal,
      );
      if (request.signal.aborted) return;

      setConversationId(result.conversationId);
      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: result.reply, sources: result.sources },
      ]);
      await loadConversations();
    } catch {
      if (!request.signal.aborted) {
        setChatError("CITEC AI couldn't reply. Please try again.");
      }
    } finally {
      if (pendingRequest.current === request) {
        pendingRequest.current = null;
        setIsSending(false);
      }
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSend();
  };

  const clearChat = () => {
    pendingRequest.current?.abort();
    historyRequest.current?.abort();
    pendingRequest.current = null;
    historyRequest.current = null;
    setMessages([]);
    setConversationId(null);
    setIsSending(false);
    setIsLoadingConversation(false);
    setChatError("");
  };

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon"><GraduationCap size={25} /></div>
            <div>
              <h2>CITEC AI</h2>
              <span>School Assistant</span>
            </div>
          </div>
          <button
            className="icon-button mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <button className="new-chat-button" onClick={clearChat}>
          <Plus size={19} />
          <span>New conversation</span>
        </button>

        <div className="sidebar-section">
          <p className="section-label">YOUR ASSISTANT</p>
          <div className="sidebar-link active">
            <MessageCircle size={18} />
            <span>AI School Assistant</span>
          </div>
        </div>

        <div className="sidebar-section history-section">
          <p className="section-label">RECENT CHATS</p>
          {isLoadingHistory && conversations.length === 0 && (
            <p className="history-message" role="status">Loading your chats...</p>
          )}
          {historyError && (
            <div className="history-error" role="alert">
              <span>{historyError}</span>
              <button onClick={loadConversations} type="button">Retry</button>
            </div>
          )}
          {!isLoadingHistory && !historyError && conversations.length === 0 && (
            <p className="history-message">Your saved chats will appear here.</p>
          )}
          <div className="conversation-list">
            {conversations.map((conversation) => (
              <button
                className={`conversation-item ${conversationId === conversation._id ? "active" : ""}`}
                key={conversation._id}
                onClick={() => openConversation(conversation._id)}
                type="button"
                title={conversation.title}
              >
                <MessageCircle size={16} />
                <span>{conversation.title || "New conversation"}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="online-indicator" />
          <div>
            <strong>CITEC Information</strong>
            <span>School assistance portal</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="icon-button menu-button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
          >
            <Menu size={21} />
          </button>
          <div className="topbar-title">
            <span className="status-dot" />
            <span className="topbar-title-label">CITEC AI Assistant</span>
            <span className="topbar-greeting">
              Hello, {user?.name?.trim() || "there"}!
            </span>
          </div>
          <div className="topbar-right">
            <span className="beta-label">BETA</span>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              type="button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="signout-button" onClick={handleLogout} type="button">
              <LogOut size={15} />
              Sign out
            </button>
            {authError && <span className="signout-error" role="alert">{authError}</span>}
          </div>
        </header>

        <section className="chat-area">
          {isLoadingConversation ? (
            <p className="history-loading" role="status">Loading conversation...</p>
          ) : messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="welcome-icon"><Sparkles size={30} /></div>
              <p className="welcome-small">WELCOME TO CITEC</p>
              <h1>
                Your school information,
                <br />
                <span>made simple.</span>
              </h1>
              <p className="welcome-description">
                Hello! I'm the CITEC AI School Assistant.
                Ask me about academic programmes, admissions,
                school procedures and general information.
              </p>
              {chatError && <p className="conversation-error" role="alert">{chatError}</p>}
              <div className="suggestion-grid">
                {suggestions.map(({ icon: Icon, title, question }) => (
                  <button
                    className="suggestion-card"
                    key={question}
                    onClick={() => handleSend(question)}
                  >
                    <div className="suggestion-icon"><Icon size={20} /></div>
                    <div className="suggestion-text">
                      <strong>{title}</strong>
                      <span>{question}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages-container" role="log" aria-label="Conversation">
              {messages.map((message, index) => (
                <div className={`message-row ${message.role}`} key={index}>
                  <div className="message-avatar">
                    {message.role === "assistant" ? <Bot size={19} /> : <User size={19} />}
                  </div>
                  <div className="message-content">
                    <strong>{message.role === "assistant" ? "CITEC AI" : "You"}</strong>
                    <p>{message.content}</p>
                    {message.sources?.length > 0 && (
                      <div className="message-sources">
                        <span>Source: </span>
                        {message.sources.map((source, sourceIndex) => (
                          <a
                            href={source.url}
                            key={`${source.url}-${sourceIndex}`}
                            rel="noreferrer"
                            target="_blank"
                          >
                            {source.title}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isSending && <p role="status">CITEC AI is typing…</p>}
              {chatError && <p role="alert">{chatError}</p>}
            </div>
          )}
        </section>

        <footer className="chat-footer">
          {messages.length > 0 && (
            <button className="clear-chat" onClick={clearChat}>
              <Plus size={14} />
              New chat
            </button>
          )}
          <form className="input-container" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask anything about CITEC..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={isLoadingConversation}
              aria-label="Ask a question"
            />
            <button
              type="submit"
              className="send-button"
              disabled={isSending || isLoadingConversation || !input.trim()}
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>
          <p className="disclaimer">
            CITEC AI can make mistakes. Verify important information
            with the school administration.
          </p>
        </footer>
      </main>
    </div>
  );
}

function LoadingAuth() {
  return (
    <main className="auth-loading" role="status">
      Checking your account...
    </main>
  );
}

function GuestRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <LoadingAuth />;
  if (user) return <Navigate to="/assistant" replace />;
  return children;
}

function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <LoadingAuth />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={<GuestRoute><AuthPage mode="login" /></GuestRoute>}
      />
      <Route
        path="/register"
        element={<GuestRoute><AuthPage mode="register" /></GuestRoute>}
      />
      <Route path="/assistant" element={<ProtectedRoute><ChatApp /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
