// Lecture audio par la synthèse vocale du navigateur (speechSynthesis), voix française si présente.
// Rien n'est envoyé ailleurs. Si l'API manque, `disponible` vaut false et l'interface se désactive.

/** Découpe un texte en morceaux courts : certains navigateurs coupent les énoncés trop longs. */
export function decouper(texte, max = 200) {
  const morceaux = [];
  for (const phrase of String(texte).replace(/\s+/g, " ").split(/(?<=[.!?:;])\s+/)) {
    let reste = phrase.trim();
    while (reste.length > max) {
      const coupe = Math.max(reste.lastIndexOf(", ", max), reste.lastIndexOf(" ", max));
      const i = coupe > 40 ? coupe + 1 : max;
      morceaux.push(reste.slice(0, i).trim());
      reste = reste.slice(i).trim();
    }
    if (reste) morceaux.push(reste);
  }
  return morceaux;
}

export function creerLecteur(surChangement = () => {}) {
  const synth = globalThis.speechSynthesis;
  const disponible = Boolean(synth && typeof globalThis.SpeechSynthesisUtterance === "function");
  let voix = null;
  let enCours = false;
  let session = 0;

  const choisirVoix = () => {
    const toutes = synth.getVoices();
    voix = toutes.find((v) => /^fr(-|_|$)/i.test(v.lang) && v.localService) ?? toutes.find((v) => /^fr/i.test(v.lang)) ?? null;
  };
  if (disponible) {
    choisirVoix();
    synth.addEventListener?.("voiceschanged", choisirVoix);
  }

  const etat = (v) => {
    enCours = v;
    surChangement(v);
  };

  function arreter() {
    if (!disponible) return;
    session += 1;
    synth.cancel();
    etat(false);
  }

  function lire(texte) {
    if (!disponible) return;
    arreter();
    const morceaux = decouper(texte);
    if (!morceaux.length) return;
    const ma = session;
    morceaux.forEach((m, i) => {
      const u = new SpeechSynthesisUtterance(m);
      u.lang = "fr-FR";
      if (voix) u.voice = voix;
      u.rate = 1;
      if (i === morceaux.length - 1) u.onend = () => ma === session && etat(false);
      u.onerror = () => ma === session && etat(false);
      synth.speak(u);
    });
    etat(true);
  }

  return {
    disponible,
    get enCours() {
      return enCours;
    },
    get voixFrancaise() {
      return Boolean(voix);
    },
    lire,
    arreter,
    detruire() {
      arreter();
      if (disponible) synth.removeEventListener?.("voiceschanged", choisirVoix);
    },
  };
}
