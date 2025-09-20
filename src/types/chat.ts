export interface ChatMessage {
  content: string;
  sender: 'user' | 'system';
  timestamp: string;
}

export interface ChatHistory {
  messages: ChatMessage[];
} 