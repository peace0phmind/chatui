'use client';

import { useChat } from '@ai-sdk/react';
import { Renderer, createLibrary } from '@openuidev/react-lang';
import { openuiLibrary } from '@openuidev/react-ui/genui-lib';
import { ThemeProvider } from '@openuidev/react-ui';
import { useState } from 'react';
import { DefaultChatTransport } from 'ai';

// Create a custom library with Card as root (for chat messages)
const chatLibrary = createLibrary({
  root: 'Card',
  components: Object.values(openuiLibrary.components),
  componentGroups: openuiLibrary.componentGroups,
});

export default function PensionApplicationPage() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, error, regenerate } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage({ text: input });
      setInput('');
    }
  };

  const isLoading = status === 'streaming' || status === 'submitted';

  return (
    <ThemeProvider mode="light">
      <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-semibold text-gray-900">养老金申请流程</h1>
          <p className="text-sm text-gray-500 mt-1">Pension Application Process</p>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 overflow-y-auto">
        {/* Messages */}
        <div className="space-y-4 mb-4">
          {messages.map((message) => {
            // Extract text content from message parts
            const textContent = message.parts
              .filter((part: any) => part.type === 'text')
              .map((part: any) => part.text)
              .join('');

            return (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] ${message.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-50'} rounded-lg p-4`}>
                  {message.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{textContent}</p>
                  ) : (
                    <Renderer
                      response={textContent}
                      library={chatLibrary}
                      isStreaming={isLoading && message === messages[messages.length - 1]}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                <span className="text-gray-600">AI正在处理...</span>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800 text-sm">{error.message}</p>
            <button
              onClick={() => regenerate()}
              className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
            >
              重试
            </button>
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="bg-white border-t">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex space-x-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="请输入您的回答..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              disabled={isLoading || status !== 'ready'}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim() || status !== 'ready'}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium px-6 py-2 rounded-lg transition-colors"
            >
              发送
            </button>
          </div>
        </form>
      </div>
      </div>
    </ThemeProvider>
  );
}