/** Isotipo: tuerca hexagonal con una flecha de avance (un paso a la vez). */
export default function Marca({ tam = 30 }: { tam?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={tam} height={tam} aria-hidden="true">
      <path d="M32 3 57 17.5v29L32 61 7 46.5v-29Z" fill="#F3C300" />
      <circle cx="32" cy="32" r="15" fill="#17262F" />
      <path d="m28 24 9 8-9 8" fill="none" stroke="#F3C300" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
