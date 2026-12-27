// Le chiusure del salone: ferie, festività, giorni in cui non si lavora.
//
// Si scrivono una volta sola per tutto il salone (dal giorno al giorno), sul
// documento del salone, in `chiusure`. In quei giorni:
// - la prenotazione online non propone orari e lo dice in chiaro;
// - il server rifiuta comunque le richieste per quei giorni;
// - l'agenda e Rosy sanno che il salone è chiuso.
// Prima l'unico modo era bloccare ogni operatrice giorno per giorno.

export interface Chiusura {
  dal: string;   // "AAAA-MM-GG", compreso
  al: string;    // "AAAA-MM-GG", compreso
  motivo?: string;
}

const DATA = /^\d{4}-\d{2}-\d{2}$/;

/** "2026-12-24": la data sull'orologio di chi guarda. */
export function chiave(d: Date | string): string {
  if (typeof d === 'string') return d.slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Solo le chiusure scritte bene, in ordine di data. */
export function chiusureValide(elenco: any): Chiusura[] {
  return (Array.isArray(elenco) ? elenco : [])
    .filter(c => c && DATA.test(c.dal) && DATA.test(c.al) && c.dal <= c.al)
    .map(c => ({ dal: c.dal, al: c.al, ...(c.motivo ? { motivo: String(c.motivo).slice(0, 60) } : {}) }))
    .sort((a, b) => a.dal.localeCompare(b.dal));
}

/** La chiusura che copre quel giorno, se c'è. */
export function chiusuraDel(elenco: any, giorno: Date | string): Chiusura | null {
  const k = chiave(giorno);
  return chiusureValide(elenco).find(c => c.dal <= k && k <= c.al) || null;
}

/** Il giorno dopo la fine della chiusura: quando si riapre. */
export function riapertura(c: Chiusura): string {
  const [a, m, g] = c.al.split('-').map(Number);
  return chiave(new Date(a, m - 1, g + 1));
}

/** Le chiusure non ancora finite, dalla prima che arriva. */
export function chiusureFuture(elenco: any, oggi: Date | string = new Date()): Chiusura[] {
  const k = chiave(oggi);
  return chiusureValide(elenco).filter(c => c.al >= k);
}

/** Che cosa non va in una chiusura scritta a mano. Vuoto = va bene. */
export function erroreChiusura(dal: string, al: string, oggi: Date | string = new Date()): string {
  if (!DATA.test(dal) || !DATA.test(al)) return 'Scegli il primo e l\'ultimo giorno di chiusura.';
  if (al < dal) return 'L\'ultimo giorno deve venire dopo il primo.';
  if (al < chiave(oggi)) return 'Questa chiusura è già finita.';
  return '';
}

const breve = (k: string) => {
  const [, m, g] = k.split('-').map(Number);
  return `${g}/${m}`;
};

/** "dal 24/12 al 6/1", o "il 24/12" se è un giorno solo. */
export function periodo(c: Chiusura): string {
  return c.dal === c.al ? `il ${breve(c.dal)}` : `dal ${breve(c.dal)} al ${breve(c.al)}`;
}

/** La frase per le clienti: "Siamo chiusi per ferie dal 24/12 al 6/1: riapriamo il 7/1." */
export function avvisoChiusura(c: Chiusura): string {
  const motivo = (c.motivo || '').trim().toLowerCase();
  const perche = !motivo || motivo === 'chiuso' || motivo === 'chiusura' ? ''
    : motivo === 'ferie' ? ' per ferie'
    : ` (${c.motivo})`;
  return `Siamo chiusi${perche} ${periodo(c)}: riapriamo il ${breve(riapertura(c))}.`;
}
