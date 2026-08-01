import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { MessageSquare, Send, User } from 'lucide-react';

export default function CommunicationBoard({ district }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 10000); // Polling every 10s
    return () => clearInterval(interval);
  }, [district]);

  const loadMessages = async () => {
    try {
      const data = await api.getMessages(district);
      setMessages(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await api.postMessage({
        sender_id: user.id,
        district: district,
        content: newMessage
      });
      setNewMessage('');
      loadMessages();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="glass-card bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden flex flex-col h-[500px]">
      <div className="bg-blue-700 px-6 py-4 flex items-center space-x-3 text-white">
        <MessageSquare className="w-5 h-5 text-blue-200" />
        <h3 className="text-lg font-bold">District Communications</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.map((msg) => {
          const isMe = msg.sender_id === user.id;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center space-x-2 mb-1">
                {!isMe && (
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-3 h-3 text-blue-700" />
                  </div>
                )}
                <span className="text-xs font-bold text-gray-700">{msg.sender_name}</span>
                <span className="text-[10px] text-gray-500 font-medium">({msg.sender_facility})</span>
              </div>
              <div className={`px-4 py-2 rounded-2xl max-w-[80%] text-sm ${isMe ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'}`}>
                {msg.content}
              </div>
            </div>
          );
        })}
        {messages.length === 0 && (
          <div className="text-center text-gray-500 text-sm mt-10">No messages yet.</div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-gray-200">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message to the district..."
            className="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-2.5 bg-blue-700 text-white rounded-xl hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
