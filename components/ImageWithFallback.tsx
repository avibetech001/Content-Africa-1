import React, { useState, useMemo } from 'react';

interface ImageWithFallbackProps {
  src: string | undefined | null;
  alt: string;
  className?: string;
  fallbackText?: string;
  fallbackBgColor?: string;
  fallbackTextColor?: string;
  style?: React.CSSProperties;
  fallbackIndex?: number;
}

const CREATOR_FALLBACK_IMAGES = [
  '/attached_assets/generated_images/african_male_creator_portrait.png',
  '/attached_assets/generated_images/african_female_creator_portrait.png',
  '/attached_assets/generated_images/mature_african_male_creator.png',
  '/attached_assets/generated_images/african_female_fashion_influencer.png',
  '/attached_assets/generated_images/african_tech_content_creator.png',
  '/attached_assets/generated_images/african_lifestyle_blogger_portrait.png',
];

const getCreatorFallbackImage = (seed?: string | number): string => {
  if (typeof seed === 'number') {
    return CREATOR_FALLBACK_IMAGES[seed % CREATOR_FALLBACK_IMAGES.length];
  }
  if (seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      const char = seed.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return CREATOR_FALLBACK_IMAGES[Math.abs(hash) % CREATOR_FALLBACK_IMAGES.length];
  }
  return CREATOR_FALLBACK_IMAGES[Math.floor(Math.random() * CREATOR_FALLBACK_IMAGES.length)];
};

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
  fallbackIndex,
}) => {
  const [hasError, setHasError] = useState(false);
  const [imgSrc, setImgSrc] = useState(src);
  
  const stableFallback = useMemo(() => {
    return getCreatorFallbackImage(fallbackIndex ?? fallbackText ?? alt);
  }, [fallbackIndex, fallbackText, alt]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(stableFallback);
    }
  };

  const effectiveSrc = imgSrc || stableFallback;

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
  fallbackIndex?: number;
}

export const BackgroundImageWithFallback: React.FC<BackgroundImageWithFallbackProps> = ({
  src,
  fallbackText = 'Image',
  fallbackBgColor = '7e1122',
  fallbackTextColor = 'fff',
  className = '',
  children,
  style,
  fallbackIndex,
}) => {
  const [hasError, setHasError] = useState(false);
  const [imgSrc, setImgSrc] = useState(src);

  const stableFallback = useMemo(() => {
    return getCreatorFallbackImage(fallbackIndex ?? fallbackText);
  }, [fallbackIndex, fallbackText]);

  React.useEffect(() => {
    if (!src) {
      setHasError(true);
      setImgSrc(stableFallback);
      return;
    }

    const img = new Image();
    img.onload = () => {
      setHasError(false);
      setImgSrc(src);
    };
    img.onerror = () => {
      setHasError(true);
      setImgSrc(stableFallback);
    };
    img.src = src;
  }, [src, stableFallback]);

  const effectiveSrc = imgSrc || stableFallback;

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

export { CREATOR_FALLBACK_IMAGES, getCreatorFallbackImage };
