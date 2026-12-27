'use client';

// Le chiusure del salone (ferie, festività), in Impostazioni → Orari.
//
// Si guardano in un elenco e si aggiungono in una finestra a parte, come
// ogni modifica. In quei giorni la prenotazione online non propone orari,
// il server rifiuta le richieste, e agenda e Rosy sanno che si è chiusi.

import { useEffect, useState } from 'react';
import { CalendarOff, Plus, Trash2, X, Loader2, AlertCircle } from 'lucide-react';
import { salonApi } from '@/lib/api-client';
import { Chiusura, chiusureFuture, chiusureValide, erroreChiusura, avvisoChiusura, periodo, chiave } from '@/lib/chiusure';

const MOTIVI = ['Ferie', 'Festività', 'Chiusura straordinaria'];

export default function ChiusureSalone({ iniziali, onCambiate }: { iniziali?: any; onCambiate?: (c: Chiusura[]) => void }) {
  const [chiusure, setChiusure] = useState<Chiusura[]>(() => chiusureValide(iniziali));
  const [aperta, setAperta] = useState(false);
  const [dal, setDal] = useState('');
  const [al, setAl] = useState('');
  const [motivo, setMotivo] = useState('Ferie');
  const [salvo, setSalvo] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [daTogliere, setDaTogliere] = useState<Chiusura | null>(null);

  useEffect(() => { setChiusure(chiusureValide(iniziali)); }, [iniziali]);

  const future = chiusureFuture(chiusure);

  const salva = async (nuove: Chiusura[]) => {
    setSalvo(true);
    setErrore(null);
    try {
      // Si tengono solo quelle non ancora finite: le vecchie non servono più.
      const pulite = chiusureFuture(nuove);
      await salonApi.updateSettings({ chiusure: pulite });
      setChiusure(pulite);
      onCambiate?.(pulite);
      return true;
    } catch (err: any) {
      setErrore(err?.message || 'Non sono riuscito a salvare.');
      return false;
    } finally {
      setSalvo(false);
    }
  };

  const apri = () => {
    const oggi = chiave(new Date());
    setDal(oggi); setAl(oggi); setMotivo('Ferie'); setErrore(null); setAperta(true);
  };

  const aggiungi = async () => {
    const problema = erroreChiusura(dal, al);
    if (problema) { setErrore(problema); return; }
    if (await salva([...chiusure, { dal, al, motivo: motivo.trim() || undefined } as Chiusura])) setAperta(false);
  };

  return (
    <div className="pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2"><CalendarOff size={18} className="text-fuchsia-600" /> Chiusure e ferie</h3>
        <button onClick={apri} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-sm font-medium">
          <Plus size={16} /> Chiudi il salone
        </button>
      </div>
      <p className="text-sm text-zinc-500 mb-4">
        Nei giorni di chiusura la prenotazione online non propone orari e mostra l'avviso alle clienti. Non serve bloccare le operatrici una per una.
      </p>

      {future.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-zinc-300 text-sm text-zinc-500 text-center">Nessuna chiusura in programma.</div>
      ) : (
        <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
          {future.map(c => (
            <li key={`${c.dal}-${c.al}`} className="flex items-center gap-3 px-4 py-3 bg-white">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-900">{c.motivo || 'Chiuso'} · {periodo(c)}</p>
                <p className="text-xs text-zinc-500 truncate">Le clienti leggono: «{avvisoChiusura(c)}»</p>
              </div>
              <button onClick={() => setDaTogliere(c)} className="p-2 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50" aria-label={`Togli la chiusura ${periodo(c)}`}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {aperta && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60" onClick={() => !salvo && setAperta(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-zinc-100 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-zinc-900">Chiudi il salone</h3>
                <p className="text-sm text-zinc-500 mt-0.5">Dal primo all'ultimo giorno di chiusura, compresi.</p>
              </div>
              <button onClick={() => setAperta(false)} className="p-1 text-zinc-400 hover:text-zinc-900" aria-label="Chiudi"><X size={20} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium text-zinc-600">Dal
                  <input type="date" value={dal} onChange={e => { setDal(e.target.value); if (!al || e.target.value > al) setAl(e.target.value); }}
                    className="mt-1 w-full px-3 py-2.5 border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:border-fuchsia-500" />
                </label>
                <label className="text-sm font-medium text-zinc-600">Al
                  <input type="date" value={al} min={dal} onChange={e => setAl(e.target.value)}
                    className="mt-1 w-full px-3 py-2.5 border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:border-fuchsia-500" />
                </label>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-600 mb-1.5">Motivo</p>
                <div className="flex flex-wrap gap-2">
                  {MOTIVI.map(m => (
                    <button key={m} type="button" onClick={() => setMotivo(m)}
                      className={`px-3 py-1.5 rounded-full text-sm border ${motivo === m ? 'bg-fuchsia-50 border-fuchsia-400 text-fuchsia-800' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              {dal && al && !erroreChiusura(dal, al) && (
                <p className="text-sm text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg p-3">Le clienti leggeranno: «{avvisoChiusura({ dal, al, motivo })}»</p>
              )}
              {errore && <p className="text-sm text-red-600 flex items-center gap-1.5"><AlertCircle size={15} /> {errore}</p>}
            </div>
            <div className="p-5 border-t border-zinc-100 flex gap-2">
              <button onClick={() => setAperta(false)} className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 font-medium text-zinc-700">Annulla</button>
              <button onClick={aggiungi} disabled={salvo} className="flex-1 px-4 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                {salvo && <Loader2 size={16} className="animate-spin" />} Salva chiusura
              </button>
            </div>
          </div>
        </div>
      )}

      {daTogliere && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60" onClick={() => !salvo && setDaTogliere(null)}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-zinc-900">Togliere la chiusura?</h3>
            <p className="text-sm text-zinc-500 mt-1">{daTogliere.motivo || 'Chiuso'} {periodo(daTogliere)}: in quei giorni si tornerà a prenotare online secondo i turni.</p>
            {errore && <p className="mt-2 text-sm text-red-600">{errore}</p>}
            <div className="mt-5 flex gap-2">
              <button onClick={() => setDaTogliere(null)} className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 font-medium text-zinc-700">Annulla</button>
              <button
                onClick={async () => { if (await salva(chiusure.filter(c => !(c.dal === daTogliere.dal && c.al === daTogliere.al)))) setDaTogliere(null); }}
                disabled={salvo}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold disabled:opacity-50"
              >
                Togli
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
