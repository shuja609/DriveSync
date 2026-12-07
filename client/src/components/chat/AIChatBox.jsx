import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiMinimize2, FiMaximize2, FiX } from 'react-icons/fi';
import { RiRobot2Line } from 'react-icons/ri';
import geminiService from '../../services/geminiService';
import ReactMarkdown from 'react-markdown';

const AIChatBox = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim() || isLoading) return;

        const userMessage = {
            type: 'user',
            content: inputMessage,
            timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsLoading(true);

        try {
            const response = await geminiService.getResponse(inputMessage);
            const aiMessage = {
                type: 'ai',
                content: response.message,
                timestamp: new Date().toISOString()
            };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            const errorMessage = {
                type: 'error',
                content: error.response?.data?.message || 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date().toISOString()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleChat = () => {
        setIsOpen(!isOpen);
        setIsMinimized(false);
    };

    const toggleMinimize = () => {
        setIsMinimized(!isMinimized);
    };

    return (
        <div className="fixed bottom-5 right-5 z-50">
            {/* Chat Toggle Button */}
            {!isOpen && (
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={toggleChat}
                    aria-label="Open AI assistant"
                    className="group flex h-12 items-center gap-2 rounded-full bg-primary-light pl-3.5 pr-3.5 text-white shadow-glow transition-[padding] hover:pr-5"
                >
                    <RiRobot2Line className="h-5 w-5" />
                    <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium transition-[max-width] duration-300 group-hover:max-w-[8rem] group-focus-visible:max-w-[8rem]">Ask AI</span>
                </motion.button>
            )}

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ 
                            opacity: 1, 
                            y: 0,
                            height: isMinimized ? 'auto' : '500px'
                        }}
                        exit={{ opacity: 0, y: 50 }}
                        className="w-[min(24rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-border bg-background-default shadow-card"
                    >
                        {/* Chat Header */}
                        <div className="flex items-center justify-between border-b border-border bg-background-light px-4 py-3 text-text-primary">
                            <div className="flex items-center space-x-2">
                                <RiRobot2Line className="h-5 w-5 text-primary-light" />
                                <span className="font-semibold">AI Assistant</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button type="button" aria-label={isMinimized ? "Expand" : "Minimize"} onClick={toggleMinimize} className="rounded p-1 text-text-secondary hover:bg-white/5 hover:text-text-primary">
                                    {isMinimized ? <FiMaximize2 /> : <FiMinimize2 />}
                                </button>
                                <button type="button" aria-label="Close" onClick={toggleChat} className="rounded p-1 text-text-secondary hover:bg-white/5 hover:text-text-primary">
                                    <FiX />
                                </button>
                            </div>
                        </div>

                        {/* Chat Messages */}
                        {!isMinimized && (
                            <>
                                <div className="h-96 overflow-y-auto p-4 space-y-4">
                                    {messages.map((message, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[80%] p-3 rounded-lg ${
                                                    message.type === 'user'
                                                        ? 'bg-primary-light text-white'
                                                        : message.type === 'error'
                                                        ? 'bg-red-500 text-white'
                                                        : 'bg-background-light text-text-primary'
                                                }`}
                                            >
                                                <ReactMarkdown className="prose prose-invert">
                                                    {message.content}
                                                </ReactMarkdown>
                                                <div className="text-xs opacity-70 mt-1">
                                                    {new Date(message.timestamp).toLocaleTimeString()}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                    {isLoading && (
                                        <div className="flex justify-start">
                                            <div className="bg-background-light text-text-primary p-3 rounded-lg">
                                                <div className="flex space-x-2">
                                                    <div className="w-2 h-2 bg-primary-light rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                                    <div className="w-2 h-2 bg-primary-light rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                                    <div className="w-2 h-2 bg-primary-light rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Chat Input */}
                                <form onSubmit={handleSendMessage} className="p-4 border-t border-background-light">
                                    <div className="flex space-x-2">
                                        <input
                                            type="text"
                                            value={inputMessage}
                                            onChange={(e) => setInputMessage(e.target.value)}
                                            placeholder="Type your message..."
                                            className="flex-grow p-2 rounded-lg bg-background-light text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-light"
                                            disabled={isLoading}
                                        />
                                        <button
                                            type="submit"
                                            disabled={isLoading || !inputMessage.trim()}
                                            className="bg-primary-light text-white p-2 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FiSend className="w-5 h-5" />
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AIChatBox; 