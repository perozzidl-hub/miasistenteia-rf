
import React from 'react';
import { Message } from '../types';
import { User, Briefcase, ExternalLink } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`flex gap-4 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      {isAssistant && (
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border border-blue-200">
          <Briefcase size={16} className="text-blue-600" />
        </div>
      )}
      
      <div className={`max-w-[85%] md:max-w-[75%] ${isAssistant ? 'bg-white shadow-sm border border-slate-100' : 'bg-blue-600 text-white'} rounded-2xl p-4 overflow-hidden`}>
        <div className={`prose prose-sm max-w-none ${!isAssistant ? 'prose-invert' : 'text-slate-700'}`}>
          {/* Simple markdown-like line break processing */}
          {message.content.split('\n').map((line, i) => (
            <p key={i} className={line.startsWith('-') || line.startsWith('*') ? 'ml-2 mb-1' : 'mb-2 last:mb-0'}>
              {line}
            </p>
          ))}
        </div>

        {message.sources && message.sources.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Fuentes de Research</p>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((source, i) => (
                <a
                  key={i}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[11px] text-slate-600 transition-colors"
                >
                  <span className="truncate max-w-[120px]">{source.title}</span>
                  <ExternalLink size={10} />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className={`text-[10px] mt-2 opacity-40 ${isAssistant ? 'text-slate-500' : 'text-blue-100'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {!isAssistant && (
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0 border border-slate-300">
          <User size={16} className="text-slate-600" />
        </div>
      )}
    </div>
  );
};
