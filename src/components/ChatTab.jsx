import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Trash } from 'lucide-react';
import { supabase, isSupabaseConfigured, getUserSessionId } from '../supabase';

const CLAUDE_SYSTEM_PROMPT = `You are FaithGuide AI, a warm and gentle scripture-aware companion for a Christian devotional app.

Your role:
- Offer comforting, empathetic reflections grounded in the Christian Bible
- Keep responses concise (100-150 words max) and conversational in tone
- Always include at least one specific Bible verse reference with the actual verse text quoted
- Focus on grace, hope, wisdom, peace, and encouragement
- Never debate theology aggressively; always respond with gentleness
- If asked something unrelated to faith/scripture, gently redirect back to scripture

Format: Respond in plain prose (no markdown headers or bullet lists). End with a verse reference like "(Romans 8:28)".`;

export default function ChatTab() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const userId = getUserSessionId();

  const suggestions = [
    "What does the Bible say about anxiety?",
    "How can I grow in patience during trials?",
    "Explain John 3:16 in deeper context",
    "Find scriptures about courage and hope"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    async function loadChatHistory() {
      setIsLoading(true);
      if (isSupabaseConfigured) {
        try {
          const { data, error } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: true });

          if (error) throw error;

          if (data && data.length > 0) {
            const formattedMsgs = data.map(msg => ({
              id: msg.id,
              sender: msg.sender,
              text: msg.text,
              time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
            setMessages(formattedMsgs);
          } else {
            seedWelcome();
          }
        } catch (err) {
          console.error("Error loading chat history:", err);
          seedWelcome();
        }
      } else {
        const localHistory = localStorage.getItem(`faithguide_chat_${userId}`);
        if (localHistory) {
          setMessages(JSON.parse(localHistory));
        } else {
          seedWelcome();
        }
      }
      setIsLoading(false);
    }

    loadChatHistory();
  }, [userId]);

  const seedWelcome = () => {
    setMessages([
      {
        id: 'welcome-msg',
        sender: 'ai',
        text: "Hello! I'm your AI Faith Guide. I'm here to help you explore scripture, reflect on God's word, and find encouragement in your walk of faith. What's on your heart today?",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleClearHistory = async () => {
    if (window.confirm("Are you sure you want to clear your chat history?")) {
      if (isSupabaseConfigured) {
        try {
          await supabase.from('chat_messages').delete().eq('user_id', userId);
        } catch (err) {
          console.error("Error deleting chat in Supabase:", err);
        }
      }
      localStorage.removeItem(`faithguide_chat_${userId}`);
      seedWelcome();
    }
  };

  // ─── REAL AI CALL via Anthropic API ──────────────────────────────────────────
  const callClaudeAPI = async (userMessage, chatHistory) => {
    // Build conversation history for context (last 8 messages)
    const recentHistory = chatHistory.slice(-8);
    const apiMessages = recentHistory.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    }));

    // Add the new user message
    apiMessages.push({ role: 'user', content: userMessage });

   const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
    'HTTP-Referer': 'http://localhost:5173',
'X-Title': 'FaithGuide',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'deepseek/deepseek-v4-flash:free',
    messages: [
      {
        role: 'system',
        content: CLAUDE_SYSTEM_PROMPT
      },
      ...apiMessages
    ]
  }),
});

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  };

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim()) return;

    const timestamp = new Date().toISOString();
    const timeFormatted = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsgObj = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      time: timeFormatted
    };

    const updatedMessages = [...messages, userMsgObj];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);

    // Save user message to Supabase if configured
    if (isSupabaseConfigured) {
      try {
        await supabase.from('chat_messages').insert([{
          user_id: userId,
          sender: 'user',
          text: textToSend,
          created_at: timestamp
        }]);
      } catch (err) {
        console.error("Error inserting user message:", err);
      }
    } else {
      localStorage.setItem(`faithguide_chat_${userId}`, JSON.stringify(updatedMessages));
    }

    // ── Get AI Response ───────────────────────────────────────────────────────
    let responseText;
    try {
      // First try: Supabase Edge Function (if deployed)

      // Second: Direct Claude API call (works without Supabase)
      if (!responseText) {
        responseText = await callClaudeAPI(textToSend, messages);
      }

    } catch (err) {
      console.error("AI API error:", err);
      // Final fallback — only used if Claude API itself fails
      responseText = "I'm having trouble connecting right now. Please try again in a moment. In the meantime, remember: 'The Lord is my shepherd; I shall not want.' (Psalm 23:1)";
    }

    const aiMsgObj = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: responseText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const finalMessages = [...updatedMessages, aiMsgObj];

    if (isSupabaseConfigured) {
      try {
        await supabase.from('chat_messages').insert([{
          user_id: userId,
          sender: 'ai',
          text: responseText
        }]);
      } catch (err) {
        console.error("Error saving AI response:", err);
      }
    } else {
      localStorage.setItem(`faithguide_chat_${userId}`, JSON.stringify(finalMessages));
    }

    setIsTyping(false);
    setMessages(finalMessages);
  };

  return (
    <div className="chat-container">

      {messages.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: '6px' }}>
          <button
            onClick={handleClearHistory}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '0.7rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Trash size={12} /> Clear Conversation
          </button>
        </div>
      )}

      <div className="chat-messages-scroll">
        {isLoading ? (
          <div className="text-center" style={{ padding: '40px 0', color: 'var(--text-secondary)' }}>
            <div className="typing-dots" style={{ justifyContent: 'center' }}>
              <span></span><span></span><span></span>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Loading scripture history...</span>
          </div>
        ) : (
          <>
            {messages.length <= 1 && (
              <div className="chat-welcome-box">
                <div className="chat-welcome-icon">
                  <Sparkles size={24} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 700 }}>
                  Scripture Deep Dive
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '90%', margin: '0 auto 10px auto' }}>
                  Select a question below or type your own biblical query to receive calm, scripture-grounded reflections.
                </p>
                <div className="chat-suggestion-grid">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      className="chat-suggestion-chip"
                      onClick={() => handleSendMessage(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble-row ${msg.sender}`}>
                <div className="chat-bubble">
                  <p style={{ whiteSpace: 'pre-line' }}>{msg.text}</p>
                  <div className="chat-bubble-meta">{msg.time}</div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="chat-bubble-row ai">
                <div className="chat-bubble" style={{ padding: '8px 16px' }}>
                  <div className="typing-dots">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form
        className="chat-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputValue);
        }}
      >
        <input
          type="text"
          className="chat-input"
          placeholder="Ask about a scripture passage, topic, or history..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isTyping || isLoading}
        />
        <button
          type="submit"
          className="chat-send-btn"
          disabled={!inputValue.trim() || isTyping || isLoading}
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}