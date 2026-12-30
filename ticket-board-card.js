/*
 * Ticket-Board für Home Assistant – Kily's World (https://kilysworld.com)
 * Ein Kanban-Board für alles, was im Haus zu tun ist. Die Tickets liegen in einer ganz
 * normalen To-do-Liste von Home Assistant (z. B. „Lokales To-do“) – keine Skripte,
 * keine configuration.yaml, in jeder Sicherung enthalten.
 *
 * type: custom:ticket-board-card
 * entity: todo.hausmeisterei          # Pflicht
 * personen: [person.anna, person.ben] # optional: Zuständige/Filter
 * titel: Hausmeisterei                # optional (oder title)
 * archiv: 6                           # optional: so viele Erledigte sichtbar (oder archive)
 * spalten:                            # optional: eigene Spaltennamen (oder columns), seit 1.2.0
 *   neu: Ideen                        #   Schlüssel: neu, beredet, arbeit, abnahme, erledigt
 *                                      #   seit 1.6.0 auch inbox, discussing, in_progress, review, done
 * anordnung: untereinander            # optional: auf dem Handy Spalten untereinander statt
 *                                      #   wischen (oder layout: stacked), seit 1.3.0
 *                                      # personen geht auch als people
 * sprache: fr                         # optional: de, en oder fr (oder language), sonst wie Home Assistant, seit 1.4.0
 * eingeklappt: handy                  # optional: einklappbar (oder collapsed), seit 1.4.0 – ja (startet zu),
 *                                      #   nein (startet offen) oder handy (zu auf dem Handy, offen am PC)
 * spalten_aus: [beredet, abnahme]     # optional: Spalten ausblenden (oder hidden_columns), seit 1.5.0 –
 *                                      #   beredet, arbeit, abnahme; Tickets darin stehen in der Spalte davor
 * filter: meine                       # optional: womit das Board startet (oder default_filter), seit 1.6.0 –
 *                                      #   meine (mine), alle (all) oder eine Person aus personen
 * betrifft: true                      # optional: Feld „Betrifft“ am Ticket (oder affects), seit 1.6.0 – Geräte,
 *                                      #   Dashboards oder freier Text, auch mehrere. Beitrag von MoMa-web
 * gruppen: true                       # optional: Leiste mit Gruppen im Kopf (oder groups), seit 1.9.0 – true, eine
 *                                      #   Liste [Dach, Garten] oder mit Symbol „Dach: mdi:home-roof“. Wunsch von RB
 * nur_eingabe: true                   # optional: nur die Maske für neue Tickets, kein Board (oder form_only), seit 1.7.0
 * Seit 1.8.0 geht alles auch ohne YAML: Karte bearbeiten, dann öffnet sich das Formular. Beitrag von MoMa-web
 * Seit 1.9.0 werden Links in der Beschreibung antippbar, auch direkt auf der Karte (Wunsch jufri99-de).
 * Seit 1.3.0 kann ein Ticket mehreren Personen gehören (im Dialog mehrere antippen).
 *
 * MIT-Lizenz · https://github.com/johnkily/ticket-board-card
 */
const TB_VERSION = "1.9.0";
const TB_MARKE = "\n\n⚙ ";
const TB_PFAD = /^\/(?![\/\\])[^\s\\]*$/;   // Absprung nur innerhalb von Home Assistant

const TB_TEXTE = {
  de: {
    spalten: { neu: "Reingerotzt", beredet: "Wird beredet", arbeit: "In Arbeit", abnahme: "Abnahme", erledigt: "Erledigt" },
    prio: { 1: "Irgendwann", 2: "Diese Woche", 3: "Brennt" },
    alle: "Alle", ich: "Meine", suche: "Suchen …", neu: "Neues Ticket", titel: "Was ist zu tun?",
    beschreibung: "Beschreibung", status: "Status", prioritaet: "Wie eilig?", zustaendig: "Wer kümmert sich?",
    niemand: "Offen", herz: "Wie wichtig?", faellig: "Fällig", keinTermin: "Kein Termin", woche: "In 1 Woche",
    zweiWochen: "In 2 Wochen", monat: "In 1 Monat", speichern: "Speichern", anlegen: "Anlegen", loeschen: "Löschen",
    loeschenFrage: "Ticket wirklich löschen?", schliessen: "Schließen", kommentar: "Kommentar …", senden: "Senden",
    verlauf: "Verlauf", angelegt: "angelegt", statusAuf: "Status →", abnahmeDurch: "Abnahme durch", mehr: "Alle %n anzeigen",
    weniger: "Weniger anzeigen", leer: "Nichts zu tun 🎉", ueberfaellig: "überfällig", heute: "heute", morgen: "morgen",
    fehlt: "Entität nicht gefunden: ",
    keineListe: "Die To-do-Liste „%e“ gibt es noch nicht. So legst du sie an: Einstellungen → Geräte & Dienste → Integration hinzufügen → „Lokales To-do“. Heißt deine Liste anders, trag ihren Namen hinter entity: ein.",
    vorhanden: "Deine Listen: ", kein: "Bitte eine To-do-Liste angeben (entity: todo.…)", gewuenscht: "Gewünscht von", eingetragen: "Eingetragen 🎉", einklappen: "Einklappen", ausklappen: "Board öffnen",
    betrifft: "Betrifft (optional)", betrifftSuche: "Gerät oder Dashboard suchen, freier Text …", betrifftWeg: "Entfernen", betrifftHin: "Öffnen", betrifftText: "„%n“ als Text hinzufügen", betrifftNur: "Nur „%n“ zeigen",
    dashboard: "Dashboard", ansicht: "Ansicht", uebersicht: "Übersicht", verlassen: "Nicht gespeicherte Eingaben gehen verloren. Trotzdem öffnen?",
    gruppe: "Gruppe", linkHin: "Link öffnen",
  },
  en: {
    spalten: { neu: "Inbox", beredet: "Discussing", arbeit: "In progress", abnahme: "Review", erledigt: "Done" },
    prio: { 1: "Someday", 2: "This week", 3: "Urgent" },
    alle: "All", ich: "Mine", suche: "Search …", neu: "New ticket", titel: "What needs doing?",
    beschreibung: "Description", status: "Status", prioritaet: "How urgent?", zustaendig: "Who takes care?",
    niemand: "Open", herz: "How important?", faellig: "Due", keinTermin: "No date", woche: "In 1 week",
    zweiWochen: "In 2 weeks", monat: "In 1 month", speichern: "Save", anlegen: "Create", loeschen: "Delete",
    loeschenFrage: "Really delete this ticket?", schliessen: "Close", kommentar: "Comment …", senden: "Send",
    verlauf: "History", angelegt: "created", statusAuf: "Status →", abnahmeDurch: "Review by", mehr: "Show all %n",
    weniger: "Show less", leer: "Nothing to do 🎉", ueberfaellig: "overdue", heute: "today", morgen: "tomorrow",
    fehlt: "Entity not found: ",
    keineListe: "The to-do list “%e” doesn't exist yet. To create it: Settings → Devices & services → Add integration → “Local To-do”. If your list has another name, put it after entity:.",
    vorhanden: "Your lists: ", kein: "Please set a to-do list (entity: todo.…)", gewuenscht: "Requested by", eingetragen: "Added 🎉", einklappen: "Collapse", ausklappen: "Open board",
    betrifft: "Affects (optional)", betrifftSuche: "Search device or dashboard, or free text …", betrifftWeg: "Remove", betrifftHin: "Open", betrifftText: "Add “%n” as text", betrifftNur: "Only show “%n”",
    dashboard: "Dashboard", ansicht: "View", uebersicht: "Overview", verlassen: "Unsaved changes will be lost. Open anyway?",
    gruppe: "Group", linkHin: "Open link",
  },
  fr: {
    spalten: { neu: "À trier", beredet: "En discussion", arbeit: "En cours", abnahme: "À valider", erledigt: "Terminé" },
    prio: { 1: "Un jour", 2: "Cette semaine", 3: "Urgent" },
    alle: "Tous", ich: "Les miens", suche: "Rechercher …", neu: "Nouveau ticket", titel: "Que faut-il faire ?",
    beschreibung: "Description", status: "Statut", prioritaet: "Quelle urgence ?", zustaendig: "Qui s'en occupe ?",
    niemand: "Personne", herz: "Quelle importance ?", faellig: "Échéance", keinTermin: "Pas de date", woche: "Dans 1 semaine",
    zweiWochen: "Dans 2 semaines", monat: "Dans 1 mois", speichern: "Enregistrer", anlegen: "Créer", loeschen: "Supprimer",
    loeschenFrage: "Vraiment supprimer ce ticket ?", schliessen: "Fermer", kommentar: "Commentaire …", senden: "Envoyer",
    verlauf: "Historique", angelegt: "créé", statusAuf: "Statut →", abnahmeDurch: "Validation par", mehr: "Afficher les %n",
    weniger: "Afficher moins", leer: "Rien à faire 🎉", ueberfaellig: "en retard", heute: "aujourd'hui", morgen: "demain",
    fehlt: "Entité introuvable : ",
    keineListe: "La liste de tâches « %e » n'existe pas encore. Pour la créer : Paramètres → Appareils et services → Ajouter une intégration → « Liste de tâches ». Si ta liste porte un autre nom, indique-le après entity:.",
    vorhanden: "Tes listes : ", kein: "Merci d'indiquer une liste de tâches (entity: todo.…)", gewuenscht: "Demandé par", eingetragen: "Ajouté 🎉", einklappen: "Replier", ausklappen: "Ouvrir le tableau",
    betrifft: "Concerne (facultatif)", betrifftSuche: "Rechercher un appareil ou tableau de bord, ou texte libre …", betrifftWeg: "Retirer", betrifftHin: "Ouvrir", betrifftText: "Ajouter « %n » comme texte", betrifftNur: "Afficher seulement « %n »",
    dashboard: "Tableau de bord", ansicht: "Vue", uebersicht: "Aperçu", verlassen: "Les modifications non enregistrées seront perdues. Ouvrir quand même ?",
    gruppe: "Groupe", linkHin: "Ouvrir le lien",
  },
};

// Englische Spaltenschlüssel (1.6.0, Wunsch hampit, Issue #6): nur in der Konfiguration, gespeichert bleibt der deutsche
const TB_EN = { inbox: "neu", discussing: "beredet", in_progress: "arbeit", review: "abnahme", done: "erledigt" };
const tbSchluessel = (k) => { const s = String(k).trim().toLowerCase().replace(/[\s-]+/g, "_"); return TB_EN[s] || s; };

const TB_SPALTEN = [
  { key: "neu", icon: "mdi:inbox-arrow-down", farbe: "#90a4ae" },
  { key: "beredet", icon: "mdi:chat-processing-outline", farbe: "#4fc3f7" },
  { key: "arbeit", icon: "mdi:hammer-wrench", farbe: "#ffb74d" },
  { key: "abnahme", icon: "mdi:clipboard-check-outline", farbe: "#ce93d8" },
  { key: "erledigt", icon: "mdi:check-circle-outline", farbe: "#81c784" },
];
const TB_PRIO = { 1: "#78909c", 2: "#ffb74d", 3: "#ef5350" };

// Links im Text eines Tickets (1.9.0, Wunsch jufri99-de, ha-blueprints Diskussion #11): nur http und https,
// Satzzeichen am Ende gehören nicht dazu, eine Klammer nur, wenn sie im Link auch aufgeht
function tbLinks(text) {
  const aus = [];
  for (let l of String(text || "").match(/https?:\/\/[^\s<>"'`]+/gi) || []) {
    for (;;) {
      const k = l.replace(/[.,;:!?…*“”„»«]+$/, "").replace(/[)\]}]$/, (z) => { const a = { ")": "(", "]": "[", "}": "{" }[z]; return l.split(a).length >= l.split(z).length ? z : ""; });
      if (k === l) break;
      l = k;
    }
    try {
      const u = new URL(l);
      if (u.hostname && !aus.some((x) => x.href === u.href)) aus.push({ href: u.href, n: u.hostname.replace(/^www\./, ""), video: /(^|\.)(youtube\.com|youtu\.be|vimeo\.com)$/.test(u.hostname) });
    } catch (e) { /* kein gültiger Link */ }
  }
  return aus;
}
const tbLink = (l, titel) => `<a class="ger link" href="${tbEsc(l.href)}" target="_blank" rel="noopener noreferrer" draggable="false" title="${tbEsc(titel + ": " + l.href)}"><ha-icon icon="${l.video ? "mdi:play-circle-outline" : "mdi:link-variant"}"></ha-icon><span>${tbEsc(l.n)}</span></a>`;

