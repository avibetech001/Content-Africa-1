import React from 'react';

interface TextSplitProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  animationType?: 'chars' | 'words';
  triggerOnScroll?: boolean;
}

export const TextSplit: React.FC<TextSplitProps> = ({
  text,
  className = '',
}) => {
  return (
    <span className={`inline-block ${className}`}>
      {text}
    </span>
  );
};

interface GradientTextSplitProps extends TextSplitProps {
  gradientFrom?: string;
  gradientVia?: string;
  gradientTo?: string;
}

export const GradientTextSplit: React.FC<GradientTextSplitProps> = ({
  text,
  className = '',
}) => {
  return (
    <span className={`inline-block text-gradient ${className}`}>
      {text}
    </span>
  );
};
