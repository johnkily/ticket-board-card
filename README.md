# Ticket Board Card for Home Assistant

A Kanban board for everything that needs doing around the house. Wishes and tasks become tickets in five columns, and you see at a glance who takes care of what, what's urgent and what's due.

**The tickets live in a normal Home Assistant to-do list.** No integration, no scripts, no `configuration.yaml`. Everything is part of every backup, and you can still see the list in the HA app or add items by voice.

*Featured on [mobiFlip.de](https://www.mobiflip.de/home-assistant-ticketsystem-fuer-das-smart-home-zum-nachbauen/) (German, December 18, 2026).*

*[Deutsch weiter unten](#deutsch)*

![Ticket board on a desktop](images/desktop.png)

## Features

- Five columns: Inbox → Discussing → In progress → Review → Done (drag & drop with mouse or finger)
- Priority (“someday”, “this week”, “burning”) and due date, both hidden once a ticket is done, one or more assignees with profile picture, hearts for “how important is this to me”
- Filters “All”, “Mine” (assigned to you, plus your own requests nobody has taken yet or that wait for your review), per person, and a search
- Ticket dialog with history (who changed what and when) and comments
- “Done” also ticks the item in the to-do list, and ticking it in the app moves it to Done
- German, English and French (since 1.4.0, thanks to Manu), follows the Home Assistant language or `language`
- Works on the phone: swipe through the columns, or stack them (`layout: stacked`)
- Collapsible (since 1.4.0, idea by Julia): when collapsed, the header shows how many tickets sit in each column, how many are burning and how many are overdue. Tap the icon on the left to add a ticket without opening the board (`collapsed: mobile` keeps it collapsed on the phone and open on the PC)
- Fewer columns (since 1.5.0, asked by Matze): `hidden_columns: [discussing, review]` leaves three columns. Tickets in a hidden column are not lost, they show up in the column before it
- Start with your own tickets (since 1.6.0, asked by hampit): `default_filter: mine` opens the board with “Mine” for whoever is logged in
- “Affects” field (since 1.6.0, contributed by [MoMa-web](https://github.com/MoMa-web)): with `affects: true` you link the devices or dashboards a ticket is about, or add free text. Tap to open them, and the search finds the ticket by them. Free text groups your tickets: tap “Roof” on a ticket and the board only shows what needs doing on the roof (asked by RB)
- Group bar (since 1.9.0, asked by RB): `groups: true` puts the free texts from “Affects” into the header as buttons, with the number of open tickets. Tap “Garden” and you only see the garden. In the ticket you pick a group instead of typing it again
- Links (since 1.9.0, asked by [jufri99-de](https://github.com/jufri99-de)): paste a web page or video into the description and it becomes tappable, on the card and in the ticket
- Visual editor (since 1.8.0, contributed by [MoMa-web](https://github.com/MoMa-web)): edit the card and set everything in a form, no YAML needed
- Just the form (since 1.7.0, asked by [Dtrieb](https://github.com/Dtrieb)): `form_only: true` shows only the form for new tickets, for example on the kids' dashboard, see below

![Setting up the card in a form](images/editor.png)

| Ticket dialog | On the phone |
|---|---|
| ![Ticket dialog](images/dialog.png) | ![On the phone](images/handy.png) |

## Installation

### Marketplace (formerly HACS)

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=johnkily&repository=ticket-board-card&category=plugin)

Or by hand: search for **Ticket Board Card** in the Marketplace – it's in the default list since 27 November 2026. Download it and reload the browser or app.

### Manual

1. Download [`ticket-board-card.js`](ticket-board-card.js) and copy it to `/config/www/`.
2. *Settings → Dashboards → ⋮ → Resources → Add resource*: URL `/local/ticket-board-card.js?v=1`, type **JavaScript module**.
3. Reload the browser or app. For a new version, replace the file and increase the number after `?v=`.

## Setup

1. *Settings → Devices & services → Add integration* → **Local To-do** → e.g. “Tickets”. That gives you `todo.tickets`.
2. Fully reload the app or browser once after downloading the card.
3. Edit a dashboard → *Add card* → **Ticket-Board** (it picks up your to-do list by itself since 1.3.2). Since 1.8.0 you set the list, title, people and columns in a form. Or *Manual* with YAML:

```yaml
type: custom:ticket-board-card
entity: todo.tickets
title: Our house
people:
  - person.anna
  - person.ben
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | The to-do list that holds the tickets |
| `title` | no | Heading of the card |
| `people` | no | Persons you can assign tickets to and filter by |
| `archive` | no | How many done tickets stay visible (default 6) |
| `columns` | no | Your own column names, see below |
| `layout` | no | `stacked`: on the phone the columns are stacked instead of swiping (since 1.3.0) |
| `language` | no | `de`, `en` or `fr`. Default: your Home Assistant language (since 1.4.0) |
| `collapsed` | no | Makes the board collapsible (since 1.4.0): `true` starts collapsed, `false` starts open, `mobile` starts collapsed on the phone and open on the PC. Without this option there is no collapse arrow |
| `hidden_columns` | no | Hides columns (since 1.5.0): `discussing`, `in_progress` and/or `review`, as a list or comma-separated (before 1.6.0: `beredet`, `arbeit`, `abnahme`). Inbox and Done always stay. Tickets in a hidden column appear in the visible column before it and keep their status |
| `default_filter` | no | Which filter the board starts with (since 1.6.0): `mine`, `all` (default) or one of your `people`, e.g. `person.anna`. If the logged-in user isn't linked to a person, `mine` starts with “All” |
| `affects` | no | `true` shows the “Affects” field (since 1.6.0): search devices and dashboards or type free text, several separated by `;`. Tapping a free text on a ticket only shows tickets with that text, tap it again to see everything. Only opens pages inside your Home Assistant. Default: off |
| `groups` | no | Group bar in the header (since 1.9.0): `true`, a list of names or names with icons, see below. Turns on “Affects” as well. Default: off |
| `form_only` | no | `true` shows only the form for new tickets instead of the board (since 1.7.0) |

The German option names `titel`, `personen`, `archiv`, `spalten`, `betrifft`, `gruppen`, `anordnung` (`untereinander`), `sprache`, `eingeklappt` (`ja`, `nein`, `handy`), `spalten_aus`, `filter` (`meine`, `alle`) and `nur_eingabe` work as well.

**Several people per ticket** (since 1.3.0): tap more than one person in the ticket dialog. The card shows all of them, and every person filter finds the ticket. Tickets with one person are stored as before, so nothing changes for existing boards.

**Own column names** (since 1.2.0): name only the columns you want to change, the others keep theirs. The tickets only store the column key, so renaming never touches your tickets.

```yaml
columns:
  inbox: Ideas
  discussing: Planned
  in_progress: Doing
  review: Check
  done: Finished
```

The English keys work since 1.6.0 (asked by hampit). In older versions use `neu`, `beredet`, `arbeit`, `abnahme` and `erledigt`; they keep working.

**Groups** (since 1.9.0): with `groups: true` the bar shows every free text that open tickets use under “Affects”. If you name the groups yourself, they are always in the bar and can be picked in the ticket with a tap. The icon is optional.

```yaml
groups:
  Roof: mdi:home-roof
  Electrical: mdi:flash
  Garden:
```

![Group bar in the header and a link on a ticket](images/groups.png)

**Just the form** (since 1.7.0): put a second card on another dashboard, for example for the kids. They can add tickets there without seeing the board. New tickets land in the first column.

```yaml
type: custom:ticket-board-card
entity: todo.tickets
title: What do you need?
form_only: true
```

Leave out `people` and the form doesn't ask who takes care of it. This only tidies up the dashboard, it is not access control: anyone who can open the to-do list in Home Assistant still sees all tickets there.

The board fits best in a **panel** view or a full-width section.

## Make it smarter: the levels

![How a ticket goes round and the levels](images/stufen_en.png)

The card is level 2 of our house ticket system. Two blueprints from [johnkily/ha-blueprints](https://github.com/johnkily/ha-blueprints) go with it:

- **Level 1 – simple board without this card:** two or three to-do lists, ticking an item moves it on.
- **Level 3 – reminders:** a morning message with due and overdue tickets, reviews that have been waiting for days and urgent tickets nobody touches. Every assignee gets their own tickets on their phone, new urgent tickets come right away.

Full guide: [ticket board guide](https://github.com/johnkily/ha-blueprints/blob/main/docs/en/ticket_board.md).

## Good to know

- **Whoever creates a ticket is saved as “requested by”.** For that, the HA user has to be linked to their person (*Settings → People*).
- **The extra data** (status, priority, history …) is stored at the end of the to-do item's description after a ⚙. Please don't edit that line by hand.
- **Photos and files** are not supported.

## Not working?

| Problem | Solution |
|---|---|
| “Custom element doesn't exist” | Resource added? Then reload the browser or app. |
| Board stays empty with an error | Is the to-do list under `entity` correct? |
| Red text “The to-do list … doesn't exist yet” | Create a Local To-do list, or put your list's name after `entity`. The text shows your existing lists. |
| “Mine” shows nothing | Is your HA user linked to your person? |
| The old version is shown | Manual install: increase the number after `?v=`. Marketplace: reload the app. |

## More from our house

This card is part of our own Home Assistant setup. There is more from it:

- **[How our board works with an AI caretaker](https://kilysworld.com/in-english/#ai-caretaker)** – approved tickets get built at night, and we review them in the morning. The card doesn't need any of that.
- **[Haus-Wrapped Card](https://github.com/johnkily/haus-wrapped-card)** – a monthly review of your home, like Spotify Wrapped.
- **[Blueprints](https://github.com/johnkily/ha-blueprints)** – doorbell, waste bins, washing machine, alarm clock and more, imported with one click. Guides in English.
- **[Kily's World in English](https://kilysworld.com/in-english/)** – all cards and blueprints on one page, with pictures from our dashboard.

If the card saves you time, you can [buy me a coffee or tea](https://ko-fi.com/johnkily) ☕

---

## Deutsch

Ein Kanban-Board für alles, was im Haus zu tun ist. Bei uns heißt es „Hausmeisterei“. Die Tickets liegen in einer ganz normalen To-do-Liste von Home Assistant, ohne Integration und ohne Skripte.

**Installation:** Im Marketplace (früher HACS) einfach nach „Ticket Board Card“ suchen, seit dem 27.11.2026 ist sie in der Standardliste. Oder über den Knopf oben bzw. von Hand wie oben beschrieben. Die Optionen heißen auf Deutsch `titel`, `personen`, `archiv` und `spalten`, die englischen Namen gehen genauso. Mit `spalten` gibst du den Spalten eigene Namen, z. B. `neu: Ideen` statt „Reingerotzt“ (seit 1.2.0, Schlüssel: `neu`, `beredet`, `arbeit`, `abnahme`, `erledigt`). Seit 1.3.0 kann ein Ticket mehreren Personen gehören (im Ticket mehrere antippen), und mit `anordnung: untereinander` stehen die Spalten auf dem Handy untereinander statt zum Wischen. Seit 1.4.0 spricht die Karte auch Französisch; die Sprache folgt Home Assistant oder lässt sich mit `sprache: de|en|fr` festlegen. Ebenfalls seit 1.4.0 lässt sich das Board einklappen (Idee von Julia): `eingeklappt: ja` startet zu, `nein` offen und `handy` zu auf dem Handy und offen am PC. Eingeklappt zeigt der Kopf, wie viele Tickets in jeder Spalte liegen, wie viele brennen und wie viele überfällig sind. Das Symbol links legt ein neues Ticket an, ohne das Board zu öffnen. Seit 1.5.0 lassen sich Spalten ausblenden (Wunsch von Matze): `spalten_aus: [beredet, abnahme]` ergibt drei Spalten. „Neu“ und „Erledigt“ bleiben immer. Tickets aus einer ausgeblendeten Spalte stehen in der Spalte davor und behalten ihren Status. Seit 1.6.0 kann das Board mit den eigenen Tickets starten (Wunsch von hampit): `filter: meine` zeigt jedem zuerst seine, „Alle“ ist einen Tipp entfernt. Auch eine feste Person geht, z. B. `filter: person.anna`. Ist ein Benutzer mit keiner Person verknüpft, etwa am Wandtablet, startet das Board mit „Alle“.

**Einstellen ohne YAML** (seit 1.8.0): Karte bearbeiten, dann öffnet sich ein Formular mit allen Optionen. Das hat [MoMa-web](https://github.com/MoMa-web) beigesteuert.

**Gruppen und Links** (seit 1.9.0): `gruppen: true` zeigt die freien Texte aus „Betrifft“ als Knöpfe im Kopf, zum Beispiel Dach oder Garten (Wunsch von RB). Links in der Beschreibung lassen sich auf der Karte und im Ticket antippen (Wunsch von [jufri99-de](https://github.com/jufri99-de)).

**Die ausführliche Anleitung auf Deutsch** mit allen drei Stufen (einfach, Profi, Erinnerungen) steht hier: [Ticket-Board – alles, was im Haus zu tun ist](https://github.com/johnkily/ha-blueprints/blob/main/docs/ticket_board.md). Wie wir selbst damit arbeiten, steht im Blog [Kily's World](https://kilysworld.com).

---

MIT License · made by [Kily's World](https://kilysworld.com) · if it helps you, a ⭐ helps others find it.
