const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 2v12M2 8h12" {...stroke} strokeWidth="2.2" />
  </svg>
);

export const PencilIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path d="M3 15l1-4L12.5 2.5a1.4 1.4 0 012 0l1 1a1.4 1.4 0 010 2L7 14l-4 1z" {...stroke} strokeWidth="1.8" />
  </svg>
);

export const ArrowDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 3v10M4 9l4 4 4-4" {...stroke} strokeWidth="2" />
  </svg>
);

export const ArrowLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M11 7H3M6 4L3 7l3 3" {...stroke} strokeWidth="2" />
  </svg>
);

export const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M3 7h8M8 4l3 3-3 3" {...stroke} strokeWidth="2" />
  </svg>
);

export const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M2 12l.8-3L9.5 2.3a1 1 0 011.4 0l.8.8a1 1 0 010 1.4L5 11.2z" {...stroke} strokeWidth="1.5" />
  </svg>
);

export const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M3 4h8M5.5 4V2.5h3V4M4 4l.6 8h4.8L10 4" {...stroke} strokeWidth="1.5" />
  </svg>
);

export const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M7 12.5a5.5 5.5 0 100-11 5.5 5.5 0 000 11zM11 11l3.5 3.5" {...stroke} strokeWidth="1.8" />
  </svg>
);

export const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" {...stroke} strokeWidth="1.8" />
  </svg>
);