// Option „gruppen“: true, Text mit Kommas, Liste oder Name: Symbol. null = aus, sonst Liste { n, icon }
function tbGruppen(v) {
  if (v == null || v === false) return null;
  if (typeof v !== "object") {
    const w = tbWort(v);
    if (["", "false", "nein", "no", "off", "aus", "non", "0"].includes(w)) return null;
    if (["true", "ja", "yes", "on", "an", "oui", "1"].includes(w)) return [];
    v = String(v).split(/[,;]/);
  }
  const roh = Array.isArray(v) ? v.map((x) => (x && typeof x === "object" ? (x.name != null ? [x.name, x.icon] : Object.entries(x)[0] || ["", ""]) : [x, ""])) : Object.entries(v);
  const aus = [];
  roh.forEach(([n, icon]) => {
    n = String(n == null ? "" : n).trim();
    if (n && !aus.some((x) => tbWort(x.n) === tbWort(n))) aus.push({ n, icon: typeof icon === "string" && /^[a-z0-9]+:[a-z0-9-]+$/i.test(icon.trim()) ? icon.trim() : "" });
  });
  return aus;
}

function tbEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Visueller Karteneditor (seit 1.8.0, Beitrag von MoMa-web, Issue #10): alle Optionen ohne YAML einstellen.
// Geändert wird nur die Option, die jemand anfasst – alles andere in der Konfiguration bleibt, wie es ist.
const TB_EINST = {
  de: {
    allgemein: "Allgemein", liste: "To-do-Liste", listeInfo: "Hier liegen die Tickets. Bei einem Wechsel bleiben vorhandene Tickets in der bisherigen Liste.",
    titel: "Titel der Karte", sprache: "Sprache", spracheAuto: "Wie Home Assistant",
    personenTeil: "Personen und Filter", personen: "Personen", personenInfo: "Ihnen kannst du Tickets zuweisen und nach ihnen filtern.", keinePersonen: "In Home Assistant sind keine Personen angelegt.",
    start: "Board startet mit", spaltenTeil: "Spalten", spaltenInfo: "Leeres Feld = Standardname. Tickets einer ausgeblendeten Spalte stehen in der Spalte davor.",
    sichtbar: "anzeigen", immer: "immer sichtbar", archiv: "Sichtbare erledigte Tickets",
    anzeige: "Anzeige", handy: "Spalten auf dem Handy", wischen: "Wischen", stapel: "Untereinander",
    klappen: "Board einklappen", klappNie: "Nicht einklappbar", klappOffen: "Startet offen", klappZu: "Startet eingeklappt", klappHandy: "Nur auf dem Handy eingeklappt",
    betrifft: "Feld „Betrifft“", betrifftInfo: "Geräte, Dashboards oder freien Text mit einem Ticket verknüpfen.",
    gruppen: "Leiste mit Gruppen", gruppenInfo: "Die freien Texte aus „Betrifft“ als Knöpfe im Kopf, z. B. Dach oder Garten. Schaltet „Betrifft“ mit ein.",
    gruppenNamen: "Feste Gruppen (mit Komma getrennt)", gruppenLeer: "Leer = was an den Tickets steht", gruppenHilfe: "Feste Gruppen stehen immer in der Leiste und lassen sich am Ticket antippen. Symbole gehen in YAML.",
    maske: "Nur Eingabemaske", maskeInfo: "Zeigt statt des Boards nur das Formular für neue Tickets.",
  },
  en: {
    allgemein: "General", liste: "To-do list", listeInfo: "This list holds the tickets. If you switch, existing tickets stay in the previous list.",
    titel: "Card title", sprache: "Language", spracheAuto: "Same as Home Assistant",
    personenTeil: "People and filter", personen: "People", personenInfo: "You can assign tickets to them and filter by them.", keinePersonen: "There are no persons in Home Assistant yet.",
    start: "Board starts with", spaltenTeil: "Columns", spaltenInfo: "Empty field = default name. Tickets in a hidden column appear in the column before it.",
    sichtbar: "show", immer: "always visible", archiv: "Visible done tickets",
    anzeige: "Display", handy: "Columns on the phone", wischen: "Swipe", stapel: "Stacked",
    klappen: "Collapse board", klappNie: "Not collapsible", klappOffen: "Starts open", klappZu: "Starts collapsed", klappHandy: "Collapsed on the phone only",
    betrifft: "“Affects” field", betrifftInfo: "Link devices, dashboards or free text to a ticket.",
    gruppen: "Group bar", gruppenInfo: "Shows the free texts from “Affects” as buttons in the header, e.g. roof or garden. Also turns on “Affects”.",
    gruppenNamen: "Fixed groups (separated by commas)", gruppenLeer: "Empty = whatever the tickets use", gruppenHilfe: "Fixed groups are always in the bar and can be tapped in the ticket. Icons can be set in YAML.",
    maske: "Form only", maskeInfo: "Shows only the form for new tickets instead of the board.",
  },
  fr: {
    allgemein: "Général", liste: "Liste de tâches", listeInfo: "Cette liste contient les tickets. En cas de changement, les tickets existants restent dans l'ancienne liste.",
    titel: "Titre de la carte", sprache: "Langue", spracheAuto: "Comme Home Assistant",
    personenTeil: "Personnes et filtre", personen: "Personnes", personenInfo: "Tu peux leur attribuer des tickets et filtrer par personne.", keinePersonen: "Aucune personne n'existe dans Home Assistant.",
    start: "Filtre au démarrage", spaltenTeil: "Colonnes", spaltenInfo: "Champ vide = nom par défaut. Les tickets d'une colonne masquée apparaissent dans la colonne précédente.",
    sichtbar: "afficher", immer: "toujours visible", archiv: "Tickets terminés visibles",
    anzeige: "Affichage", handy: "Colonnes sur le téléphone", wischen: "Balayer", stapel: "Empilées",
    klappen: "Replier le tableau", klappNie: "Non repliable", klappOffen: "Ouvert au départ", klappZu: "Replié au départ", klappHandy: "Replié sur le téléphone seulement",
    betrifft: "Champ « Concerne »", betrifftInfo: "Associer des appareils, des tableaux de bord ou du texte libre à un ticket.",
    gruppen: "Barre de groupes", gruppenInfo: "Affiche les textes libres de « Concerne » comme boutons dans l'en-tête, p. ex. toit ou jardin. Active aussi « Concerne ».",
    gruppenNamen: "Groupes fixes (séparés par des virgules)", gruppenLeer: "Vide = selon les tickets", gruppenHilfe: "Les groupes fixes restent dans la barre et se choisissent d'un geste dans le ticket. Les icônes se règlent en YAML.",
    maske: "Formulaire seul", maskeInfo: "Affiche uniquement le formulaire pour les nouveaux tickets.",
  },
};

// Deutscher Optionsname → englischer. Beim Speichern bleibt der Name, der schon in der Konfiguration steht.
const TB_OPTIONEN = { titel: "title", personen: "people", archiv: "archive", spalten: "columns", anordnung: "layout", sprache: "language",
  eingeklappt: "collapsed", spalten_aus: "hidden_columns", filter: "default_filter", betrifft: "affects", gruppen: "groups", nur_eingabe: "form_only" };
const TB_EN_UM = Object.fromEntries(Object.entries(TB_EN).map(([en, de]) => [de, en]));
const tbKopie = (x) => JSON.parse(JSON.stringify(x));
const tbWort = (v) => String(v == null ? "" : v).trim().toLowerCase();

function tbGleich(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => k in b && tbGleich(a[k], b[k]));
}

function tbOptKey(c, de) {
  const en = TB_OPTIONEN[de];
  if (de === "sprache" && c[en]) return en;   // bei der Sprache hat language Vorrang
  return c[de] != null ? de : en;
}

function tbOptLesen(c, de) { return c[tbOptKey(c, de)]; }

// Leerer Wert (null) entfernt die Option, dann gilt wieder der Standard
function tbOptSetzen(c, de, wert) {
  const key = tbOptKey(c, de), anderer = key === de ? TB_OPTIONEN[de] : de;
  delete c[anderer];
  if (wert == null) delete c[key]; else c[key] = wert;
}

class TicketBoardEditor extends HTMLElement {
  setConfig(config) {
    if (this._c && tbGleich(config, this._c)) return;   // eigene Änderung kommt zurück: Eingabefeld nicht neu aufbauen
    this._c = tbKopie(config);
    this._zeichnen();
  }

  set hass(hass) {
    const erst = !this._hass;
    this._hass = hass;
    if (erst) this._zeichnen();
  }

