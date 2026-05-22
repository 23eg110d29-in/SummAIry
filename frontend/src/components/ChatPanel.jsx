import React, { useState, useEffect, useRef } from 'react';
import { Send, Brain, User, AlertCircle, MessageCircle, HelpCircle } from 'lucide-react';
import { chatAPI } from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ChatPanel = ({ summaryId }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const scrollRef = useRef(null);

  // Load chat logs on summary change
  useEffect(() => {
    if (summaryId) {
      fetchChatLogs();
    } else {
      setMessages([]);
    }
  }, [summaryId]);

  // Scroll to bottom of chat list on message updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const fetchChatLogs = async () => {
    setInitialLoading(true);
    try {
      const res = await chatAPI.getChatHistory(summaryId);
      setMessages(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load chat history.');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    setLoading(true);
    setInput('');

    // Append local user message bubble immediately
    const tempUserMsg = {
      _id: 'temp-usr-' + Date.now(),
      question: query,
      answer: '',
      isTemp: true,
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await chatAPI.askQuestion(summaryId, query);
      // Replace last temp message with real backend details
      setMessages((prev) =>
        prev.map((msg) => (msg.isTemp ? res.data : msg))
      );
    } catch (err) {
      console.error(err);
      toast.error('Failed to get answer from AI. Please try again.');
      // Remove temp bubble on failure
      setMessages((prev) => prev.filter((msg) => !msg.isTemp));
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'What is the main idea?',
    'What are the key findings?',
    'Generate action points.',
    'Explain the tone of this text.',
  ];

  return (
    <div className="flex flex-col h-[550px] rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800/50 dark:bg-dark-900/60 overflow-hidden">
      {/* Panel Header */}
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/50 px-5 py-4 dark:border-slate-800/80 dark:bg-dark-950/20">
        <MessageCircle className="h-5 w-5 text-primary-500" />
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
          Chat About Summary
        </h3>
        <span className="ml-auto rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
          Ask anything
        </span>
      </div>

      {/* Messages viewport */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {initialLoading ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent mb-2"></div>
            <p className="text-xs font-semibold">Loading conversation...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-4">
            <div className="mb-3 rounded-full bg-slate-100 p-3 dark:bg-dark-800 text-slate-400 dark:text-slate-500">
              <Brain className="h-6 w-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">No messages yet</h4>
            <p className="mt-1 max-w-[200px] text-xs text-slate-400 dark:text-slate-500 font-semibold leading-relaxed">
              Ask questions about the document to dive deeper into the text.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg._id} className="space-y-3">
              {/* User Question */}
              <div className="flex items-start gap-2.5 justify-end">
                <div className="flex flex-col items-end max-w-[85%]">
                  <div className="rounded-2xl rounded-tr-none bg-primary-600 px-4 py-2.5 text-xs text-white shadow-sm font-semibold">
                    {msg.question}
                  </div>
                </div>
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-dark-800 text-slate-500 dark:text-slate-400">
                  <User className="h-3.5 w-3.5" />
                </div>
              </div>

              {/* AI Answer */}
              {(msg.answer || loading) && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500 text-white shadow-sm">
                    <Brain className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex flex-col max-w-[85%]">
                    <div className="rounded-2xl rounded-tl-none bg-slate-100 px-4 py-2.5 text-xs text-slate-800 dark:bg-dark-800 dark:text-slate-200 leading-relaxed font-semibold">
                      {msg.isTemp ? (
                        <div className="flex gap-1.5 py-1">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 dark:bg-slate-500"></span>
                          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 dark:bg-slate-500 [animation-delay:0.2s]"></span>
                          <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 dark:bg-slate-500 [animation-delay:0.4s]"></span>
                        </div>
                      ) : (
                        msg.answer
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={scrollRef}></div>
      </div>

      {/* Suggested Quick Prompts */}
      {messages.length === 0 && !initialLoading && (
        <div className="px-5 pb-3">
          <p className="mb-2 flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            <HelpCircle className="h-3 w-3" /> Suggested Prompts
          </p>
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => handleSendMessage(prompt)}
                disabled={loading || !summaryId}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:border-slate-800 dark:bg-dark-800 dark:text-slate-300 dark:hover:bg-dark-700 disabled:opacity-40"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <div className="border-t border-slate-100 p-4 dark:border-slate-800/80 bg-slate-50/30">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about the document..."
            disabled={loading || !summaryId || initialLoading}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition-all focus:border-primary-500 dark:border-slate-800 dark:bg-dark-950 dark:text-white dark:focus:border-primary-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim() || !summaryId || initialLoading}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-500/20 hover:bg-primary-700 hover:shadow-lg transition-all disabled:opacity-40 disabled:pointer-events-none"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;
