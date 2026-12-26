/** The skin-type face beside a group's heading, drawn as in the approved design. */
const MARKS: Record<string, React.ReactNode> = {
  dry: <path d="M13 28l4 3-3 4M35 27l-4 3 3 4M22 12l2 3-2 3" fill="none" stroke="#bd412e" strokeWidth="2" />,
  oily: <path d="M9 22a15 15 0 0 1 30 0v6a15 15 0 0 1-30 0z" fill="#ffd34d" />,
  combination: <path d="M13 16h22v5h-8v9h-6v-9h-8z" fill="#ffd34d" />,
  normal: null,
};

export default function GroupFace({ group }: { group: string }) {
  if (!(group in MARKS)) return null;
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" className="flex-none">
      <path d="M7 21a17 17 0 0 1 34 0v7a17 17 0 0 1-34 0z" fill="#fff" stroke="#16302d" strokeWidth="2" />
      {MARKS[group]}
      <circle cx="18" cy="24" r="2" fill="#16302d" />
      <circle cx="30" cy="24" r="2" fill="#16302d" />
      <path d="M19 33q5 4 10 0" fill="none" stroke="#16302d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
