const EMOJIS = [
  '🚀', '🔧', '🖥️', '🐳', '🗄️', '📁', '🌐', '⚡', '🔒', '📦',
  '🎯', '🛠️', '📝', '🔗', '💡', '🧪', '📊', '🎨', '🤖', '⭐',
];

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
}

export default function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  return (
    <div className="grid grid-cols-10 gap-1">
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onChange(emoji)}
          className="flex items-center justify-center text-lg transition-transform duration-100 hover:scale-125"
          style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: value === emoji ? 'var(--bg-tertiary)' : 'transparent',
            boxShadow: value === emoji ? '0 0 0 2px var(--accent-blue)' : 'none',
          }}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
