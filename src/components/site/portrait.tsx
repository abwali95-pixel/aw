/* eslint-disable @next/next/no-img-element -- admin-uploaded images can live on any storage host */
export function Silhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 180" className={className} aria-hidden="true">
      <circle cx="100" cy="62" r="38" fill="currentColor" />
      <path d="M20 180c6-52 40-78 80-78s74 26 80 78z" fill="currentColor" />
    </svg>
  );
}

export function Portrait({ photoUrl, alt, status }: { photoUrl: string | null; alt: string; status?: string | null }) {
  return (
    <div className="portrait">
      {photoUrl ? <img src={photoUrl} alt={alt} /> : <Silhouette className="placeholder" />}
      {status ? <span className="status"><i />{status}</span> : null}
    </div>
  );
}
