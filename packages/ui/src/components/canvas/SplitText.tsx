import React from 'react';

export interface SplitTextProps {
  readonly text: string;
  readonly delay?: number;
  readonly offset?: number;
  readonly className?: string;
}

export const SplitText: React.FC<SplitTextProps> = ({ text, delay = 0, offset = 0, className }) => {
  let charIndex = offset;
  const words = text.split(' ');

  // As letras animadas ficam escondidas do leitor de tela; o texto inteiro vai ao lado, fora do aria-hidden.
  return (
    <>
    <span className={className ? `split ${className}` : 'split'} aria-hidden="true">
      {words.map((word, wordIndex) => (
        <React.Fragment key={`${word}-${wordIndex}`}>
          <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {Array.from(word).map((char, index) => {
              const charDelay = delay + charIndex * 25;
              charIndex += 1;
              return (
                <span
                  key={`${char}-${index}`}
                  style={{
                    display: 'inline-block',
                    animation: `s-fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) ${charDelay}ms both`,
                  }}
                >
                  {char}
                </span>
              );
            })}
          </span>
          {wordIndex < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
    <span className="sr-only">{text}</span>
    </>
  );
};