  _melden() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: tbKopie(this._c) }, bubbles: true, composed: true }));
  }

  // ---- Werte lesen, gleiche Regeln wie in der Karte ----
  _personen() { const p = tbOptLesen(this._c, "personen"); return Array.isArray(p) ? p : (p ? [p] : []); }

  _filter() {
    const v = tbWort(tbOptLesen(this._c, "filter"));
    if (["mine", "meine", "ich", "me"].includes(v)) return "mine";
    return this._personen().find((p) => tbWort(p) === v) || "all";
  }

  _aus() {
    let v = tbOptLesen(this._c, "spalten_aus");
    if (v == null || v === false) return [];
    if (!Array.isArray(v)) v = String(v).split(/[\s,;]+/);
    return v.map(tbSchluessel).filter((x) => ["beredet", "arbeit", "abnahme"].includes(x));
  }

  _namen() {
    const v = tbOptLesen(this._c, "spalten"), namen = {};
    if (v && typeof v === "object") Object.entries(v).forEach(([k, n]) => { if (n != null && String(n).trim()) namen[tbSchluessel(k)] = String(n); });
    return namen;
  }

  _klapp() {
    const v = tbOptLesen(this._c, "eingeklappt"), w = tbWort(v);
    if (!w) return "";
    if (["handy", "mobile", "phone", "mobil"].includes(w)) return "mobile";
    return ["ja", "yes", "true", "oui", "on", "1"].includes(w) ? "true" : "false";
  }

  _sprache() { const s = tbWort(tbOptLesen(this._c, "sprache")).slice(0, 2); return TB_TEXTE[s] ? s : ""; }

  // ---- Werte setzen ----
  _setzen(feld, v) {
    const c = this._c;
    if (feld === "entity") c.entity = v;
    else if (feld === "titel") tbOptSetzen(c, "titel", v.trim() || null);
    else if (feld === "sprache") tbOptSetzen(c, "sprache", v || null);
    else if (feld === "personen") {
      const alt = this._personen(), filter = this._filter();
      const neu = alt.includes(v) ? alt.filter((p) => p !== v) : alt.concat(v);
      tbOptSetzen(c, "personen", neu.length ? neu : null);
      if (filter.startsWith("person.") && !neu.includes(filter)) tbOptSetzen(c, "filter", null);
    } else if (feld === "filter") tbOptSetzen(c, "filter", v === "all" ? null : v);
    else if (feld === "archiv") {
      if (v.trim() && !/^\d+$/.test(v.trim())) return;
      tbOptSetzen(c, "archiv", v.trim() ? Number(v) : null);
    } else if (feld === "anordnung") tbOptSetzen(c, "anordnung", v || null);
    else if (feld === "eingeklappt") tbOptSetzen(c, "eingeklappt", v === "" ? null : v === "mobile" ? v : v === "true");
    else if (feld === "aus") {
      const alt = this._aus(), key = tbOptKey(c, "spalten_aus");
      const neu = TB_SPALTEN.map((s) => s.key).filter((s) => (s === v ? !alt.includes(s) : alt.includes(s)));
      tbOptSetzen(c, "spalten_aus", neu.length ? neu.map((s) => (key === "spalten_aus" ? s : TB_EN_UM[s])) : null);
    } else if (feld.startsWith("name-")) {
      const namen = this._namen(), key = tbOptKey(c, "spalten"), s = feld.slice(5);
      if (v.trim()) namen[s] = v.trim(); else delete namen[s];
      const neu = {};
      TB_SPALTEN.forEach((sp) => { if (namen[sp.key]) neu[key === "spalten" ? sp.key : TB_EN_UM[sp.key]] = namen[sp.key]; });
      tbOptSetzen(c, "spalten", Object.keys(neu).length ? neu : null);
    } else if (feld === "betrifft") {   // die Gruppen brauchen das Feld: aus heißt beides aus
      const an = this._an("betrifft") || !!this._gruppen();
      tbOptSetzen(c, "betrifft", an ? null : true);
      if (an) tbOptSetzen(c, "gruppen", null);
    } else if (feld === "gruppen") tbOptSetzen(c, "gruppen", this._gruppen() ? null : true);
    else if (feld === "gruppen-namen") {   // Symbole aus der YAML bleiben beim Umbenennen der übrigen erhalten
      const alt = this._gruppen() || [], neu = tbGruppen(v.split(/[,;]/)).map((x) => Object.assign(x, { icon: (alt.concat(this._symbole || []).find((y) => y.icon && tbWort(y.n) === tbWort(x.n)) || {}).icon || "" }));
      this._symbole = (this._symbole || []).concat(alt.filter((x) => x.icon));
      tbOptSetzen(c, "gruppen", !neu.length ? true : neu.some((x) => x.icon) ? Object.fromEntries(neu.map((x) => [x.n, x.icon || null])) : neu.map((x) => x.n));
    } else if (feld === "nur_eingabe") tbOptSetzen(c, feld, this._an(feld) ? null : true);
    this._melden();
  }

  _an(feld) {
    return (feld === "betrifft" ? ["true", "ja", "yes", "on", "an"] : ["ja", "yes", "true", "oui", "on", "1"]).includes(tbWort(tbOptLesen(this._c, feld)));
  }

  _gruppen() { return tbGruppen(tbOptLesen(this._c, "gruppen")); }

  // ---- Formular ----
  _zeichnen() {
    if (!this._hass || !this._c) return;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("input", (e) => { if (e.target.matches("input")) this._setzen(e.target.dataset.f, e.target.value); });
      this.shadowRoot.addEventListener("change", (e) => {
        e.stopPropagation();
        if (e.target.matches("select")) { this._setzen(e.target.dataset.f, e.target.value); this._neu(e.target); }
        else if (e.target.dataset.f === "archiv") {   // ungültige Eingabe zurücksetzen
          const a = tbOptLesen(this._c, "archiv");
          e.target.value = a == null ? "" : a;
        }
      });
      this.shadowRoot.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-f]");
        if (b) { this._setzen(b.dataset.f, b.dataset.v || ""); this._neu(b); }
      });
    }
    const c = this._c, st = this._hass.states;
    const sprache = this._sprache() || tbWort(this._hass.language).slice(0, 2);
    const t = TB_EINST[sprache] || TB_EINST.en, tk = TB_TEXTE[sprache] || TB_TEXTE.en;
    const name = (e) => (st[e] && st[e].attributes.friendly_name) || e;
    const nachName = (a, b) => name(a).localeCompare(name(b));
    const listen = Object.keys(st).filter((e) => e.startsWith("todo.") &&
      !(this._hass.entities && this._hass.entities[e] && this._hass.entities[e].platform === "shopping_list")).sort(nachName);
    if (!listen.includes(c.entity)) listen.unshift(c.entity || "");
    const personen = this._personen();
    const alle = personen.concat(Object.keys(st).filter((e) => e.startsWith("person.") && !personen.includes(e)).sort(nachName));
    const wahl = (feld, wert, liste) => `<div class="wahl" role="group">${liste.map(([v, n]) =>
      `<button type="button" data-f="${feld}" data-v="${tbEsc(v)}" aria-pressed="${v === wert}">${tbEsc(n)}</button>`).join("")}</div>`;
    const schalter = (feld, an, titel, info, v) => `<button type="button" class="schalter" role="switch" aria-checked="${an}" data-f="${feld}"${v ? ` data-v="${v}"` : ""}>
      <span class="st"><b>${tbEsc(titel)}</b>${info ? `<small>${tbEsc(info)}</small>` : ""}</span><i></i></button>`;
    const namen = this._namen(), aus = this._aus(), gruppen = this._gruppen();
    const archiv = tbOptLesen(c, "archiv");
    this.shadowRoot.innerHTML = `<style>${TB_CSS_EDITOR}</style>
      <section><h3>${tbEsc(t.allgemein)}</h3>
        <label for="entity">${tbEsc(t.liste)}</label>
        <select id="entity" data-f="entity">${listen.map((e) => `<option value="${tbEsc(e)}"${e === c.entity ? " selected" : ""}>${tbEsc(name(e) === e ? e : name(e) + " (" + e + ")")}</option>`).join("")}</select>
        <p>${tbEsc(t.listeInfo)}</p>
        <label for="titel">${tbEsc(t.titel)}</label>
        <input id="titel" data-f="titel" type="text" autocomplete="off" placeholder="Tickets" value="${tbEsc(tbOptLesen(c, "titel"))}">
        <label>${tbEsc(t.sprache)}</label>
        ${wahl("sprache", this._sprache(), [["", t.spracheAuto], ["de", "Deutsch"], ["en", "English"], ["fr", "Français"]])}
      </section>
      <section><h3>${tbEsc(t.personenTeil)}</h3>
        <label>${tbEsc(t.personen)}</label>
        ${alle.length ? `<div class="wahl" role="group">${alle.map((p) => `<button type="button" data-f="personen" data-v="${tbEsc(p)}" aria-pressed="${personen.includes(p)}">${tbEsc(name(p))}</button>`).join("")}</div>` : ""}
        <p>${tbEsc(alle.length ? t.personenInfo : t.keinePersonen)}</p>
        <label>${tbEsc(t.start)}</label>
        ${wahl("filter", this._filter(), [["all", tk.alle], ["mine", tk.ich]].concat(personen.map((p) => [p, name(p)])))}
      </section>
      <section><h3>${tbEsc(t.spaltenTeil)}</h3>
        <p>${tbEsc(t.spaltenInfo)}</p>
        ${TB_SPALTEN.map((s) => `<div class="sp${aus.includes(s.key) ? " aus" : ""}"><ha-icon icon="${s.icon}" style="color:${s.farbe}"></ha-icon>
          <input data-f="name-${s.key}" type="text" autocomplete="off" aria-label="${tbEsc(tk.spalten[s.key])}" placeholder="${tbEsc(tk.spalten[s.key])}" value="${tbEsc(namen[s.key])}">
          ${["neu", "erledigt"].includes(s.key) ? `<small>${tbEsc(t.immer)}</small>` : schalter("aus", !aus.includes(s.key), t.sichtbar, "", s.key)}</div>`).join("")}
        <label for="archiv">${tbEsc(t.archiv)}</label>
        <input id="archiv" class="kurz" data-f="archiv" type="number" min="0" step="1" inputmode="numeric" placeholder="6" value="${tbEsc(archiv)}">
      </section>
      <section><h3>${tbEsc(t.anzeige)}</h3>
        <label>${tbEsc(t.handy)}</label>
        ${wahl("anordnung", ["untereinander", "stacked", "stack"].includes(tbWort(tbOptLesen(c, "anordnung"))) ? "stacked" : "", [["", t.wischen], ["stacked", t.stapel]])}
        <label>${tbEsc(t.klappen)}</label>
        ${wahl("eingeklappt", this._klapp(), [["", t.klappNie], ["false", t.klappOffen], ["true", t.klappZu], ["mobile", t.klappHandy]])}
        ${schalter("betrifft", this._an("betrifft") || !!gruppen, t.betrifft, t.betrifftInfo)}
        ${schalter("gruppen", !!gruppen, t.gruppen, t.gruppenInfo)}
        ${gruppen ? `<label for="gruppen">${tbEsc(t.gruppenNamen)}</label>
        <input id="gruppen" data-f="gruppen-namen" type="text" autocomplete="off" placeholder="${tbEsc(t.gruppenLeer)}" value="${tbEsc(gruppen.map((x) => x.n).join(", "))}">
        <p>${tbEsc(t.gruppenHilfe)}</p>` : ""}
        ${schalter("nur_eingabe", this._an("nur_eingabe"), t.maske, t.maskeInfo)}
      </section>`;
  }

  // Neu zeichnen und den Fokus auf demselben Feld lassen
  _neu(el) {
    const { f, v } = el.dataset;
    const hatte = this.shadowRoot.activeElement === el;
    this._zeichnen();
    const neu = [...this.shadowRoot.querySelectorAll("[data-f]")].find((x) => x.dataset.f === f && x.dataset.v === v);
    if (neu && hatte) neu.focus({ preventScroll: true });
  }
}

const TB_CSS_EDITOR = `
:host { display:block; color:var(--primary-text-color); --r:var(--divider-color, rgba(127,127,127,.3)); }
section { background:var(--ha-card-background, var(--card-background-color)); border:1px solid var(--r); border-radius:16px; padding:16px; margin-bottom:14px; }
h3 { margin:0 0 4px; font-size:17px; font-weight:600; }
label { display:block; margin:16px 0 6px; font-size:14px; font-weight:500; }
p, small { color:var(--secondary-text-color); font-size:12.5px; line-height:1.4; } p { margin:6px 0 0; }
input, select { width:100%; box-sizing:border-box; min-height:42px; padding:8px 12px; font:inherit; font-size:16px; color:inherit; background:var(--primary-background-color); border:1px solid var(--r); border-radius:10px; }
option { color:var(--primary-text-color); background:var(--card-background-color); }
input.kurz { width:110px; }
:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
button { font:inherit; color:inherit; cursor:pointer; }
.wahl { display:flex; flex-wrap:wrap; gap:8px; }
.wahl button { min-height:40px; padding:6px 14px; font-size:14px; background:var(--primary-background-color); border:1px solid var(--r); border-radius:20px; }
.wahl button[aria-pressed=true] { background:var(--primary-color); border-color:var(--primary-color); color:var(--text-primary-color, #fff); }
.sp { display:flex; align-items:center; gap:10px; margin-top:10px; } .sp ha-icon { flex:none; } .sp input { flex:1; min-width:0; } .sp.aus input, .sp.aus ha-icon { opacity:.5; }
.sp > small, .sp .schalter { flex:none; width:118px; box-sizing:border-box; } .sp > small { text-align:right; }
.schalter { display:flex; align-items:center; gap:12px; width:100%; min-height:42px; margin:0; padding:0; border:0; background:none; text-align:left; }
section > .schalter { margin-top:18px; }
.schalter .st { flex:1; } .schalter b { display:block; font-size:14px; font-weight:500; } .sp .schalter b { font-size:12.5px; font-weight:400; text-align:right; color:var(--secondary-text-color); }
.schalter i { flex:none; position:relative; width:42px; height:24px; border-radius:12px; background:var(--disabled-text-color, #888); transition:background .15s; }
.schalter i::after { content:""; position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:transform .15s; }
.schalter[aria-checked=true] i { background:var(--primary-color); } .schalter[aria-checked=true] i::after { transform:translateX(18px); }
`;

class TicketBoardCard extends HTMLElement {
  static getConfigElement() { return document.createElement("ticket-board-card-editor"); }

  // Beim Hinzufügen über die Kartenauswahl eine vorhandene Liste nehmen (1.3.2): Anfänger hatten ihre Liste
  // anders genannt und sahen nur „Entität nicht gefunden“. Die Einkaufsliste nie, die ist kein Board.
  static getStubConfig(hass) {
    const listen = hass ? Object.keys(hass.states).filter((e) => e.startsWith("todo.") &&
      !(hass.entities && hass.entities[e] && hass.entities[e].platform === "shopping_list")) : [];
    const entity = listen.find((e) => /hausmeister|ticket|board|aufgabe|projekt|task/i.test(e)) || listen[0] || "todo.hausmeisterei";
    return { entity, titel: "Hausmeisterei" };
  }

  setConfig(config) {
    if (!config || !config.entity || !String(config.entity).startsWith("todo.")) throw new Error(TB_TEXTE.de.kein);
    const c = Object.assign({}, config);   // englische Namen gehen auch: title, people, archive
    if (c.title != null && c.titel == null) c.titel = c.title;
    if (c.people != null && c.personen == null) c.personen = c.people;
    if (c.archive != null && c.archiv == null) c.archiv = c.archive;
    if (c.columns != null && c.spalten == null) c.spalten = c.columns;
    if (c.layout != null && c.anordnung == null) c.anordnung = c.layout;
    if (c.collapsed != null && c.eingeklappt == null) c.eingeklappt = c.collapsed;
    if (c.hidden_columns != null && c.spalten_aus == null) c.spalten_aus = c.hidden_columns;
    if (c.default_filter != null && c.filter == null) c.filter = c.default_filter;
    if (c.affects != null && c.betrifft == null) c.betrifft = c.affects;
    if (c.groups != null && c.gruppen == null) c.gruppen = c.groups;
    if (c.form_only != null && c.nur_eingabe == null) c.nur_eingabe = c.form_only;
    this._config = Object.assign({ archiv: 6, personen: [] }, c);
    this._items = this._items || [];
    // Startfilter nur setzen, wenn er neu ist: was jemand antippt, bleibt bei jeder anderen Änderung stehen
    if (!this._filter || this._startwunsch !== c.filter) { this._startwunsch = c.filter; this._filter = this._startFilter(); }
    this._suche = this._suche || "";
    this._archivAuf = false;
    // Nur die Eingabemaske (seit 1.7.0, Wunsch Dtrieb, Issue #9), z. B. fürs Dashboard der Kinder
    this._nurMaske = c.nur_eingabe === true || ["ja", "yes", "true", "oui", "on", "1"].includes(String(c.nur_eingabe).toLowerCase());
    this._zu = this._nurMaske ? null : this._startZu();
    this._aus = this._ausgeblendet();
    this._gruppenFest = tbGruppen(c.gruppen);
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._geruest();
    if (this._hass) { this._texte(); this._abonnieren(); this._kopf(); }
  }

