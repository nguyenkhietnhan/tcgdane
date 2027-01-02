/** Our copy of a set's logo; without one, a soft box of the same size, so tiles stay level. */
export function SetLogo({ name, url }: { name: string; url: string | null }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- our stored copy, served as it is
    <img src={url} alt="" loading="lazy" className="block h-16 w-full object-contain" />
  ) : (
    <span aria-hidden="true" title={name} className="block h-16 w-full rounded-control bg-soft" />
  );
}
