// Le chiusure del salone: quali giorni coprono e come si dicono alle clienti.
import { chiusuraDel, chiusureFuture, chiusureValide, riapertura, erroreChiusura, avvisoChiusura, periodo } from './chiusure';

let ok = 0, ko = 0;
const check = (nome: string, atteso: any, avuto: any) => {
  const uguale = JSON.stringify(atteso) === JSON.stringify(avuto);
  console.log(uguale ? `  OK   ${nome}` : `  KO   ${nome}\n       atteso: ${JSON.stringify(atteso)}\n       avuto:  ${JSON.stringify(avuto)}`);
  uguale ? ok++ : ko++;
};

const ferie = { dal: '2026-12-24', al: '2027-01-06', motivo: 'Ferie' };
const elenco = [{ dal: '2027-04-25', al: '2027-04-25', motivo: 'Festa' }, ferie, { dal: 'rotto', al: '2026-01-01' }, { dal: '2026-05-10', al: '2026-05-01' }];

check('solo quelle scritte bene, in ordine', ['2026-12-24', '2027-04-25'], chiusureValide(elenco).map(c => c.dal));
check('il primo giorno è chiuso', 'Ferie', chiusuraDel(elenco, '2026-12-24')?.motivo);
check('l\'ultimo giorno è chiuso', 'Ferie', chiusuraDel(elenco, new Date(2027, 0, 6))?.motivo);
check('il giorno dopo è aperto', null, chiusuraDel(elenco, new Date(2027, 0, 7)));
check('il giorno prima è aperto', null, chiusuraDel(elenco, '2026-12-23'));
check('un giorno solo', 'Festa', chiusuraDel(elenco, '2027-04-25')?.motivo);
check('niente chiusure: sempre aperto', null, chiusuraDel(undefined, '2026-12-25'));
check('riapertura a cavallo d\'anno', '2027-01-07', riapertura(ferie));
check('riapertura a fine mese', '2027-03-01', riapertura({ dal: '2027-02-20', al: '2027-02-28' }));
check('le future, non quelle finite', ['2026-12-24', '2027-04-25'], chiusureFuture(elenco, '2026-12-27').map(c => c.dal));
check('finite tutte', [], chiusureFuture(elenco, '2027-05-01'));
check('errore: date mancanti', true, !!erroreChiusura('', '2027-01-01', '2026-12-01'));
check('errore: al prima di dal', true, !!erroreChiusura('2027-01-05', '2027-01-01', '2026-12-01'));
check('errore: già finita', true, !!erroreChiusura('2026-11-01', '2026-11-03', '2026-12-01'));
check('va bene', '', erroreChiusura('2026-12-24', '2027-01-06', '2026-12-01'));
check('periodo di più giorni', 'dal 24/12 al 6/1', periodo(ferie));
check('periodo di un giorno', 'il 25/4', periodo({ dal: '2027-04-25', al: '2027-04-25' }));
check('avviso ferie', 'Siamo chiusi per ferie dal 24/12 al 6/1: riapriamo il 7/1.', avvisoChiusura(ferie));
check('avviso con altro motivo', 'Siamo chiusi (Festa) il 25/4: riapriamo il 26/4.', avvisoChiusura({ dal: '2027-04-25', al: '2027-04-25', motivo: 'Festa' }));
check('avviso senza motivo', 'Siamo chiusi dal 1/8 al 20/8: riapriamo il 21/8.', avvisoChiusura({ dal: '2027-08-01', al: '2027-08-20' }));

console.log(`\n${ok} passate, ${ko} fallite`);
process.exit(ko ? 1 : 0);