  // Eigene Spaltennamen (seit 1.2.0, Wunsch von Florian auf Facebook): gespeichert wird weiter nur der
  // Schlüssel (neu, beredet, …), die Namen sind reine Anzeige – umbenennen ändert keine Tickets.
  _texte() {
    // Sprache: Option language (oder sprache), sonst die von Home Assistant; Französisch seit 1.4.0 (Manu, Issue #3)
    const wunsch = String((this._config && (this._config.language || this._config.sprache)) || (this._hass && this._hass.language) || "de").slice(0, 2).toLowerCase();
    const basis = TB_TEXTE[wunsch] || TB_TEXTE.en;
    this._sprache = TB_TEXTE[wunsch] ? wunsch : ((this._hass && this._hass.language) || "en");
    const eigen = this._config && this._config.spalten;
    if (!eigen || typeof eigen !== "object") { this._t = basis; return; }
    const spalten = Object.assign({}, basis.spalten);
    for (const [k, name] of Object.entries(eigen)) {
      const s = tbSchluessel(k);
      if (s in spalten && name != null && String(name).trim()) spalten[s] = String(name).trim();
    }
    this._t = Object.assign({}, basis, { spalten });
  }

  set hass(hass) {
    const erst = !this._hass;
    this._hass = hass;
    if (erst) this._filter = this._startFilter();   // wer „ich“ ist, steht erst hier fest
    this._texte();
    if (erst || this._abo_entity !== this._config.entity || (this._fehltListe && hass.states[this._config.entity])) this._abonnieren();
    if (erst) this._kopf();
  }

  getCardSize() { return this._nurMaske ? 6 : 8; }
  getGridOptions() { return { columns: "full", min_columns: 6 }; }

  disconnectedCallback() {
    if (this._abo) { this._abo.then((f) => f && f()).catch(() => {}); this._abo = null; this._abo_entity = null; }
  }

  connectedCallback() {
    if (this._hass && !this._abo) this._abonnieren();
  }

  // ---------- Daten ----------
  _abonnieren() {
    if (!this._hass || !this._hass.connection) return;
    // Liste fehlt: verständlicher Hinweis statt Fehler; sobald sie da ist, abonniert set hass nach (1.3.2)
    if (!this._hass.states[this._config.entity]) {
      if (this._abo) { this._abo.then((f) => f && f()).catch(() => {}); this._abo = null; }
      this._abo_entity = this._config.entity;
      this._fehltListe = true;
      const listen = Object.keys(this._hass.states).filter((e) => e.startsWith("todo."));
      this._fehler(this._t.keineListe.replace("%e", this._config.entity) + (listen.length ? "\n\n" + this._t.vorhanden + listen.join(", ") : ""));
      return;
    }
    this._fehltListe = false;
    if (this._abo) this._abo.then((f) => f && f()).catch(() => {});
    this._abo_entity = this._config.entity;
    if (this._nurMaske) {   // die Tickets selbst werden hier gar nicht erst geladen
      this._abo = null;
      this.shadowRoot.querySelector(".board").innerHTML = "";
      this.shadowRoot.querySelector(".maske").hidden = false;
      return;
    }
    this._abo = this._hass.connection.subscribeMessage((m) => {
      this._items = (m.items || []).map((i) => this._lesen(i));
      this._board();
      if (this._dialog && this._dialog.uid) {
        const neu = this._items.find((x) => x.uid === this._dialog.uid);
        if (neu) { this._dialog.item = neu; this._verlaufZeigen(); }
      }
    }, { type: "todo/item/subscribe", entity_id: this._config.entity });
    this._abo.catch((e) => this._fehler(this._t.fehlt + this._config.entity + " (" + (e.message || e.code || e) + ")"));
  }

  _lesen(i) {
    const d = i.description || "";
    const pos = d.lastIndexOf(TB_MARKE);
    let text = d, m = {};
    if (pos >= 0) {
      try { m = JSON.parse(d.slice(pos + TB_MARKE.length)); text = d.slice(0, pos); } catch (e) { m = {}; }
    }
    if (!m.s) m.s = i.status === "completed" ? "erledigt" : "neu";
    if (i.status === "completed" && m.s !== "erledigt") m.s = "erledigt";
    m.p = Number(m.p) || 1;
    m.h = Number(m.h) || 0;
    m.v = Array.isArray(m.v) ? m.v : [];
    return { uid: i.uid, titel: i.summary || "", text: text.trim(), due: i.due || null, status: i.status, m };
  }

  _beschreibung(text, m) {
    return (text || "").trim() + TB_MARKE + JSON.stringify(m);
  }

  _ich() {
    const u = this._hass.user || {};
    const p = Object.values(this._hass.states).find((s) => s.entity_id.startsWith("person.") && s.attributes.user_id === u.id);
    return { name: u.name || "?", person: p ? p.entity_id : "" };
  }

  // Startfilter (1.6.0, Wunsch hampit, Issue #4). Ohne verknüpfte Person (Wandtablet) wäre „Meine“ fast leer → „Alle“;
  // ebenso bei einer Person, die nicht unter personen steht: für sie gäbe es keinen Knopf.
  _startFilter() {
    const v = String((this._config && this._config.filter) || "").trim().toLowerCase();
    if (["mine", "meine", "ich", "me"].includes(v)) return this._hass && this._ich().person ? "ich" : "alle";
    return (this._config.personen || []).find((p) => String(p).toLowerCase() === v) || "alle";
  }

  async _speichern(item, aend) {
    const m = Object.assign({}, item.m, aend.m || {});
    const ich = this._ich();
    const jetzt = new Date().toISOString();
    if (aend.m && aend.m.s && aend.m.s !== item.m.s) m.v = [...(m.v || []), { t: jetzt, w: ich.name, x: "→ " + aend.m.s }];
    if (aend.kommentar) m.v = [...(m.v || []), { t: jetzt, w: ich.name, k: aend.kommentar }];
    m.g = jetzt;
    const daten = { item: item.uid, description: this._beschreibung(aend.text != null ? aend.text : item.text, m) };
    if (aend.titel != null && aend.titel !== item.titel) daten.rename = aend.titel;
    if (m.s !== item.m.s || aend.m) daten.status = m.s === "erledigt" ? "completed" : "needs_action";
    if (aend.due !== undefined && aend.due !== item.due) daten.due_date = aend.due;
    try {
      await this._hass.callService("todo", "update_item", daten, { entity_id: this._config.entity });
    } catch (e) {
      if (daten.due_date === null) {   // ältere HA-Versionen kennen das Löschen des Termins nicht
        delete daten.due_date;
        await this._hass.callService("todo", "update_item", daten, { entity_id: this._config.entity });
      } else { alert(e.message || e); return; }
    }
    // offener Dialog kennt den neuen Stand sofort, nicht erst mit der nächsten Meldung von HA
    if (this._dialog && this._dialog.uid === item.uid) this._dialog.item = Object.assign({}, item, { m });
  }

  async _anlegen(w) {
    const ich = this._ich();
    const jetzt = new Date().toISOString();
    const m = { s: w.s || "neu", p: w.p || 1, h: w.h || 0, a: tbWerSpeichern(w.a), b: w.b && w.b.length ? w.b : undefined, e: ich.person || ich.name, c: jetzt, g: jetzt,
                v: [{ t: jetzt, w: ich.name, x: this._t.angelegt }] };
    const daten = { item: w.titel, description: this._beschreibung(w.text, m) };
    if (w.due) daten.due_date = w.due;
    await this._hass.callService("todo", "add_item", daten, { entity_id: this._config.entity });
  }

  // ---------- Gerüst & Kopf ----------
  _geruest() {
    this.shadowRoot.innerHTML = `<style>${TB_CSS}</style>
      <ha-card><div class="kopf"></div><div class="board${this._stapel() ? " stapel" : ""}"></div>${this._nurMaske ? '<div class="maske"></div>' : ""}</ha-card><div class="ueber"></div>`;
    this.shadowRoot.querySelector(".board").addEventListener("click", (e) => this._klickBoard(e));
    this._ziehen();
  }

