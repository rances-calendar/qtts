export const provinces = ['San José', 'Alajuela', 'Cartago', 'Heredia', 'Guanacaste', 'Puntarenas', 'Limón'] as const;

export type PublicIdentity = { nickname: string; province: string };

export function validatePublicIdentity(nickname: unknown, province: unknown): PublicIdentity {
  if (typeof nickname !== 'string' || typeof province !== 'string') throw new Error('Revisá el apodo y la provincia');
  const clean = nickname.trim().normalize('NFC');
  if ([...clean].length < 3 || [...clean].length > 30 || !/^[\p{L}\p{N} ._'-]+$/u.test(clean)) {
    throw new Error('Usá un apodo de 3 a 30 caracteres: letras, números, espacios, punto, guion o apóstrofo.');
  }
  if (!provinces.includes(province as typeof provinces[number])) throw new Error('Elegí una provincia');
  return { nickname: clean, province };
}

export function isRunId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
