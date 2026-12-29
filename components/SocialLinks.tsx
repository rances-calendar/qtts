const socials = [
  { name: 'Instagram', href: 'https://www.instagram.com/qtts.cr/', icon: '/social/instagram.svg' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@qtts.cr', icon: '/social/tiktok.svg' },
] as const;

export function SocialLinks({ className = '' }: { className?: string }) {
  return <nav className={`social-links ${className}`} aria-label="Redes sociales de QTTs">
    {socials.map(({ name, href, icon }) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`QTTs en ${name} (@qtts.cr)`}><img src={icon} width={22} height={22} alt="" aria-hidden="true" /><strong>{name}</strong><small>@qtts.cr</small></a>)}
  </nav>;
}