  _kopf() {
    const t = this._t, kopf = this.shadowRoot.querySelector(".kopf");
    if (this._nurMaske) {
      kopf.innerHTML = `<div class="titel"><span class="symbol"><ha-icon icon="mdi:hammer-screwdriver"></ha-icon></span><span class="name">${tbEsc(this._config.titel || t.neu)}</span></div>`;
      this._oeffnen(null);
      return;
    }
    const personen = this._config.personen || [];
    const chips = [["alle", t.alle, ""], ["ich", t.ich, ""]].concat(personen.map((p) => [p, this._name(p), p]));
    kopf.innerHTML = `
      <div class="titel"><button class="symbol" title="${tbEsc(t.neu)}"><ha-icon icon="mdi:hammer-screwdriver"></ha-icon></button><span class="name">${tbEsc(this._config.titel || "Tickets")}</span><span class="zaehler"></span><b class="zahl"></b>${this._zu == null ? "" : `<button class="klapp"><ha-icon icon="mdi:chevron-up"></ha-icon></button>`}</div>
      <div class="werkzeug">
        <div class="filter">${chips.map(([k, n, p]) => `<button class="chip ${this._filter === k ? "an" : ""}" data-f="${tbEsc(k)}">${p ? this._avatar(p, 20) : ""}${tbEsc(n)}</button>`).join("")}<span class="thema"></span></div>
        <input class="suche" type="search" placeholder="${tbEsc(t.suche)}" value="${tbEsc(this._suche)}">
        <button class="plus" title="${tbEsc(t.neu)}"><ha-icon icon="mdi:plus"></ha-icon><span>${tbEsc(t.neu)}</span></button>
      </div>${this._gruppenFest ? '<div class="gruppen" role="group"></div>' : ""}`;
    const gl = kopf.querySelector(".gruppen");
    if (gl) gl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) this._themaSetzen(b.dataset.n); });
    kopf.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
      this._filter = b.dataset.f;
      kopf.querySelectorAll(".chip").forEach((x) => x.classList.toggle("an", x === b));
      this._board();
    }));
    kopf.querySelector(".thema").addEventListener("click", () => this._themaSetzen(""));
    kopf.querySelector(".suche").addEventListener("input", (e) => { this._suche = e.target.value; this._board(); });
    kopf.querySelector(".plus").addEventListener("click", () => this._oeffnen(null));
    // eingeklappt: das Symbol links legt ein Ticket an, ohne das Board zu öffnen; Pfeil und Zähler klappen auf
    kopf.querySelector(".symbol").addEventListener("click", () => { if (this._zu) this._oeffnen(null); });
    const klapp = kopf.querySelector(".klapp");
    if (klapp) klapp.addEventListener("click", () => this._klappen(!this._zu));
    kopf.querySelector(".zaehler").addEventListener("click", () => { if (this._zu) this._klappen(false); });
    this._klappen(this._zu);
    this._board();
  }

  // Spalten ausblenden (seit 1.5.0, Wunsch Matze, ha-blueprints Diskussion #9). Nur die mittleren drei:
  // „neu“ nimmt neue Tickets auf, „erledigt“ das Abhaken – ohne die beiden ginge Arbeit verloren.
  // Gespeichert wird weiter der echte Status, ausgeblendet wird nur in der Anzeige.
  _ausgeblendet() {
    let v = this._config.spalten_aus;
    if (v == null || v === false) return new Set();
    if (!Array.isArray(v)) v = String(v).split(/[\s,;]+/);
    return new Set(v.map(tbSchluessel).filter((x) => ["beredet", "arbeit", "abnahme"].includes(x)));
  }

  _spalten() { return TB_SPALTEN.filter((sp) => !this._aus || !this._aus.has(sp.key)); }

  // In welcher sichtbaren Spalte ein Ticket steht: bei ausgeblendetem Status die nächste sichtbare davor
  _anzeige(s) {
    if (!this._aus || !this._aus.has(s)) return s;
    let i = TB_SPALTEN.findIndex((sp) => sp.key === s);
    while (i > 0 && this._aus.has(TB_SPALTEN[i].key)) i--;
    return TB_SPALTEN[Math.max(i, 0)].key;
  }

  // Einklappen (seit 1.4.0, Wunsch Julia, ha-blueprints Diskussion #8): ohne Option bleibt alles wie bisher.
  // null = nicht einklappbar, sonst der Startzustand. „handy“ entscheidet beim Laden nach der Bildschirmbreite.
  _startZu() {
    const v = this._config.eingeklappt;
    if (v == null || v === "") return null;
    const w = String(v).toLowerCase();
    if (["handy", "mobile", "phone", "mobil"].includes(w)) return !!(window.matchMedia && window.matchMedia("(max-width: 600px)").matches);
    return v === true || ["ja", "yes", "true", "oui", "on", "1"].includes(w);
  }

  _klappen(zu) {
    this._zu = zu;
    const karte = this.shadowRoot.querySelector("ha-card");
    if (karte) karte.classList.toggle("zu", !!zu);
    const b = this.shadowRoot.querySelector(".kopf .klapp");
    if (b) {
      b.title = zu ? this._t.ausklappen : this._t.einklappen;
      b.setAttribute("aria-expanded", zu ? "false" : "true");
      b.querySelector("ha-icon").setAttribute("icon", zu ? "mdi:chevron-down" : "mdi:chevron-up");
    }
  }

  // Zähler für den eingeklappten Zustand: immer alle Tickets, egal welcher Filter gerade gilt
  _zaehler() {
    const z = this.shadowRoot.querySelector(".kopf .zaehler");
    if (!z || !this._t) return;
    const offen = this._items.filter((i) => i.m.s !== "erledigt");
    const heute = new Date(); heute.setHours(0, 0, 0, 0);
    const brennt = offen.filter((i) => Number(i.m.p) === 3).length;
    const zuSpaet = offen.filter((i) => i.due && new Date(String(i.due).slice(0, 10) + "T00:00:00") < heute).length;
    const teil = (icon, farbe, n, titel, cls) =>
      `<span class="zl${n ? "" : " null"}${cls ? " " + cls : ""}" style="--sf:${farbe}" title="${tbEsc(titel)}"><ha-icon icon="${icon}"></ha-icon>${n}</span>`;
    z.innerHTML = this._spalten().filter((sp) => sp.key !== "erledigt")
      .map((sp) => teil(sp.icon, sp.farbe, offen.filter((i) => this._anzeige(i.m.s) === sp.key).length, this._t.spalten[sp.key])).join("") +
      teil("mdi:fire", "#ef5350", brennt, this._t.prio[3], "extra") +
      teil("mdi:calendar-alert", "#ef5350", zuSpaet, this._t.ueberfaellig, "extra");
  }

  // Spalten untereinander auf dem Handy (seit 1.3.0, Wunsch MavarioX auf simon42) – Standard bleibt Wischen
  _stapel() {
    return ["untereinander", "stacked", "stack"].includes(String(this._config.anordnung || "").toLowerCase());
  }

  // Zuständige als Liste (seit 1.3.0, Wunsch Daniel auf GitHub): gespeichert wird eine Person weiter als Text,
  // mehrere als Liste – Tickets aus älteren Versionen bleiben gültig.
  _wer(m) {
    return Array.isArray(m.a) ? m.a.filter(Boolean) : (m.a ? [m.a] : []);
  }

  // „Meine“ (1.3.1, Fehler #2): mir zugewiesen – oder von mir gewünscht, solange es noch niemandem gehört
  // oder auf meine Abnahme wartet. Von mir angelegte Tickets anderer gehören nicht dazu.
  _meins(i, wer, ich) {
    if (ich.person && wer.includes(ich.person)) return true;
    const vonMir = i.m.e && (i.m.e === ich.person || i.m.e === ich.name);
    return !!vonMir && (!wer.length || i.m.s === "abnahme");
  }

  _avatare(liste, groesse) {
    return liste.length ? `<span class="avs">${liste.map((p) => this._avatar(p, groesse)).join("")}</span>` : "";
  }

  _name(p) {
    const s = this._hass && this._hass.states[p];
    return s ? (s.attributes.friendly_name || p).split(" ")[0] : p.replace("person.", "");
  }

  _avatar(p, groesse) {
    const s = this._hass && this._hass.states[p];
    if (!p) return "";
    const bild = s && s.attributes.entity_picture;
    const name = s ? (s.attributes.friendly_name || p) : String(p);
    const farbe = ["#4fc3f7", "#f06292", "#81c784", "#ffb74d", "#ba68c8", "#4db6ac"][[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 6];
    return bild
      ? `<img class="av" style="width:${groesse}px;height:${groesse}px" src="${tbEsc(bild)}" alt="${tbEsc(name)}">`
      : `<span class="av" style="width:${groesse}px;height:${groesse}px;background:${farbe};font-size:${Math.round(groesse * 0.45)}px">${tbEsc(name.trim()[0] || "?")}</span>`;
  }

  // ---------- Betrifft: Geräte, Dashboards, freier Text ----------
  _betrifftAn() { return !!this._gruppenFest || ["true", "ja", "yes", "on", "an"].includes(String(this._config.betrifft).toLowerCase()); }

  _betrifft(m) {
    if (!this._betrifftAn()) return [];
    const liste = Array.isArray(m.b) ? m.b.filter((x) => x && x.n).map((x) => Object.assign({}, x, { n: String(x.n) }))
      : (m.g_id || m.g_name ? [{ t: m.g_id ? "g" : "x", i: m.g_id || "", n: m.g_name || "?" }] : []);
    // „da“: gibt es das Ziel noch? Sonst bleibt der gespeicherte Name stehen, nur ohne Absprung
    return liste.map((x) => {
      if (x.t === "g") {
        const d = (this._hass.devices || {})[x.i];
        return { t: "g", i: x.i, n: (d && (d.name_by_user || d.name)) || x.n, da: !!d };
      }
      if (x.t === "d") return { t: "d", i: x.i, n: x.n, da: TB_PFAD.test(x.i) && !!(this._hass.panels || {})[String(x.i).split(/[/?#]/)[1]] };
      return { t: "x", i: "", n: x.n, da: false };
    });
  }

  // Tipp auf einen freien Text am Ticket, z. B. „Dach“: nur Tickets mit genau diesem Text (Wunsch von RB im Blog)
  _themaSetzen(name) {
    const neu = String(name || "");
    this._thema = neu.toLowerCase() === (this._thema || "").toLowerCase() ? "" : neu;
    this._board();
  }

  _themaAn(m) { return !!this._thema && this._betrifft(m).some((x) => x.t === "x" && x.n.toLowerCase() === this._thema.toLowerCase()); }

  _themaZeigen() {
    if (!this._betrifftAn()) this._thema = "";
    const el = this.shadowRoot.querySelector(".thema");
    if (el) el.innerHTML = this._thema && !this._gruppenFest ? `<button class="an"><ha-icon icon="mdi:tag-outline"></ha-icon><b>${tbEsc(this._thema)}</b> ✕</button>` : "";
  }

  // Leiste mit Gruppen (1.9.0, Wunsch RB im Blog): feste zuerst, dann alle freien Texte von den Tickets. Gezählt werden
  // offene Tickets, die auch der Personenfilter zeigt.
  _gruppenListe(auchFertige) {
    const alle = (this._gruppenFest || []).map((x) => Object.assign({ z: 0, fest: true }, x));
    this._items.forEach((i) => {
      const zaehlt = i.m.s !== "erledigt" && this._fuerFilter(i);
      if (i.m.s === "erledigt" && !auchFertige) return;
      new Set(this._betrifft(i.m).filter((x) => x.t === "x").map((x) => x.n.trim())).forEach((n) => {
        let g = alle.find((x) => tbWort(x.n) === tbWort(n));
        if (!g) alle.push(g = { n, icon: "", z: 0 });
        if (zaehlt) g.z++;
      });
    });
    if (this._thema && !alle.some((x) => tbWort(x.n) === tbWort(this._thema))) alle.push({ n: this._thema, icon: "", z: 0 });
    return alle.filter((x) => x.fest).concat(alle.filter((x) => !x.fest).sort((a, b) => a.n.localeCompare(b.n)));
  }

  _gruppenZeigen() {
    const el = this.shadowRoot.querySelector(".gruppen");
    if (!el) return;
    const an = tbWort(this._thema), x = el.scrollLeft;
    el.innerHTML = this._gruppenListe().filter((g) => g.fest || g.z || tbWort(g.n) === an).map((g) => {
      const aktiv = !!an && tbWort(g.n) === an;
      return `<button class="gruppe${aktiv ? " an" : ""}${g.z ? "" : " null"}" data-n="${tbEsc(g.n)}" aria-pressed="${aktiv}" title="${tbEsc(this._t.betrifftNur.replace("%n", () => g.n))}"><ha-icon icon="${tbEsc(g.icon || "mdi:tag-outline")}"></ha-icon><span>${tbEsc(g.n)}</span>${g.z ? `<b>${g.z}</b>` : ""}</button>`;
    }).join("");
    el.scrollLeft = x;
  }

  _betrifftIcon(t) { return t === "g" ? "mdi:devices" : t === "d" ? "mdi:view-dashboard-outline" : "mdi:tag-outline"; }

  _geraete() {
    const areas = this._hass.areas || {};
    return Object.values(this._hass.devices || {}).filter((d) => !d.disabled_by && (d.name_by_user || d.name))
      .map((d) => ({ t: "g", i: d.id, n: d.name_by_user || d.name, info: (areas[d.area_id] || {}).name || "" }))
      .sort((a, b) => a.n.localeCompare(b.n));
  }

  // Dashboards samt Ansichten, einmal je Seitenaufruf geladen
  _dashboards() {
    if (this._dashListe) return this._dashListe;
    const t = this._t;
    const panels = Object.values(this._hass.panels || {}).filter((p) => p.component_name === "lovelace");
    this._dashListe = Promise.all(panels.map(async (p) => {
      const name = p.url_path === "lovelace" ? t.uebersicht : (p.title || p.url_path);
      const liste = [{ t: "d", i: "/" + p.url_path, n: name, info: t.dashboard }];
      try {
        const c = await this._hass.callWS({ type: "lovelace/config", url_path: p.url_path === "lovelace" ? null : p.url_path, force: false });
        (c.views || []).forEach((v, nr) => liste.push({ t: "d", i: "/" + p.url_path + "/" + (v.path || nr), n: name + " › " + (v.title || v.path || nr + 1), info: t.ansicht }));
      } catch (e) { /* automatisch erzeugtes Dashboard ohne eigene Ansichten */ }
      return liste;
    })).then((l) => [].concat(...l));
    return this._dashListe;
  }

  // Suchfeld im Dialog; gibt die Funktion zurück, die noch nicht übernommenen Text übernimmt
  _betrifftFeld(d, w) {
    const gs = d.querySelector(".gsuche"), gl = d.querySelector(".gliste"), gc = d.querySelector(".gchips");
    const t = this._t, geraete = this._geraete();
    let dashs = [], treffer = [];
    // schon benutzte freie Texte: auswählen statt noch einmal tippen (1.9.0, RB)
    const bekannt = this._gruppenListe(true).map((g) => ({ t: "x", i: "", n: g.n, info: t.gruppe, icon: g.icon }));
    const gGleich = (a, b) => a.t === b.t && (a.t === "x" ? a.n.toLowerCase() === b.n.toLowerCase() : a.i === b.i);
    const gChips = () => {
      gc.innerHTML = w.b.map((x, nr) => `<span class="gchip"><button class="ghin" data-n="${nr}" ${x.da ? `title="${tbEsc(t.betrifftHin)}"` : "disabled"}><ha-icon icon="${this._betrifftIcon(x.t)}"></ha-icon><span>${tbEsc(x.n)}</span></button><button class="gweg" data-n="${nr}" title="${tbEsc(t.betrifftWeg)}">✕</button></span>`).join("");
      const gv = d.querySelector(".gvor");
      if (gv) gv.innerHTML = bekannt.map((x, nr) => [x, nr]).filter(([x]) => !w.b.some((y) => gGleich(x, y)))
        .map(([x, nr]) => `<button type="button" data-n="${nr}"><ha-icon icon="${tbEsc(x.icon || "mdi:tag-outline")}"></ha-icon><span>${tbEsc(x.n)}</span></button>`).join("");
    };
    const gDazu = (x) => { if (!w.b.some((y) => gGleich(x, y))) w.b.push({ t: x.t, i: x.i, n: x.n, da: x.t !== "x" }); };
    // Getipptes übernehmen: mehrere mit ; getrennt, bei eindeutigem Namen das echte Gerät/Dashboard, sonst Text
    const gText = () => {
      gs.value.split(";").map((x) => x.trim()).filter(Boolean).forEach((n) => {
        const g = bekannt.find((x) => x.n.toLowerCase() === n.toLowerCase());
        const p = g ? [g] : geraete.concat(dashs).filter((x) => x.n.toLowerCase() === n.toLowerCase());
        gDazu(p.length === 1 ? p[0] : { t: "x", i: "", n });
      });
      gs.value = ""; gVorschlag(); gChips();
    };
    const gVorschlag = () => {
      const text = gs.value.trim(), q = text.toLowerCase().split(/\s+/).filter(Boolean);
      const passt = (x) => q.every((y) => (x.n + " " + x.info).toLowerCase().includes(y)) && !w.b.some((y) => gGleich(x, y));
      treffer = q.length ? bekannt.filter(passt).slice(0, 6).concat(geraete.filter(passt).slice(0, 6), dashs.filter(passt).slice(0, 6)) : [];
      gl.innerHTML = treffer.map((x, nr) => `<button data-n="${nr}"><ha-icon icon="${this._betrifftIcon(x.t)}"></ha-icon><span>${tbEsc(x.n)}</span><small>${tbEsc(x.info)}</small></button>`).join("") +
        (text && !bekannt.some((x) => x.n.toLowerCase() === text.toLowerCase()) ? `<button data-n="text"><ha-icon icon="mdi:plus"></ha-icon><span>${tbEsc(t.betrifftText.replace("%n", () => text))}</span></button>` : "");
    };
    gs.addEventListener("input", gVorschlag);
    gs.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); gText(); } });
    gl.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.n === "text") { gText(); return; }
      gDazu(treffer[Number(b.dataset.n)]);
      gs.value = ""; gVorschlag(); gChips(); gs.focus();
    });
    gc.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("gweg")) { w.b.splice(Number(b.dataset.n), 1); gChips(); gVorschlag(); }
      else this._hinspringen(w.b[Number(b.dataset.n)]);
    });
    const gv = d.querySelector(".gvor");
    if (gv) gv.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { gDazu(bekannt[Number(b.dataset.n)]); gChips(); gVorschlag(); } });
    gChips();
    // Dashboards erst laden, wenn jemand sucht – große Dashboards sind schnell ein paar Megabyte
    gs.addEventListener("focus", () => this._dashboards().then((l) => { dashs = l; gVorschlag(); }).catch(() => {}), { once: true });
    return gText;
  }

  _fenster(pfad) {
    const f = window.open(pfad, "_blank");
    if (f) f.focus();
    return !!f;
  }

  _hinspringen(x) {
    if (!x || !x.da) return;
    const app = window.externalApp || window.externalAppV2 || (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.getExternalAuth);
    if (x.t === "d") {
      if (!app && this._fenster(x.i)) return;
      if (this._dialog && !confirm(this._t.verlassen)) return;
      history.pushState(null, "", x.i);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      return;
    }
    if (!app && this._hass.user && this._hass.user.is_admin && this._fenster("/config/devices/device/" + encodeURIComponent(x.i))) return;
    // Handy-App, ohne Admin-Rechte oder Fenster blockiert: Popup mit den Details der ersten normalen Entität
    const alle = Object.values(this._hass.entities || {}).filter((e) => e.device_id === x.i && this._hass.states[e.entity_id]);
    const e = alle.find((y) => !y.entity_category && !y.hidden) || alle[0];
    if (e) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: e.entity_id }, bubbles: true, composed: true }));
  }

  // ---------- Board ----------
  _fuerFilter(i) {
    const f = this._filter, wer = this._wer(i.m);
    return f === "ich" ? this._meins(i, wer, this._ich()) : f === "alle" || wer.includes(f);
  }

  _sichtbar(i) {
    if (!this._fuerFilter(i)) return false;
    if (this._thema && !this._themaAn(i.m)) return false;
    const q = this._suche.trim().toLowerCase();
    return !q || (i.titel + " " + i.text + " " + this._betrifft(i.m).map((x) => x.n).join(" ")).toLowerCase().includes(q);
  }

  _board() {
    if (!this._t || !this.shadowRoot) return;
    const board = this.shadowRoot.querySelector(".board");
    if (!board) return;
    const t = this._t;
    this._themaZeigen();
    this._gruppenZeigen();
    const items = this._items.filter((i) => this._sichtbar(i));
    const offen = this._items.filter((i) => i.m.s !== "erledigt").length;
    const zahl = this.shadowRoot.querySelector(".kopf .zahl");
    if (zahl) zahl.textContent = offen ? String(offen) : "";
    this._zaehler();
    board.innerHTML = this._spalten().map((sp) => {
      let liste = items.filter((i) => this._anzeige(i.m.s) === sp.key);
      if (sp.key === "erledigt") liste.sort((a, b) => String(b.m.g || "").localeCompare(String(a.m.g || "")));
      else liste.sort((a, b) => (b.m.p - a.m.p) || String(a.due || "9999").localeCompare(String(b.due || "9999")) || String(a.m.c || "").localeCompare(String(b.m.c || "")));
      const gesamt = liste.length;
      const kurz = sp.key === "erledigt" && !this._archivAuf && gesamt > this._config.archiv;
      if (kurz) liste = liste.slice(0, this._config.archiv);
      return `<section class="spalte" data-s="${sp.key}" style="--sf:${sp.farbe}">
        <header><ha-icon icon="${sp.icon}"></ha-icon><span>${tbEsc(t.spalten[sp.key])}</span><b>${gesamt}</b></header>
        <div class="karten">${liste.map((i) => this._karte(i)).join("") || (sp.key === "neu" && !this._items.length ? `<p class="leer">${tbEsc(t.leer)}</p>` : "")}</div>
        ${sp.key === "erledigt" && gesamt > this._config.archiv ? `<button class="mehr">${tbEsc(this._archivAuf ? t.weniger : t.mehr.replace("%n", gesamt))}</button>` : ""}
      </section>`;
    }).join("");
  }

  _faellig(due) {
    if (!due) return "";
    const t = this._t;
    const heute = new Date(); heute.setHours(0, 0, 0, 0);
    const d = new Date(due.length > 10 ? due : due + "T00:00:00");
    const tage = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - heute) / 864e5);
    const text = tage < 0 ? t.ueberfaellig : tage === 0 ? t.heute : tage === 1 ? t.morgen : d.toLocaleDateString(this._sprache || this._hass.language || "de", { day: "numeric", month: "numeric" });
    return `<span class="faellig ${tage < 0 ? "rot" : tage <= 1 ? "gelb" : ""}"><ha-icon icon="mdi:calendar-clock"></ha-icon>${tbEsc(text)}</span>`;
  }

  _karte(i) {
    const kommentare = i.m.v.filter((x) => x.k).length;
    const abnahme = i.m.s === "abnahme" && i.m.e && String(i.m.e).startsWith("person.") ? `<span class="abn" title="${tbEsc(this._t.abnahmeDurch)}">${this._avatar(i.m.e, 18)}<ha-icon icon="mdi:check-bold"></ha-icon></span>` : "";
    // Erledigt: Dringlichkeit und Fälligkeit nur ausblenden, nicht löschen (seit 1.6.2, Wunsch Dtrieb, #8)
    const fertig = i.m.s === "erledigt";
    const prio = fertig ? 1 : i.m.p, links = tbLinks(i.text);
    return `<article class="karte p${prio}" draggable="true" data-uid="${tbEsc(i.uid)}" style="--pf:${TB_PRIO[prio]}">
      <div class="zeile1"><span class="kt">${tbEsc(i.titel)}</span>${this._avatare(this._wer(i.m), 26)}</div>
      <div class="zeile2">
        ${prio > 1 ? `<span class="prio">${tbEsc(this._t.prio[prio])}</span>` : ""}
        ${fertig ? "" : this._faellig(i.due)}
        ${i.m.h ? `<span class="herz">${"♥".repeat(i.m.h)}</span>` : ""}
        ${kommentare ? `<span class="kom"><ha-icon icon="mdi:comment-outline"></ha-icon>${kommentare}</span>` : ""}
        ${links.length ? tbLink(links[0], this._t.linkHin) + (links.length > 1 ? `<span class="lmehr">+${links.length - 1}</span>` : "") : ""}
        ${this._betrifft(i.m).map((x, nr) => x.da
          ? `<button class="ger" data-n="${nr}" title="${tbEsc(x.n)}"><ha-icon icon="${this._betrifftIcon(x.t)}"></ha-icon><span>${tbEsc(x.n)}</span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`
          : x.t === "x" ? `<button class="ger txt${this._thema && x.n.toLowerCase() === this._thema.toLowerCase() ? " an" : ""}" data-n="${nr}" title="${tbEsc(this._t.betrifftNur.replace("%n", () => x.n))}"><ha-icon icon="mdi:tag-outline"></ha-icon><span>${tbEsc(x.n)}</span></button>`
          : `<span class="ger" title="${tbEsc(x.n)}"><ha-icon icon="${this._betrifftIcon(x.t)}"></ha-icon><span>${tbEsc(x.n)}</span></span>`).join("")}
        ${abnahme}
      </div>
    </article>`;
  }

  _klickBoard(e) {
    if (e.target.closest(".mehr")) { this._archivAuf = !this._archivAuf; this._board(); return; }
    if (e.target.closest("a.link")) return;   // öffnet der Browser, nicht das Ticket
    const g = e.target.closest("button.ger");
    if (g) {
      const ti = this._items.find((x) => x.uid === g.closest(".karte").dataset.uid);
      const x = ti && this._betrifft(ti.m)[Number(g.dataset.n)];
      if (x && x.t === "x") this._themaSetzen(x.n); else this._hinspringen(x);
      return;
    }
    const k = e.target.closest(".karte");
    if (k) this._oeffnen(this._items.find((x) => x.uid === k.dataset.uid));
  }

  _ziehen() {
    const board = this.shadowRoot.querySelector(".board");
    board.addEventListener("dragstart", (e) => {
      const k = e.target.closest(".karte"); if (!k) return;
      e.dataTransfer.setData("text/plain", k.dataset.uid); k.classList.add("zieht");
    });
    board.addEventListener("dragend", (e) => { const k = e.target.closest(".karte"); if (k) k.classList.remove("zieht"); });
    board.addEventListener("dragover", (e) => {
      const sp = e.target.closest(".spalte"); if (!sp) return;
      e.preventDefault();
      board.querySelectorAll(".spalte").forEach((s) => s.classList.toggle("ziel", s === sp));
    });
    board.addEventListener("dragleave", (e) => { if (!e.relatedTarget || !board.contains(e.relatedTarget)) board.querySelectorAll(".ziel").forEach((s) => s.classList.remove("ziel")); });
    board.addEventListener("drop", (e) => {
      const sp = e.target.closest(".spalte"); if (!sp) return;
      e.preventDefault();
      board.querySelectorAll(".ziel").forEach((s) => s.classList.remove("ziel"));
      const item = this._items.find((x) => x.uid === e.dataTransfer.getData("text/plain"));
      if (item && this._anzeige(item.m.s) !== sp.dataset.s) this._speichern(item, { m: { s: sp.dataset.s } });
    });
  }

  // ---------- Dialog ----------
  _oeffnen(item) {
    const t = this._t, neu = !item, fest = !!this._nurMaske;   // fest: Maske steht in der Karte statt als Dialog
    const w = neu ? { titel: "", text: "", s: "neu", p: 1, h: 0, a: [], due: null } :
      { titel: item.titel, text: item.text, s: item.m.s, p: item.m.p, h: item.m.h, a: this._wer(item.m), due: item.due ? String(item.due).slice(0, 10) : null };
    const mitB = this._betrifftAn();
    w.b = !neu ? this._betrifft(item.m) : (mitB && this._thema ? [{ t: "x", i: "", n: this._thema, da: false }] : []);
    this._dialog = { uid: neu ? null : item.uid, item, w };
    const ueber = this.shadowRoot.querySelector(fest ? ".maske" : ".ueber");
    const personen = this._config.personen || [];
    const von = !neu && item.m.e ? (String(item.m.e).startsWith("person.") ? this._name(item.m.e) : item.m.e) : "";
    ueber.innerHTML = `${fest ? "" : '<div class="schleier"></div>'}<div class="dlg${fest ? " fest" : ""}" role="${fest ? "form" : "dialog"}">
      <div class="dkopf"><input class="dtitel" placeholder="${tbEsc(t.titel)}" value="${tbEsc(w.titel)}">${fest ? "" : `<button class="zu" title="${tbEsc(t.schliessen)}"><ha-icon icon="mdi:close"></ha-icon></button>`}</div>
      ${von ? `<div class="von">${tbEsc(t.gewuenscht)} ${tbEsc(von)}</div>` : ""}
      <textarea class="dtext" rows="3" placeholder="${tbEsc(t.beschreibung)}">${tbEsc(w.text)}</textarea>
      <div class="links"></div>
      ${fest ? "" : `<label>${tbEsc(t.status)}</label>
      <div class="seg st">${this._spalten().map((s) => `<button data-v="${s.key}" style="--sf:${s.farbe}" class="${this._anzeige(w.s) === s.key ? "an" : ""}"><ha-icon icon="${s.icon}"></ha-icon>${tbEsc(t.spalten[s.key])}</button>`).join("")}</div>`}
      <label>${tbEsc(t.prioritaet)}</label>
      <div class="seg pr">${[1, 2, 3].map((p) => `<button data-v="${p}" style="--sf:${TB_PRIO[p]}" class="${w.p === p ? "an" : ""}">${tbEsc(t.prio[p])}</button>`).join("")}</div>
      ${personen.length ? `<label>${tbEsc(t.zustaendig)}</label>
      <div class="seg pe"><button data-v="" class="${!w.a.length ? "an" : ""}">${tbEsc(t.niemand)}</button>${personen.map((p) => `<button data-v="${tbEsc(p)}" class="${w.a.includes(p) ? "an" : ""}">${this._avatar(p, 20)}${tbEsc(this._name(p))}</button>`).join("")}</div>` : ""}
      ${mitB ? `<label>${tbEsc(t.betrifft)}</label>
      <div class="gchips"></div>
      <input class="gsuche" type="text" autocomplete="off" placeholder="${tbEsc(t.betrifftSuche)}">
      <div class="gliste"></div>
      ${this._gruppenFest ? '<div class="gvor"></div>' : ""}` : ""}
      <div class="zwei">
        <div><label>${tbEsc(t.faellig)}</label>
          <div class="seg du"><button data-v="">${tbEsc(t.keinTermin)}</button><button data-v="7">${tbEsc(t.woche)}</button><button data-v="14">${tbEsc(t.zweiWochen)}</button><button data-v="30">${tbEsc(t.monat)}</button></div>
          <input class="datum" type="date" value="${tbEsc(w.due || "")}"></div>
        <div><label>${tbEsc(t.herz)}</label><div class="herzen">${[1, 2, 3, 4, 5].map((h) => `<button data-v="${h}" class="${h <= w.h ? "an" : ""}">♥</button>`).join("")}</div></div>
      </div>
      ${neu ? "" : `<label>${tbEsc(t.verlauf)}</label><div class="verlauf"></div>
      <div class="komm"><textarea rows="2" placeholder="${tbEsc(t.kommentar)}"></textarea><button class="senden"><ha-icon icon="mdi:send"></ha-icon></button></div>`}
      <div class="fuss">${neu ? "" : `<button class="weg">${tbEsc(t.loeschen)}</button>`}<span role="status"></span><button class="ok">${tbEsc(neu ? t.anlegen : t.speichern)}</button></div>
    </div>`;
    const d = ueber.querySelector(".dlg");
    const seg = (cls, feld, zahl) => d.querySelectorAll(`.${cls} button`).forEach((b) => b.addEventListener("click", () => {
      w[feld] = zahl ? Number(b.dataset.v) : b.dataset.v;
      d.querySelectorAll(`.${cls} button`).forEach((x) => x.classList.toggle("an", x === b));
    }));
    seg("st", "s"); seg("pr", "p", true);
    // Personen: mehrere wählbar, „Offen“ leert die Auswahl
    d.querySelectorAll(".pe button").forEach((b) => b.addEventListener("click", () => {
      const v = b.dataset.v;
      w.a = !v ? [] : (w.a.includes(v) ? w.a.filter((x) => x !== v) : [...w.a, v]);
      d.querySelectorAll(".pe button").forEach((x) => x.classList.toggle("an", x.dataset.v ? w.a.includes(x.dataset.v) : !w.a.length));
    }));
    d.querySelectorAll(".du button").forEach((b) => b.addEventListener("click", () => {
      const v = b.dataset.v;
      if (!v) w.due = null; else { const x = new Date(); x.setDate(x.getDate() + Number(v)); w.due = x.toISOString().slice(0, 10); }
      d.querySelector(".datum").value = w.due || "";
    }));
    d.querySelector(".datum").addEventListener("change", (e) => { w.due = e.target.value || null; });
    d.querySelectorAll(".herzen button").forEach((b) => b.addEventListener("click", () => {
      const v = Number(b.dataset.v); w.h = w.h === v ? 0 : v;
      d.querySelectorAll(".herzen button").forEach((x) => x.classList.toggle("an", Number(x.dataset.v) <= w.h));
    }));
    const gText = mitB ? this._betrifftFeld(d, w) : () => {};
    const lt = d.querySelector(".dtext"), lz = () => { d.querySelector(".links").innerHTML = tbLinks(lt.value).map((l) => tbLink(l, t.linkHin)).join(""); };
    lt.addEventListener("input", lz); lz();
    const zu = () => { ueber.innerHTML = ""; this._dialog = null; };
    if (!fest) {
      ueber.querySelector(".schleier").addEventListener("click", zu);
      d.querySelector(".zu").addEventListener("click", zu);
      d.addEventListener("keydown", (e) => { if (e.key === "Escape") zu(); });
    }
    d.querySelector(".ok").addEventListener("click", async () => {
      w.titel = d.querySelector(".dtitel").value.trim(); w.text = d.querySelector(".dtext").value;
      if (!w.titel) { d.querySelector(".dtitel").focus(); return; }
      gText();   // noch nicht übernommener Text aus dem Betrifft-Feld
      const kf = d.querySelector(".komm textarea"), komm = kf ? kf.value.trim() : "";   // getippter Kommentar ohne Tipp auf „Senden“ zählt mit
      if (this._sendet) await this._sendet;   // eben gesendeter Kommentar muss erst durch sein, sonst überschreibt ihn das Speichern
      w.b = w.b.map((x) => (x.t === "x" ? { t: "x", n: x.n } : { t: x.t, i: x.i, n: x.n }));
      if (neu) {
        // gegen Doppeltippen sperren; klappt es nicht, bleibt alles Getippte stehen
        const ok = d.querySelector(".ok");
        if (ok.disabled) return;
        ok.disabled = true;
        try { await this._anlegen(w); } catch (e) { ok.disabled = false; alert(e.message || e); return; }
        if (fest) { this._oeffnen(null); this._gemeldet(); return; }
      }
      // immer den aktuellen Stand nehmen – ein Kommentar im offenen Dialog hat das Ticket inzwischen geändert
      else await this._speichern(this._dialog.item || item, { titel: w.titel, text: w.text, due: w.due, kommentar: komm, m: { s: w.s, p: w.p, h: w.h, a: tbWerSpeichern(w.a), ...(mitB ? { b: w.b.length ? w.b : undefined, g_id: undefined, g_name: undefined } : {}) } });
      zu();
    });
    if (!neu) {
      d.querySelector(".weg").addEventListener("click", async () => {
        if (!confirm(t.loeschenFrage)) return;
        await this._hass.callService("todo", "remove_item", { item: item.uid }, { entity_id: this._config.entity });
        zu();
      });
      d.querySelector(".senden").addEventListener("click", async () => {
        const feld = d.querySelector(".komm textarea"); const k = feld.value.trim(); if (!k) return;
        feld.value = "";
        await (this._sendet = this._speichern(this._dialog.item, { kommentar: k }));
      });
      this._verlaufZeigen();
    } else if (!fest) { setTimeout(() => d.querySelector(".dtitel").focus(), 50); }   // fest: sonst klappt beim Laden die Tastatur auf
  }

  // Nach dem Eintragen ist die Maske wieder leer; die Meldung sagt, dass es geklappt hat
  _gemeldet() {
    const s = this.shadowRoot.querySelector(".maske .fuss span");
    if (!s) return;
    s.textContent = this._t.eingetragen;
    setTimeout(() => { s.textContent = ""; }, 5000);
  }

  _verlaufZeigen() {
    const box = this.shadowRoot.querySelector(".ueber .verlauf");
    if (!box || !this._dialog || !this._dialog.item) return;
    const t = this._t;
    const v = [...this._dialog.item.m.v].reverse();
    box.innerHTML = v.map((x) => {
      const wann = new Date(x.t).toLocaleString(this._sprache || this._hass.language || "de", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
      const was = x.k ? `<p>${tbEsc(x.k).replace(/\n/g, "<br>")}</p>` :
        `<i>${x.x && x.x.startsWith("→ ") ? tbEsc(t.statusAuf + " " + (t.spalten[x.x.slice(2)] || x.x.slice(2))) : tbEsc(x.x || "")}</i>`;
      return `<div class="ve ${x.k ? "k" : ""}"><span>${tbEsc(x.w || "")} · ${tbEsc(wann)}</span>${was}</div>`;
    }).join("");
  }

  _fehler(text) {
    const b = this.shadowRoot.querySelector(".board");
    const maske = this.shadowRoot.querySelector(".maske");
    if (maske) maske.hidden = true;   // ohne Liste gäbe es nichts, wohin man eintragen könnte
    if (b) b.innerHTML = `<p class="fehler">${tbEsc(text).replace(/\n/g, "<br>")}</p>`;
  }
}

