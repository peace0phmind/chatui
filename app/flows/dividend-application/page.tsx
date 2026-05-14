'use client';

import { useChat } from '@ai-sdk/react';
import { Renderer } from '@openuidev/react-lang';
import { ThemeProvider } from '@openuidev/react-ui';
import { useState, useRef, useEffect } from 'react';
import { DefaultChatTransport } from 'ai';
import { useSearchParams } from 'next/navigation';
import { callMcpInterface } from '@/lib/mcp-client';

// Import generated configurations
import { DividendApplicationLibrary } from '@/generated/flow-configs/dividend-application-library';
import { DividendApplicationSystemPrompt } from '@/generated/flow-configs/dividend-application-prompt';

export default function DividendApplicationPage() {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [flowState, setFlowState] = useState<any>({
    contNo: '',
    edorOrderNo: '',
    currentForm: ''
  });

  // Get contNo from URL params using useSearchParams hook
  const searchParams = useSearchParams();
  const contNo = searchParams.get('contNo') || '2026042100001';

  const { messages, sendMessage, status, error, regenerate } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: {
        flowId: 'dividend-application',
        systemPrompt: DividendApplicationSystemPrompt,
        contNo: contNo  // Pass contNo to API
      },
    }),
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Listen for openui-action events (MCP interface calls)
  useEffect(() => {
    const handleOpenUIAction = async (event: CustomEvent) => {
      console.log('=== OpenUI Action Event ===');
      console.log('Event detail:', event.detail);
      console.log('===========================');

      const { type, interfaceName, params, nextForm, formData } = event.detail;

      // Don't process actions while AI is streaming
      if (status !== 'ready') {
        console.log('AI is busy, skipping action');
        return;
      }

      if (type === 'call_mcp_interface') {
        // MCP interface call
        console.log('Calling MCP interface:', interfaceName);
        console.log('Params:', params);

        try {
          const result = await callMcpInterface(interfaceName, params);
          console.log('MCP interface result:', result);

          if (result.success) {
            // Update flow state
            setFlowState(prev => ({
              ...prev,
              ...formData,
              edorOrderNo: result.data?.edorOrderNo || prev.edorOrderNo,
              currentForm: nextForm
            }));

            // Send success message to LLM to generate next Form
            const successMessage = `接口调用成功，请生成下一个Form: ${nextForm}\n\n表单数据：${JSON.stringify(formData, null, 2)}\n\n接口返回数据：${JSON.stringify(result.data, null, 2)}`;
            sendMessage({ text: successMessage });
          } else {
            // Send error message to LLM
            const errorMessage = `接口调用失败: ${result.error}`;
            sendMessage({ text: errorMessage });
          }
        } catch (error) {
          console.error('MCP interface call error:', error);
          sendMessage({ text: `接口调用异常: ${error instanceof Error ? error.message : 'Unknown error'}` });
        }
      } else if (type === 'navigate_to_form') {
        // Direct navigation (no MCP call)
        console.log('Navigating to form:', nextForm);
        setFlowState(prev => ({
          ...prev,
          ...formData,
          currentForm: nextForm
        }));

        const navigationMessage = `用户确认信息，请生成下一个Form: ${nextForm}\n\n表单数据：${JSON.stringify(formData, null, 2)}`;
        sendMessage({ text: navigationMessage });
      } else if (type === 'continue_conversation') {
        const message = event.detail.message || '下一步';
        const formData = event.detail.formData || {};
        console.log('Sending message to LLM:', message);
        console.log('Form data:', formData);
        const fullMessage = `${message}\n\n表单数据：${JSON.stringify(formData, null, 2)}`;
        sendMessage({ text: fullMessage });
      } else if (type === 'update_props') {
        // Local state update - no message sending
        console.log('Updating local props:', event.detail.props);
        // This is handled by OpenUI internally, no action needed here
      }
    };

    window.addEventListener('openui-action', handleOpenUIAction as EventListener);
    return () => {
      window.removeEventListener('openui-action', handleOpenUIAction as EventListener);
    };
  }, [sendMessage, status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage({ text: input });
      setInput('');
    }
  };

  // Handle OpenUI actions (button clicks, follow-ups, etc.)
  const handleAction = (event: any) => {
    console.log('=== Action event received ===');
    console.log('Full event object:', event);
    console.log('event.type:', event.type);
    console.log('event.humanFriendlyMessage:', event.humanFriendlyMessage);
    console.log('event.formState:', event.formState);
    console.log('============================');

    if (event.type === 'continue_conversation') {
      const userMessage = event.humanFriendlyMessage || '下一步';
      const formState = event.formState || {};

      console.log('Sending message to LLM:', userMessage);
      console.log('Form state:', formState);

      let messageText = userMessage;
      if (formState && Object.keys(formState).length > 0) {
        messageText = `${userMessage}\n\n表单数据：${JSON.stringify(formState, null, 2)}`;
      }

      sendMessage({ text: messageText });
    } else {
      console.warn('Unknown action type:', event.type);
    }
  };

  const isLoading = status === 'streaming' || status === 'submitted';

  return (
    <ThemeProvider mode="light">
      <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-semibold text-gray-900">红利领取流程</h1>
          <p className="text-sm text-gray-500 mt-1">Dividend Application Process</p>
          <p className="text-xs text-gray-400 mt-1">保单号: {contNo}</p>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 overflow-y-auto">
        {/* Messages */}
        <div className="space-y-4 mb-4">
          {messages.map((message, index) => {
            // Extract text content from message parts
            const textContent = message.parts
              .filter((part: any) => part.type === 'text')
              .map((part: any) => part.text)
              .join('');

            // Use combination of id and index to ensure unique key
            const uniqueKey = `${message.id}-${index}`;

            // Split textContent into conversation text and OpenUI code
            // OpenUI code starts with "root = " line
            const lines = textContent.split('\n');
            const conversationLines = [];
            const openuiLines = [];
            let foundOpenUI = false;

            for (const line of lines) {
              if (line.trim().startsWith('root =') || foundOpenUI) {
                foundOpenUI = true;
                openuiLines.push(line);
              } else {
                conversationLines.push(line);
              }
            }

            const conversationText = conversationLines.join('\n').trim();
            const openuiCode = openuiLines.join('\n');

            return (
              <div key={uniqueKey} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`${message.role === 'user' ? 'max-w-[80%] bg-blue-500 text-white' : 'w-full bg-gray-50'} rounded-lg p-4`}>
                  {message.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{textContent}</p>
                  ) : (
                    <>
                      {/* Show conversation text first */}
                      {conversationText && (
                        <div className="mb-4">
                          <p className="whitespace-pre-wrap text-gray-700">{conversationText}</p>
                        </div>
                      )}
                      {/* Debug log: show LLM response */}
                      {console.log('=== LLM Response ===')}
                      {console.log(textContent)}
                      {console.log('===================')}
                      {/* Then render OpenUI components */}
                      {openuiCode && (
                        <Renderer
                          response={openuiCode}
                          library={DividendApplicationLibrary}
                          isStreaming={isLoading && message === messages[messages.length - 1]}
                          onAction={handleAction}
                        />
                      )}
                    </>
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
              placeholder="请输入'领红利'开始流程..."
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