interface HighlightTextProps {
  text: string;
  query: string;
}

export default function HighlightText({ text, query }: HighlightTextProps) {
  if (!query.trim()) return <>{text}</>;

  const keywords = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const regex = new RegExp(`(${keywords.map(escapeRegex).join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) => {
        const isMatch = keywords.some((kw) => part.toLowerCase() === kw);
        return isMatch ? (
          <mark
            key={i}
            style={{
              backgroundColor: 'rgba(255, 200, 0, 0.25)',
              color: 'inherit',
              borderRadius: 2,
              padding: '0 1px',
            }}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
}

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
