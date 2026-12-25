/** Side view of a small shuttle, nose to the right. */
export default function Spaceship({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
      <path className="ship-flame" d="M13 15.5 1 20l12 4.5z" fill="#ffb454" />
      <path d="M20 14 11 3h8l14 9zM20 26l-9 11h8l14-9z" fill="#8fa6be" />
      <path d="M12 14c0-1.6 1.2-2.8 2.8-3C31 9 46 11 61.500 19.200a.9.9 0 0 1 0 1.600C46 29 31 31 14.800 29a2.900 2.900 0 0 1-2.800-3z" fill="#eef4fa" />
      <path d="M12 21.500h49.800a.9.9 0 0 1-.3-.7C46 29 31 31 14.800 29a2.900 2.900 0 0 1-2.800-3z" fill="#b9c9d9" />
      <path d="M38 14.200c5.200.6 9.800 2 13.600 4-4.600 1.300-9.700 1.500-14.600.6-2.600-.5-2.300-4.900 1-4.600z" fill="#12395f" />
      <circle cx="21" cy="17.800" r="1.700" fill="#12395f" />
      <circle cx="28" cy="17.800" r="1.700" fill="#12395f" />
    </svg>
  );
}
