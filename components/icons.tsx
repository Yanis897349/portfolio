const paths = {
  arrow: "M5.5 18.5 18 6M6.5 6H18v11.5",
  up: "M12 20V4m-7 7 7-7 7 7",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3",
  mail: "M4.5 4.75h15A2.5 2.5 0 0 1 22 7.25v9.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 16.75v-9.5a2.5 2.5 0 0 1 2.5-2.5ZM3 6.5l7.6 5.45a2.4 2.4 0 0 0 2.8 0L21 6.5",
  copy: "M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2ZM16 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1",
  check: "m4 12 5 5L20 6",
  code: "M7 7 2 12l5 5m10-10 5 5-5 5M14.5 4l-5 16",
  chevron: "m6 9 6 6 6-6",
  list: "M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5",
  gallery: "M3 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM14 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1zM3 15a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM14 15a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1z",
};

export function Icon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Sparkles() {
  return (
    <svg className="name-sparkles" width="24" height="22" viewBox="0 0 24 22" fill="currentColor" aria-hidden="true">
      <path d="M8 5Q8 12 1 12Q8 12 8 19Q8 12 15 12Q8 12 8 5" />
      <path d="M17 0Q17 5 12 5Q17 5 17 10Q17 5 22 5Q17 5 17 0" />
      <path d="M19 14Q19 17.5 15.5 17.5Q19 17.5 19 21Q19 17.5 22.5 17.5Q19 17.5 19 14" />
    </svg>
  );
}

export function PaperPlane() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M2.5 9.3 21 3a.72.72 0 0 1 .92.91l-6.4 18.05a.72.72 0 0 1-1.32.08l-3.66-7.2 7.2-7.63-8.66 6.3-6.64-2.85a.72.72 0 0 1 .06-1.36Z" />
      <path d="m9.1 15.5.55 4.42 1.88-2.04-1.5-2.95Z" opacity=".65" />
    </svg>
  );
}

export function GitHubIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.57 11.57 0 0 0-3.66 22.55c.58.1.79-.25.79-.56l-.02-2.16c-3.22.7-3.9-1.36-3.9-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.57-.29-5.27-1.28-5.27-5.72 0-1.26.45-2.3 1.19-3.1-.12-.29-.51-1.47.11-3.06 0 0 .97-.31 3.18 1.19a11.02 11.02 0 0 1 5.8 0c2.21-1.5 3.18-1.19 3.18-1.19.63 1.59.23 2.77.12 3.06.74.8 1.18 1.84 1.18 3.1 0 4.45-2.71 5.42-5.29 5.71.42.36.79 1.07.79 2.16l-.01 3.17c0 .31.21.67.8.56A11.57 11.57 0 0 0 12 .7Z" />
    </svg>
  );
}

export function LinkedInIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M3.2 1.5h17.6a1.7 1.7 0 0 1 1.7 1.7v17.6a1.7 1.7 0 0 1-1.7 1.7H3.2a1.7 1.7 0 0 1-1.7-1.7V3.2a1.7 1.7 0 0 1 1.7-1.7Zm1.44 7.88v10h3.13v-10H4.64Zm-.25-3.15a1.82 1.82 0 1 0 3.64 0 1.82 1.82 0 1 0-3.64 0Zm5.4 3.15v10h3.12v-4.95c0-1.3.25-2.55 1.86-2.55 1.59 0 1.61 1.49 1.61 2.64v4.86h3.12v-5.47c0-2.69-.58-4.78-3.73-4.78-1.51 0-2.51.83-2.92 1.61h-.04V9.38H9.79Z" />
    </svg>
  );
}
