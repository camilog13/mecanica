/**
 * Isotipo de Appriete: una tuerca hexagonal amarilla con la flecha de giro del apriete
 * alrededor del perno. Amarillo de seguridad sobre tinta.
 */
export default function Marca({ tam = 30 }: { tam?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={tam} height={tam} aria-hidden="true">
      <path d="M32 3 57 17.5v29L32 61 7 46.5v-29Z" fill="#F3C300" />
      <path d="M41.3 20.9A14.5 14.5 0 1 1 20.1 23.7" fill="none" stroke="#17262F" strokeWidth="5.5" />
      <path d="M23.0 19.6L23.1 30.7L12.5 23.3Z" fill="#17262F" />
      <circle cx="32" cy="32" r="5" fill="#17262F" />
    </svg>
  );
}
