type BrandLogoProps = { className?: string; linked?: boolean };

export const BRAND_LOGO_SRC = '/brand/qtts-logo.png';
export const BRAND_LOGO_ALT = 'QTTs — ¿Qué tan tico sos?';

export function BrandLogo({ className = '', linked = false }: BrandLogoProps) {
  const image = <img className={`brand-logo ${className}`.trim()} src={BRAND_LOGO_SRC} alt={BRAND_LOGO_ALT} width={1672} height={941} />;
  return linked ? <a className="brand-logo-link" href="/" aria-label="Ir al inicio de QTTs">{image}</a> : image;
}