// Eine Person als Text (wie bis 1.2.0), mehrere als Liste, niemand als ""
function tbWerSpeichern(a) {
  const l = (Array.isArray(a) ? a : (a ? [a] : [])).filter(Boolean);
  return l.length > 1 ? l : (l[0] || "");
}

const TB_CSS = `
:host { --tb-glas: rgba(255,255,255,0.045); --tb-rand: rgba(127,127,127,0.18); }
ha-card { padding: 14px 14px 16px; overflow: hidden; }
.kopf .titel { display:flex; align-items:center; gap:10px; font-size:20px; font-weight:600; margin:2px 2px 12px; }
.kopf .titel ha-icon { color: var(--primary-color); }
.kopf .zahl { margin-left:auto; min-width:26px; padding:2px 9px; border-radius:12px; background: var(--primary-color); color: var(--text-primary-color, #fff); font-size:14px; text-align:center; }
.kopf .zahl:empty { display:none; }
.kopf .titel { flex-wrap:wrap; }
.kopf .titel .symbol { display:inline-flex; border:0; background:none; padding:0; color:inherit; cursor:default; }
.kopf .klapp { display:inline-flex; border:1px solid var(--tb-rand); background:var(--tb-glas); color:var(--primary-text-color); border-radius:50%; width:32px; height:32px; align-items:center; justify-content:center; cursor:pointer; padding:0; }
.kopf .zaehler { display:none; gap:6px; flex-wrap:wrap; margin-left:auto; cursor:pointer; }
.zl { display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:12px; font-size:13px; font-weight:600;
  background:color-mix(in srgb, var(--sf) 22%, transparent); color:var(--primary-text-color); }
.kopf .titel .zl ha-icon { --mdc-icon-size:16px; color:var(--sf); }
.kopf .titel .klapp ha-icon { color:inherit; }
.zl.null { opacity:.45; }
.zl.extra:not(.null) { background:color-mix(in srgb, #ef5350 30%, transparent); }
ha-card.zu .werkzeug, ha-card.zu .gruppen, ha-card.zu .board { display:none; }
ha-card.zu .kopf .titel { margin-bottom:2px; }
ha-card.zu .kopf .zaehler { display:flex; }
ha-card.zu .kopf .zahl { display:none; }
ha-card.zu .kopf .titel .symbol { cursor:pointer; }
@media (max-width: 600px) { ha-card.zu .kopf .zaehler { order:3; flex-basis:100%; margin-left:0; } ha-card.zu .kopf .klapp { margin-left:auto; } }
.werkzeug { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:12px; }
.filter { display:flex; gap:6px; flex-wrap:wrap; }
.chip { display:inline-flex; align-items:center; gap:6px; border:1px solid var(--tb-rand); background:var(--tb-glas); color:var(--primary-text-color); border-radius:18px; padding:5px 12px; font:inherit; font-size:13px; cursor:pointer; }
.chip.an { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
.suche { flex:1; min-width:120px; border:1px solid var(--tb-rand); background:var(--tb-glas); color:var(--primary-text-color); border-radius:18px; padding:7px 14px; font:inherit; font-size:13px; outline:none; }
.plus { display:inline-flex; align-items:center; gap:4px; border:0; background:var(--primary-color); color:var(--text-primary-color,#fff); border-radius:18px; padding:6px 14px 6px 10px; font:inherit; font-size:13px; font-weight:600; cursor:pointer; }
.plus ha-icon { --mdc-icon-size:18px; }
.board { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(220px,1fr); gap:10px; overflow-x:auto; scroll-snap-type:x mandatory; padding-bottom:4px; }
@media (max-width: 600px) { .board { grid-auto-columns: 84%; } .werkzeug .suche { order: 3; flex-basis: 100%; }
  .board.stapel { grid-auto-flow: row; grid-auto-columns: auto; grid-template-columns: 1fr; overflow-x: visible; scroll-snap-type: none; }
  .board.stapel .spalte { min-height: 0; } }
.spalte { scroll-snap-align:start; background:var(--tb-glas); border:1px solid var(--tb-rand); border-radius:16px; padding:10px; min-height:120px; transition: box-shadow .15s, border-color .15s; }
.spalte.ziel { border-color: var(--sf); box-shadow: 0 0 0 2px var(--sf) inset; }
.spalte header { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; letter-spacing:.3px; color:var(--sf); margin:2px 2px 10px; text-transform:uppercase; }
.spalte header ha-icon { --mdc-icon-size:18px; }
.spalte header b { margin-left:auto; background:color-mix(in srgb, var(--sf) 22%, transparent); color:var(--primary-text-color); border-radius:10px; padding:1px 8px; font-size:12px; }
.karten { display:flex; flex-direction:column; gap:8px; }
.karte { position:relative; background: var(--ha-card-background, var(--card-background-color)); border:1px solid var(--tb-rand); border-left:4px solid var(--pf); border-radius:12px; padding:10px 10px 9px 11px; cursor:pointer; transition: transform .12s, box-shadow .12s; }
.karte:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(0,0,0,.18); }
.karte.zieht { opacity:.45; }
.karte.p3 { box-shadow: 0 0 0 1px color-mix(in srgb, #ef5350 45%, transparent), 0 0 14px color-mix(in srgb, #ef5350 25%, transparent); }
.zeile1 { display:flex; gap:8px; align-items:flex-start; }
.kt { flex:1; font-size:14px; font-weight:500; line-height:1.3; color:var(--primary-text-color); word-break:break-word; }
.zeile2 { display:flex; flex-wrap:wrap; gap:6px; margin-top:7px; align-items:center; font-size:11.5px; color:var(--secondary-text-color); }
.zeile2:empty { display:none; }
.prio { background: color-mix(in srgb, var(--pf) 20%, transparent); color: var(--pf); border-radius:8px; padding:1px 7px; font-weight:600; }
.faellig, .kom { display:inline-flex; align-items:center; gap:3px; }
.faellig ha-icon, .kom ha-icon { --mdc-icon-size:14px; }
.faellig.rot { color:#ef5350; font-weight:600; } .faellig.gelb { color:#ffb74d; font-weight:600; }
.ger { display:inline-flex; align-items:center; gap:3px; max-width:100%; box-sizing:border-box; border:1px solid var(--tb-rand); background:var(--tb-glas); color:var(--secondary-text-color); border-radius:9px; padding:4px 7px; font:inherit; font-size:11.5px; }
.ger span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .ger ha-icon { --mdc-icon-size:14px; flex:none; }
button.ger { color:var(--primary-color); cursor:pointer; }
button.ger.txt { color:var(--secondary-text-color); } button.ger.txt.an { color:var(--primary-color); border-color:var(--primary-color); }
.thema { display:inline-flex; } .thema button { display:inline-flex; align-items:center; gap:6px; max-width:220px; border:1px solid var(--primary-color); background:var(--tb-glas); color:var(--primary-color); border-radius:16px; padding:6px 12px; font:inherit; font-size:13px; cursor:pointer; }
.thema b { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; } .thema ha-icon { --mdc-icon-size:15px; flex:none; }
a.ger { color:var(--primary-color); text-decoration:none; cursor:pointer; } .lmehr { opacity:.8; }
.links { display:flex; flex-wrap:wrap; gap:6px; } .links:not(:empty) { margin-top:6px; } .links .ger { font-size:12.5px; padding:7px 10px; border-radius:12px; }
.gruppen { display:flex; gap:6px; flex-wrap:wrap; margin:-2px 0 12px; } .gruppen:empty { display:none; }
.gruppe, .gvor button { display:inline-flex; flex:none; align-items:center; gap:5px; max-width:220px; border:1px solid var(--tb-rand); background:var(--tb-glas); color:var(--primary-text-color); border-radius:12px; padding:6px 10px; font:inherit; font-size:12.5px; cursor:pointer; }
.gruppe span, .gvor span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .gruppe ha-icon, .gvor ha-icon { --mdc-icon-size:16px; flex:none; color:var(--primary-color); }
.gruppe b { font-size:11.5px; font-weight:600; color:var(--secondary-text-color); } .gruppe.null { opacity:.6; }
.gruppe.an { border-color:var(--primary-color); background:color-mix(in srgb, var(--primary-color) 22%, transparent); font-weight:600; opacity:1; }
.gvor { display:flex; flex-wrap:wrap; gap:6px; } .gvor:not(:empty) { margin-top:8px; } .gvor button { border-style:dashed; }
@media (max-width: 600px) { .gruppen { flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; padding-bottom:2px; } .gruppen::-webkit-scrollbar { display:none; } }
.gsuche { width:100%; box-sizing:border-box; font:inherit; font-size:14px; border:1px solid var(--tb-rand); border-radius:12px; background:var(--tb-glas); color:inherit; padding:9px 11px; outline:none; }
.gchips { display:flex; flex-wrap:wrap; gap:6px; } .gchips:not(:empty) { margin-bottom:6px; }
.gchip { display:inline-flex; max-width:100%; border:1px solid var(--tb-rand); background:var(--tb-glas); border-radius:12px; overflow:hidden; }
.gchip button { display:inline-flex; align-items:center; gap:5px; min-width:0; border:0; background:none; color:var(--primary-color); font:inherit; font-size:12.5px; padding:7px 4px 7px 10px; cursor:pointer; }
.gchip .ghin:disabled { color:var(--primary-text-color); cursor:default; } .gchip .gweg { flex:none; color:var(--secondary-text-color); padding:7px 11px 7px 8px; }
.gchip span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .gchip ha-icon, .gliste ha-icon { --mdc-icon-size:16px; flex:none; }
.gliste { display:flex; flex-direction:column; gap:4px; margin-top:4px; } .gliste button { display:flex; align-items:center; gap:8px; text-align:left; border:1px solid var(--tb-rand); background:var(--tb-glas); color:var(--primary-text-color); border-radius:10px; padding:9px 11px; font:inherit; font-size:13px; cursor:pointer; }
.gliste small { margin-left:auto; color:var(--secondary-text-color); }
.herz { color:#f06292; letter-spacing:-1px; }
.abn { display:inline-flex; align-items:center; gap:2px; margin-left:auto; color:#81c784; } .abn ha-icon { --mdc-icon-size:14px; }
.avs { display:inline-flex; flex:none; } .avs .av + .av { margin-left:-8px; box-shadow:0 0 0 2px var(--ha-card-background, var(--card-background-color, #1c1f26)); }
.av { border-radius:50%; object-fit:cover; flex:none; display:inline-flex; align-items:center; justify-content:center; color:#fff; font-weight:700; }
.leer { color:var(--secondary-text-color); font-size:13px; text-align:center; margin:18px 0; }
.mehr { width:100%; margin-top:8px; border:1px dashed var(--tb-rand); background:none; color:var(--secondary-text-color); border-radius:10px; padding:6px; font:inherit; font-size:12px; cursor:pointer; }
.fehler { color:#ef5350; padding:10px; line-height:1.5; grid-column:1 / -1; }
/* Abstand zu Statusleiste und Navigationstasten: die Android-App zeichnet bis unter beide (Issue #7) */
.schleier { position:fixed; inset:0; background:rgba(0,0,0,.5); z-index:9; backdrop-filter: blur(2px); }
.dlg { position:fixed; z-index:10; --so:var(--safe-area-inset-top, env(safe-area-inset-top, 0px)); --su:var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)); --sl:var(--safe-area-inset-left, env(safe-area-inset-left, 0px)); --sr:var(--safe-area-inset-right, env(safe-area-inset-right, 0px)); top:calc(var(--so) + 12px); bottom:calc(var(--su) + 12px); left:calc(var(--sl) + 10px); right:calc(var(--sr) + 10px); margin:auto; width:auto; max-width:560px; height:fit-content; max-height:calc(100vh - var(--so) - var(--su) - 24px); max-height:calc(100dvh - var(--so) - var(--su) - 24px); overflow:auto; background: var(--ha-card-background, var(--card-background-color, #1c1f26)); color:var(--primary-text-color); border-radius:20px; padding:16px 18px 14px; box-shadow:0 20px 60px rgba(0,0,0,.45); box-sizing:border-box; }
.dlg.fest { position:static; inset:auto; margin:0; padding:0; width:auto; max-width:none; height:auto; max-height:none; overflow:visible; z-index:auto; background:none; border:0; border-radius:0; box-shadow:none; }
.maske[hidden] { display:none; } .fest .fuss span { color:#81c784; font-weight:600; padding-right:10px; } .ok:disabled { opacity:.6; }
.dkopf { display:flex; gap:8px; align-items:center; }
.dtitel { flex:1; font:inherit; font-size:18px; font-weight:600; border:0; border-bottom:2px solid var(--tb-rand); background:none; color:inherit; padding:6px 2px; outline:none; }
.dtitel:focus { border-bottom-color: var(--primary-color); }
.zu { border:0; background:none; color:var(--secondary-text-color); cursor:pointer; padding:4px; }
.von { font-size:12px; color:var(--secondary-text-color); margin:6px 2px 0; }
.dtext, .komm textarea { width:100%; box-sizing:border-box; margin-top:10px; font:inherit; font-size:14px; border:1px solid var(--tb-rand); border-radius:12px; background:var(--tb-glas); color:inherit; padding:9px 11px; resize:vertical; outline:none; }
.dlg label { display:block; font-size:11.5px; font-weight:600; letter-spacing:.4px; text-transform:uppercase; color:var(--secondary-text-color); margin:14px 2px 6px; }
.seg { display:flex; flex-wrap:wrap; gap:6px; }
.seg button { display:inline-flex; align-items:center; gap:5px; border:1px solid var(--tb-rand); background:var(--tb-glas); color:var(--primary-text-color); border-radius:12px; padding:6px 10px; font:inherit; font-size:12.5px; cursor:pointer; }
.seg button ha-icon { --mdc-icon-size:16px; color: var(--sf, inherit); }
.seg button.an { border-color: var(--sf, var(--primary-color)); background: color-mix(in srgb, var(--sf, var(--primary-color)) 22%, transparent); font-weight:600; }
.zwei { display:grid; grid-template-columns: 1.4fr 1fr; gap:12px; }
@media (max-width: 520px) { .zwei { grid-template-columns: 1fr; } }
.datum { margin-top:6px; font:inherit; font-size:13px; border:1px solid var(--tb-rand); border-radius:10px; background:var(--tb-glas); color:inherit; padding:5px 8px; color-scheme: light dark; }
.herzen button { border:0; background:none; font-size:24px; color:var(--tb-rand); cursor:pointer; padding:0 2px; }
.herzen button.an { color:#f06292; }
.verlauf { display:flex; flex-direction:column; gap:6px; max-height:180px; overflow:auto; }
.ve { font-size:12.5px; color:var(--secondary-text-color); } .ve span { font-size:11px; opacity:.8; }
.ve p { margin:3px 0 0; padding:7px 10px; border-radius:10px; background:var(--tb-glas); color:var(--primary-text-color); }
.ve i { display:block; margin-top:1px; }
.komm { display:flex; gap:6px; align-items:flex-end; } .komm textarea { margin-top:6px; }
.senden { border:0; background:var(--primary-color); color:var(--text-primary-color,#fff); border-radius:12px; padding:9px 11px; cursor:pointer; }
.fuss { display:flex; align-items:center; margin-top:16px; } .fuss span { flex:1; }
.ok { border:0; background:var(--primary-color); color:var(--text-primary-color,#fff); border-radius:14px; padding:9px 22px; font:inherit; font-weight:600; cursor:pointer; }
.weg { border:1px solid color-mix(in srgb, #ef5350 50%, transparent); background:none; color:#ef5350; border-radius:14px; padding:8px 14px; font:inherit; font-size:13px; cursor:pointer; }
`;

customElements.get("ticket-board-card-editor") || customElements.define("ticket-board-card-editor", TicketBoardEditor);
customElements.get("ticket-board-card") || customElements.define("ticket-board-card", TicketBoardCard);
window.customCards = window.customCards || [];
if (!window.customCards.find((c) => c.type === "ticket-board-card")) {
  window.customCards.push({ type: "ticket-board-card", name: "Ticket-Board", preview: false,
    description: "Kanban-Board für alles, was im Haus zu tun ist – Daten in einer To-do-Liste.",
    documentationURL: "https://github.com/johnkily/ticket-board-card" });
}
console.info("%c TICKET-BOARD %c " + TB_VERSION + " ", "background:#1e88e5;color:#fff;border-radius:3px 0 0 3px;padding:1px 4px", "background:#424242;color:#fff;border-radius:0 3px 3px 0;padding:1px 4px");
