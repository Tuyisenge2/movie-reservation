/** Lifts a heading in word by word. Screen readers get the plain sentence. */
export function SplitText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, index) => (
          <span key={`${index}-${word}`} className="rise mr-[0.22em] inline-block" style={{ "--i": index } as React.CSSProperties}>{word}</span>
        ))}
      </span>
    </>
  );
}
