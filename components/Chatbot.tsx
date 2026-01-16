
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';
import { Product } from '../types';
import { ChatBubbleOvalLeftEllipsisIcon, PaperAirplaneIcon, XMarkIcon, SparklesIcon } from './Icons';
import { CONTACT_WHATSAPP } from '../constants';

interface ChatbotProps {
  products: Product[];
  isOpen: boolean;
  onToggle: () => void;
}

const Chatbot: React.FC<ChatbotProps> = ({ products, isOpen, onToggle }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!process.env.API_KEY) return;
    const productList = products.map(p => `${p.name}: ${p.salePrice || p.price} ريال`).join('\n');
    const systemInstruction = `أنت مساعد ذكي لمركز 'حلم الوزن والرشاقة'. أجب بالعربية بأسلوب ودود. المعلومات: ${productList}. نحن بتبوك، واتساب: ${CONTACT_WHATSAPP}.`;
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const initialChat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: { systemInstruction },
    });
    setChat(initialChat);
    if (messages.length === 0) {
        setMessages([{ role: 'model', content: 'مرحباً بك! كيف يمكنني مساعدتك بخصوص منتجاتنا أو خدمات الرشاقة اليوم؟' }]);
    }
  }, [products]);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !chat) return;
    const userMsg = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    try {
      const response: GenerateContentResponse = await chat.sendMessage({ message: input });
      setMessages(prev => [...prev, { role: 'model', content: response.text || 'عذراً، لم أفهم ذلك.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'model', content: 'حدث خطأ في الاتصال، حاول لاحقاً.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button onClick={onToggle} className="fixed bottom-24 right-6 z-50 bg-yellow-500 hover:bg-yellow-600 text-gray-900 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110">
          <ChatBubbleOvalLeftEllipsisIcon className="w-8 h-8" />
        </button>
      )}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-gray-800 sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[500px] sm:w-80 sm:rounded-xl shadow-2xl border border-gray-700">
          <header className="flex items-center justify-between bg-gray-900 p-4 sm:rounded-t-xl">
            <div className="flex items-center space-x-2 rtl:space-x-reverse text-yellow-500"><SparklesIcon className="w-5 h-5" /><span className="font-bold">المساعد الذكي</span></div>
            <button onClick={onToggle}><XMarkIcon className="w-6 h-6 text-gray-400" /></button>
          </header>
          <div className="flex-grow p-4 overflow-y-auto space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-4 py-2 rounded-xl text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-yellow-500 text-gray-900' : 'bg-gray-700 text-white'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSendMessage} className="p-4 bg-gray-900 flex space-x-2 rtl:space-x-reverse sm:rounded-b-xl">
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="اسأل المساعد..." className="flex-grow bg-gray-700 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none" disabled={isLoading} />
            <button type="submit" disabled={isLoading || !input.trim()} className="p-2 bg-yellow-500 text-gray-900 rounded-full disabled:opacity-50"><PaperAirplaneIcon className="w-5 h-5" /></button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;
