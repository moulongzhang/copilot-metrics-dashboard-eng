"use client";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

function formatContent(content: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Split by bold markers first, then handle code and newlines
  const regex = /(\*\*(.+?)\*\*|`([^`]+)`|\n)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(content)) !== null) {
    // Push preceding text
    if (match.index > lastIndex) {
      parts.push(content.slice(lastIndex, match.index));
    }

    if (match[2]) {
      // **bold**
      parts.push(<strong key={key++}>{match[2]}</strong>);
    } else if (match[3]) {
      // `code`
      parts.push(
        <code
          key={key++}
          className="bg-gray-200 text-gray-800 rounded px-1 py-0.5 text-sm font-mono"
        >
          {match[3]}
        </code>
      );
    } else if (match[0] === "\n") {
      parts.push(<br key={key++} />);
    }

    lastIndex = match.index + match[0].length;
  }

  // Push remaining text
  if (lastIndex < content.length) {
    parts.push(content.slice(lastIndex));
  }

  return parts;
}

export default function ChatMessage({
  role,
  content,
  isStreaming,
}: ChatMessageProps) {
  const isUser = role === "user";

  if (isStreaming && !content) {
    return (
      <div className="flex justify-start mb-3">
        <div className="max-w-[80%] rounded-2xl px-4 py-2 bg-gray-100 text-gray-800">
          <span className="inline-flex gap-1">
            <span className="animate-pulse">.</span>
            <span className="animate-pulse [animation-delay:0.2s]">.</span>
            <span className="animate-pulse [animation-delay:0.4s]">.</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {formatContent(content)}
      </div>
    </div>
  );
}
