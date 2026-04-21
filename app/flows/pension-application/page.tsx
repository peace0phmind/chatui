'use client';

import { useChat } from '@ai-sdk/react';
import { Renderer, createLibrary, defineComponent, useStateField } from '@openuidev/react-lang';
import { openuiLibrary } from '@openuidev/react-ui/genui-lib';
import { ThemeProvider, FormControl, Label, Button, Buttons } from '@openuidev/react-ui';
import { useState, useRef, useEffect } from 'react';
import { DefaultChatTransport } from 'ai';
import { z } from 'zod';

// Create a FileUpload component
const FileUploadComponent = defineComponent({
  name: 'FileUpload',
  description: 'File upload field for documents and images',
  props: z.object({
    name: z.string(),
    placeholder: z.string().optional(),
    accept: z.string().optional(), // e.g., ".pdf,.jpg,.png"
    multiple: z.boolean().optional(),
    value: z.string().optional(), // File name or path
    required: z.boolean().optional(),
  }),
  component: ({ props }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [fileName, setFileName] = useState(props.value || '');
    const field = useStateField(props.name, props.value);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const names = Array.from(files).map(f => f.name).join(', ');
        setFileName(names);
        field.setValue(names);
      }
    };

    const handleClick = () => {
      fileInputRef.current?.click();
    };

    return (
      <div className="flex flex-col gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept={props.accept || '.pdf,.jpg,.jpeg,.png'}
          multiple={props.multiple || false}
          onChange={handleFileSelect}
          className="hidden"
          name={props.name}
        />
        <button
          onClick={handleClick}
          className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-500 transition-colors text-center"
        >
          <div className="text-gray-600">
            {fileName ? (
              <span className="text-blue-600 font-medium">✓ {fileName}</span>
            ) : (
              <span>{props.placeholder || '点击上传文件'}</span>
            )}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            支持格式：PDF、JPG、PNG
          </div>
        </button>
      </div>
    );
  },
});

// Create a custom library with Card as root and FileUpload component
const chatLibrary = createLibrary({
  root: 'Card',
  components: [
    ...Object.values(openuiLibrary.components),
    FileUploadComponent,
  ],
  componentGroups: openuiLibrary.componentGroups,
});

export default function PensionApplicationPage() {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error, regenerate } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage({ text: input });
      setInput('');
    }
  };

  // Handle OpenUI actions (button clicks, follow-ups, etc.)
  const handleAction = (event: any) => {
    console.log('Action event:', event);

    if (event.type === 'continue_conversation') {
      // User clicked a button or follow-up
      const userMessage = event.humanFriendlyMessage || '继续';
      const formState = event.formState || {};

      // Build a message with form data
      let messageText = userMessage;
      if (formState && Object.keys(formState).length > 0) {
        messageText = `${userMessage}\n\n表单数据：${JSON.stringify(formState, null, 2)}`;
      }

      // Send to LLM
      sendMessage({ text: messageText });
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
                      onAction={handleAction}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />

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