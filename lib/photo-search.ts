export type SearchPhoto = {
    id: string;
    src: string;
    alt: string;
    category: string;
};

export type PhotoIndex = {
    photos: SearchPhoto[];
    // Signed one-based photo positions. Negative values mark broader or project matches.
    postings: Record<string, number[]>;
};

function normalize(text: string) {
    return text.toLowerCase().replaceAll("ß", "ss").normalize("NFKD")
        .replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
}

// First word is the canonical spelling. Each row represents one concept.
const synonyms = [
    "hochzeit hochzeiten hochzeitsfeier hochzeitsfotografie wedding weddings marriage",
    "braut bride", "bräutigam braeutigam groom", "brautpaar hochzeitspaar",
    "paar paare couple couples", "verlobung engagement engaged",
    "tier tiere animal animals", "hund hunde dog dogs labrador", "ring ehering verlobungsring",
    "ballon ballons luftballons herzballon herzballons herzluftballon herzluftballons balloon balloons",
    "kleid dress", "brautkleid hochzeitskleid", "blumen blumenstrauß brautstrauß bouquet flowers", "garten garden", "schloss palace",
    "sport sports sportfotografie", "fußball football soccer fussballspieler fussballspielerin fussballspielerinnen frauenfussball fussballtraining fussballfeld fussballplatz fussballmannschaft",
    "hallenfussball futsal", "halle sporthalle indoor innenarena", "tor tornetz goal net",
    "spieler spielerin player players", "trikot trikots jersey jerseys", "mannschaft gruppenfoto team teamfoto mannschaftsfoto",
    "pokal trophäe trophy", "schnee snow winter", "berge bergen mountains", "ski langlauf skiing",
    "porträt portraet portraets porträts portrait portraits portraitfotografie porträtfotografie",
    "konzert konzerte konzerten konzertfotografie concert concerts gig live",
    "gitarre gitarrist gitarristen guitar guitarist", "bass bassist",
    "sänger sängerin singer singing gesang", "mikrofon microphone", "bühne buehne stage",
    "musik music musiker musician", "musikvideo videodreh musikvideodreh videoshoot",
    "geburtstag geburtstagsparty geburtstagsfeier birthday", "party parties partys feiern partyfoto", "event events veranstaltung veranstaltungen",
    "kostüm kostümen kostüme costume costumes", "tanz tanzen tanzende dancing dance",
    "demo demonstration protest demonstranten", "flagge regenbogenflagge rainbow flag",
    "menschenmenge menge publikum crowd audience", "freunde freundinnen friends",
    "nacht nachts nächte night nighttime", "blitz blitzlicht flash flashlight",
    "goldenhour abendsonne abendlicht goldeneslicht", "sonnenuntergang sunset abendrot",
    "abend abends abendstimmung evening dusk twilight dämmerung abenddämmerung",
    "sonne sonnenlicht sommersonne sonnenschein sonnig sonnenstrahlen sonnige sonnigen sun sunshine sunny sunlight",
    "warm warme warmes warmen warmem warmlicht", "licht lichtstimmung light lighting",
    "gegenlicht backlit backlight backlighting", "silhouette silhouettes schattenbild",
    "schwarzweiss schwarzweissaufnahme schwarzweissporträt monochrom monochrome bw",
    "himmel abendhimmel sky", "strasse street", "fluss flussufer river", "wald forest", "baum baume trees tree", "wolken clouds cloudscape", "wasser water", "meer sea ocean küste",
    "strand beach", "sommer summer hochsommer", "urlaub reise travel holiday", "stadt city urban",
    "saarbrücken saarbruecken saarbrücker", "strassburg strasbourg", "spanien spain spaniens",
    "auto autos oldtimer hochzeitsauto car van", "cabrio convertible",
    "menschen people personen", "mann man guy men männer mannes", "frau frauen woman women girl girls",
    "lachen lacht lachend lachende lachender lachenden lächeln lächelnd lächelnde lächelnder lächelnden smile smiling laughing",
    "brille glasses", "sonnenbrille sunglasses", "regenschirm schirm umbrella", "regen rain",
    "rot rote roten roter rotem rotes red", "blau blaue blauer blauem blauen blue",
    "gelb gelbe gelber gelben gelbem yellow", "grün grüne grüner grünem grünen green",
    "weiss weisse weissen weissem white", "schwarz schwarze schwarzen schwarzem black",
    "draußen outdoor outdoors", "kappe cap", "umarmung hug umarmen", "bart beard", "flaschen bottles", "schleier veil", "lederjacke leather", "nebel rauch smoke fog",
];

const aliases = new Map<string, string>();
for (const row of synonyms) {
    const words = normalize(row).split(" ");
    for (const word of words) aliases.set(word, words[0]);
}

const ignored = new Set("a an and the of for by from with at on im in am zu aus das der die dem den ein eine einer einem einen und oder bei auf mit von vor des zum zur fur ich mir bitte zeig zeige suche finde alle unter show me some bild bilder foto fotos photos photo images pictures".split(" "));

export function tokens(text: string) {
    return normalize(text)
        .replace(/\b(golden (hour|light)|goldene[nrms]? (stunde|licht))\b/g, "goldenhour")
        .replace(/\b(black (and )?white|schwarz (und )?weiss|s w|b w)\b/g, "schwarzweiss")
        .split(" ").filter(word => word.length > 1 && !ignored.has(word));
}

export function canonical(word: string) {
    return aliases.get(word) ?? word;
}

// Permit one insertion, deletion, substitution or swapped adjacent letters.
function near(a: string, b: string) {
    if (Math.abs(a.length - b.length) > 1) return false;
    if (a.length > b.length) return near(b, a);
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
    return a.slice(i + 1) === b.slice(i + 1) ||
        (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function searchPhotos({ photos, postings }: PhotoIndex, query: string): SearchPhoto[] {
    const terms = [...new Set(tokens(query).map(canonical))];
    if (!terms.length) return [];

    const scores = new Array<number>(photos.length).fill(0);
    for (const term of terms) {
        const matches = new Map<number, number>();
        function add(word: string, weight: number) {
            const key = canonical(word);
            if (!Object.hasOwn(postings, key)) return;
            for (const entry of postings[key]) {
                const id = Math.abs(entry) - 1;
                const score = entry > 0 ? weight : weight * .6;
                matches.set(id, Math.max(matches.get(id) ?? 0, score));
            }
        }

        add(term, 10);
        if (!matches.size && term.length >= 2) {
            const vocabulary = [...Object.keys(postings), ...aliases.keys()];
            for (const word of vocabulary) {
                if (word.startsWith(term)) add(word, 7);
            }
            if (!matches.size && term.length >= 5) {
                for (const word of vocabulary) {
                    if (near(term, word)) add(word, 5);
                }
            }
        }
        // Every subject must be present. "red balloons" should never return a red jersey.
        if (!matches.size) return [];
        for (let i = 0; i < scores.length; i++) {
            scores[i] += matches.get(i) ?? -Infinity;
        }
    }

    return photos.map((photo, i) => ({ photo, score: scores[i] }))
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(item => item.photo);
}
