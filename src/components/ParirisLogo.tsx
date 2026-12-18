import React from 'react';

interface ParirisLogoProps {
  className?: string;
}

export const ParirisLogo: React.FC<ParirisLogoProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Pariris IELTS Reading Logo"
    >
      {/* Rounded Editorial Badge */}
      <rect width="36" height="36" rx="9" fill="#DB2777" />

      {/* Open Book / Page Silhouette */}
      <path
        d="M8.5 11.5C8.5 10.3954 9.39543 9.5 10.5 9.5H16.5C17.3284 9.5 18 10.1716 18 11V25.5C18 24.6716 17.3284 24 16.5 24H10.5C9.39543 24 8.5 23.1046 8.5 22V11.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M27.5 11.5C27.5 10.3954 26.6046 9.5 25.5 9.5H19.5C18.6716 9.5 18 10.1716 18 11V25.5C18 24.6716 18.6716 24 19.5 24H25.5C26.6046 24 27.5 23.1046 27.5 22V11.5Z"
        fill="#FDF2F8"
      />

      {/* Pastel Pink Highlighted Evidence Lines */}
      <rect x="10.5" y="13" width="5.2" height="2" rx="1" fill="#FBCFE8" />
      <rect x="10.5" y="16.8" width="4.2" height="1.6" rx="0.8" fill="#E4E4E7" />
      <rect x="20.3" y="13" width="5" height="1.6" rx="0.8" fill="#E4E4E7" />
      <rect x="20.3" y="16.8" width="5.2" height="2" rx="1" fill="#FBCFE8" />

      {/* Subtle Bookmark Ribbon */}
      <path d="M22.5 9.5H25V14L23.75 12.9L22.5 14V9.5Z" fill="#BE185D" />
    </svg>
  );
};
