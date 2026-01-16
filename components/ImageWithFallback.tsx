import React, { useState } from 'react';

interface ImageWithFallbackProps {
  src: string | undefined | null;
  alt: string;
  className?: string;
  fallbackText?: string;
  fallbackBgColor?: string;
  fallbackTextColor?: string;
  style?: React.CSSProperties;
}

const generateFallbackUrl = (text: string, bgColor: string = '7e1122', textColor: string = 'fff', size: number = 200) => {
  const name = text || 'User';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bgColor}&color=${textColor}&size=${size}`;
};

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackText,
  fallbackBgColor = '7e1122',
  fallbackTextColor = 'fff',
  style,
}) => {
  const [hasError, setHasError] = useState(false);
  const [imgSrc, setImgSrc] = useState(src);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(generateFallbackUrl(fallbackText || alt, fallbackBgColor, fallbackTextColor));
    }
  };

  const effectiveSrc = imgSrc || generateFallbackUrl(fallbackText || alt, fallbackBgColor, fallbackTextColor);

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      className={className}
      style={style}
      onError={handleError}
    />
  );
};

interface BackgroundImageWithFallbackProps {
  src: string | undefined | null;
  fallbackText?: string;
  fallbackBgColor?: string;
  fallbackTextColor?: string;
  className?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

export const BackgroundImageWithFallback: React.FC<BackgroundImageWithFallbackProps> = ({
  src,
  fallbackText = 'Image',
  fallbackBgColor = '7e1122',
  fallbackTextColor = 'fff',
  className = '',
  children,
  style,
}) => {
  const [hasError, setHasError] = useState(false);
  const [imgSrc, setImgSrc] = useState(src);

  React.useEffect(() => {
    if (!src) {
      setHasError(true);
      setImgSrc(generateFallbackUrl(fallbackText, fallbackBgColor, fallbackTextColor));
      return;
    }

    const img = new Image();
    img.onload = () => {
      setHasError(false);
      setImgSrc(src);
    };
    img.onerror = () => {
      setHasError(true);
      setImgSrc(generateFallbackUrl(fallbackText, fallbackBgColor, fallbackTextColor));
    };
    img.src = src;
  }, [src, fallbackText, fallbackBgColor, fallbackTextColor]);

  const effectiveSrc = imgSrc || generateFallbackUrl(fallbackText, fallbackBgColor, fallbackTextColor);

  return (
    <div
      className={className}
      style={{
        ...style,
        backgroundImage: `url('${effectiveSrc}')`,
      }}
    >
      {children}
    </div>
  );
};

export const getAvatarFallback = (name: string, size: number = 200) => {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=7e1122&color=fff&size=${size}`;
};

export const getPlaceholderImage = (seed: string, width: number = 400, height: number = 400) => {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(seed)}&background=560B18&color=F2E5C6&size=${Math.max(width, height)}&bold=true`;
};
