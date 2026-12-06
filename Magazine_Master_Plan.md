# অন্ধকারনামা — Master Plan for a Dark, Moody Bangla Monthly Magazine (Print + Online)

> **What this file is:** a full plan for the magazine, built from your two idea documents plus new ideas. It covers identity, the dark-mood design system, every section, a 12-month calendar, a detailed Issue 01, the online and print editions, AI tools that run on **RTX 3050 8GB + 24GB RAM**, scripts and GitHub tools, workflow, business, legal, and checklists.
>
> **Status:** Version 1 · prepared December 2026 · names, prices and legal points are **proposals to verify**, not final decisions.
>
> **Working title used in this file:** *অন্ধকারনামা* (from your PDF). Swap it freely; see §2.2 for alternatives.

---

## Table of contents

0. [Quick summary: the whole idea on one page](#0-quick-summary)
1. [Review of your existing ideas: what works, what's missing, what to fix](#1-review-of-your-existing-ideas)
2. [Identity: name, tagline, mission, voice, host persona](#2-identity)
3. [The dark-moody-mysterious design system](#3-design-system)
4. [Content architecture: all sections (original + new)](#4-content-architecture)
5. [New ideas gathered (beyond your PDFs)](#5-new-ideas)
6. [Issue blueprint: page plan for print and structure for online](#6-issue-blueprint)
7. [12-month editorial calendar (Bangla seasons)](#7-calendar)
8. [Issue 01 in full detail](#8-issue-01)
9. [Story opener and art direction system plus prompt library](#9-art-direction)
10. [The online edition: website, features, tech stack](#10-online-edition)
11. [The print edition: specs, paper, printing, distribution](#11-print-edition)
12. [AI tools for your PC (RTX 3050 8GB / 24GB RAM)](#12-ai-tools)
13. [Scripts and automation (ready to use)](#13-scripts)
14. [AI ethics and disclosure policy](#14-ai-policy)
15. [Team, roles and monthly workflow](#15-workflow)
16. [Business: revenue, pricing, budget, marketing, KPIs](#16-business)
17. [Legal, safety and editorial standards](#17-legal)
18. [Launch roadmap (first 120 days)](#18-roadmap)
19. [Risks and how to handle them](#19-risks)
20. [Appendices: idea banks, checklists, templates, glossary](#20-appendices)

---

<a id="0-quick-summary"></a>
## 0. Quick summary

**One sentence:** *অন্ধকারনামা* is a monthly Bangla magazine, in print and online, of dark fiction and dark curiosity. Each issue scares you with stories rooted in Bengal's rivers, forests, cities and folklore, then turns around and **investigates** the unknown with real science, history and debunking.

**The core idea (the "two-face" concept):**
| Face | What the reader gets | Tone |
|---|---|---|
| **গল্প (Fear)** | Folk / cosmic / gothic / urban / medical horror, crime, sci-fi, translations, flash fiction, noir comics, a serialized novel | Moody, atmospheric, slow dread |
| **সত্য (Inquiry)** | Case files, eerie science, dark history, lost cities, ciphers, debunking viral rumors | Cool, dossier-like, evidence-first |

**Rule of the house:** *কল্পনায় স্বাধীনতা, বাস্তবে জবাবদিহি.* Fiction can be anything; non-fiction claims must be sourced. Every page is visibly labeled **গল্প** or **নথি** (fact).

**Look:** monochrome, scratchy, etched, charcoal, realistic, with one controlled accent color (oxblood). It reads like a found archive, an old police dossier, and a 19th-century engraved plate.

**Formats:**
- **Online (first):** a dark-mode website with audio narration, ambient sound, an interactive "fear map" of Bangladesh, a hidden puzzle layer, and a paid PDF/flipbook edition.
- **Print (second):** a 72-page monthly, black-ink interior (cheap and on-brand), 4-color cover, collector editions with "evidence" inserts.

**Your production engine:** human writers and editors for the words; local AI (ComfyUI with FLUX.2 klein / Z-Image / SDXL; Ollama/LM Studio LLMs; IndicTrans2; Whisper; Indic Parler-TTS) for art drafts, research help, translation drafts, transcription and audio. Python scripts handle the "darkroom" texture pass, batch generation, PDF watermarking and print export.

---

<a id="1-review-of-your-existing-ideas"></a>
## 1. Review of your existing ideas

### 1.1 What's already strong (keep all of this)
1. **The fear + inquiry duality.** Most horror magazines only scare. Yours scares and then teaches readers to think. That makes it more respectable, more shareable, and easier to sell to parents, schools and serious readers. This is your **unique selling point**.
2. **A rooted local setting.** Sundarbans, zamindar baris, rivers, Dhaka metro, Sylhet, Harmad pirates, Bhawal Sannyasi, Gangaridai. Global horror magazines can't copy this.
3. **Rotation instead of "everything every month."** You have 25+ sub-genres. Rotating them keeps each issue fresh and production manageable.
4. **Strict visual identity.** Monochrome, scratchy, realistic is memorable, cheap to print, and works well with AI-assisted workflows plus hand finishing.
5. **Community features.** Two-sentence horror, killer-theory comments, reader experiences. These build loyalty on Facebook, which is the main social platform in Bangladesh.
6. **Ethics built in.** Separating claims from evidence, translation rights, AI credits, permission for reader content. The PDF already thought about this. Good.

### 1.2 Conflicts between your two documents (resolved)
| Topic | PDF A (Perplexity, English) | PDF B (Bangla plan) | **Decision in this plan** |
|---|---|---|---|
| Page count | 64–72 pages | 80 pages + 4 cover | **72 pages + 4 cover** as standard; a **48-page "lean" fallback** for hard months; unlimited online |
| Launch format | Digital first, print-on-demand later | Digital + pre-order limited print | **Online-first** (website + PDF) → **pre-order print** from Issue 03–04 → regular print once demand is proven |
| Layout tool | Figma or InDesign | Not specified | Bangla shaping is the #1 technical risk. Use **browser-based print (Paged.js/Vivliostyle) or Scribus**, test before committing (§12.9) |
| Fiction count | 1 cover horror + 2 stories + translation + flash + comic | ~8 fiction slots | Fixed core + rotating slots (§6) |

### 1.3 Gaps (things missing from both documents)
1. **No retention engine.** Nothing makes a reader *need* next month's issue. → Add a **serialized novella**, a **recurring detective duo**, a **"you are the detective" solvable case**, and a **12-month hidden puzzle (ARG)** (§5).
2. **No host or voice.** Strong horror brands have a narrator, a "keeper" (the way radio horror shows do). → Add an original **host persona** (§2.5).
3. **Visual monotony risk.** 72 pages of pure black-and-white scratchy art could blur together. → Use **"one palette, many textures"**: each section gets its own print technique (woodcut, etching, charcoal, photocopy, blueprint, redacted dossier) inside the same palette (§3.4).
4. **The online edition was barely designed.** "Modern magazine" means the website is a real product, not just a PDF upload (§10).
5. **No audio.** Bangla horror audio storytelling is hugely popular (radio and podcast culture). → An **audio edition** with local TTS drafts + human narration for flagship stories (§10, §12.7).
6. **No distribution plan.** Who sells it? → Website, Facebook shop, Rokomari-style online bookstores, Ekushey Boi Mela, campus ambassadors, Kolkata/West Bengal later (§11.6, §16).
7. **No legal registration plan** for a periodical in Bangladesh (§17).
8. **No buffer.** A pure 4-week cycle with no stockpile means one bad month kills the schedule. → Work **two issues ahead** (§15).
9. **No public-domain plan.** You can legally reprint and annotate **old Bangla classics** (ghost stories, colonial-era detective memoirs) and **old world weird fiction**. That's cheap, high-quality content (§4.3, §5.10).

### 1.4 Things to adjust or be careful with
| Idea | Concern | Fix |
|---|---|---|
| Printing readers' Facebook names and handles | Privacy, minors, consent | Opt-in entry form with consent checkbox and age confirmation; allow pen names |
| "Real eerie experiences" from readers | Can spread superstition or mental-health stigma | Print as **পাঠকের বয়ান** (reader testimony), with a small "not verified" label; never present as fact |
| True crime with real Bangladeshi cases | Defamation, victims' families, ongoing cases, cyber law risk | Prefer **historical** cases (pre-1950), solved/closed international cases, and cases with court records; legal review for anything recent |
| Sundarbans legends (Bonbibi, Dakkhin Rai) | These are **living faith traditions** of forest communities, not just "monsters" | Write with respect; consult people from the community; horror can come from the forest and the situation, not from mocking belief |
| Bengal famine, 1971, partition, communal violence | Real trauma, not entertainment | Exclude from "eerie history" entertainment slots. If covered at all, it's a serious, sensitive non-fiction feature |
| Some "mysteries" are already solved | e.g., the *Bloop* (likely an icequake), Somerton Man (identified 2022), Zodiac Z340 (cracked 2020), Franklin ships (found 2014/2016) | Great! Present the **solution as the twist**: "what people thought vs what it was." This fits the debunking identity |
| "AI-art showcase" | Could undercut human artists | Keep it, but in a clearly labeled slot with human curation, and pay human artists for covers |

---

<a id="2-identity"></a>
## 2. Identity

### 2.1 Positioning statement
> For adult and young-adult Bangla readers who love horror, mystery, true crime and the unexplained, *অন্ধকারনামা* is the monthly magazine that **scares like a ghost story and thinks like a detective**. Unlike Facebook horror pages full of unverified "real ghost" posts, it combines crafted fiction with fact-checked investigation, in a beautiful, collectible, dark visual style.

### 2.2 Name options
Before you finalize, check that the name isn't already used by another publication, Facebook page, YouTube channel or domain, and that you can register it as a periodical title (§17).

| Name | Meaning / feel | Pros | Cons |
|---|---|---|---|
| **অন্ধকারনামা** | "The Book of Darkness" (like *Baburnama*) | Grand, archival, fits "dossier + chronicle" | Long; 5 syllables |
| **নিশির ডাক** | "The Night's Call" (the *nishi* spirit who calls your name) | Deeply Bengali folklore, eerie, instantly understood | Phrase likely used by existing stories, films and pages; check |
| **তমসা** | "Darkness" (Sanskritic, poetic) | Short, elegant, logo-friendly | Less specific to horror |
| **কালো খাতা** | "The Black Notebook" | Dossier feel, simple | Generic |
| **ছায়ালিপি** | "Shadow-script" | Literary, unique, fits ciphers | Less obvious horror |
| **অমাবস্যা** | "New-moon night" | Strong mood, perfect calendar hook | Has religious/astrological associations |
| **আলেয়া** | "Will-o'-the-wisp" | Folk + science (methane) duality, perfect metaphor for the brand | Also a common female name |
| **কুহক** | "Illusion / enchantment / deception" | Fits debunking + magic | Less known to young readers |
| **নথি ১৩** | "File 13" | Modern, ARG-friendly | Less poetic |

**Recommendation:** shortlist **অন্ধকারনামা**, **তমসা** and **আলেয়া**, test them on 30–50 target readers (§18), then decide. A strong combo is *অন্ধকারনামা* as the masthead with "**গল্পে আতঙ্ক। অনুসন্ধানে যুক্তি।**" as the tagline.

### 2.3 Tagline options
- গল্পে আতঙ্ক। অনুসন্ধানে যুক্তি। *(from your PDF; keep as the main one)*
- ভয় পান। তারপর প্রশ্ন করুন।
- যা অন্ধকারে থাকে, তা আমরা পড়ি।
- প্রতি অমাবস্যায় নতুন নথি।
- রাত জাগার পত্রিকা।

### 2.4 Mission and values
1. **Bangla first:** standard Bangla Academy spelling (প্রমিত বানান), Unicode only, readable typography.
2. **Fear with craft:** atmosphere, suspense and dread over gore and shock.
3. **Truth with evidence:** every factual claim gets a source; uncertainty is stated honestly.
4. **Respect:** for folk faiths, victims, mental illness and real communities.
5. **Human-made at the core:** AI assists; humans write, judge and sign.
6. **Beautiful objects:** every issue should be worth keeping on a shelf.

### 2.5 Host persona: "নথিরক্ষক" (The Keeper of Files)
Strong dark brands have a narrator. Create an **original** one, not a copy of any existing character.

- **Who:** an unnamed archivist who keeps a mysterious archive called **"দপ্তর ১৩"** (Office 13). It's the place where every story, case and rumor "ends up." Never seen; only their hands, lantern and handwriting appear.
- **Voice:** calm, dry, slightly ironic, never cheesy. Writes the editorial as a "file note."
- **Signature:** signs every editorial "— ন." with a wax-seal style mark.
- **Visual:** a hurricane lantern (হারিকেন), the iconic rural-Bangladesh night object, plus an index-card drawer and a ledger.
- **Uses:** editorials, social media voice, audio intros ("দপ্তর ১৩ থেকে বলছি…"), the ARG narrative (§5.4), and merch.
- **Rule:** the persona *frames* content but never fakes facts. In non-fiction sections, real authors sign their work.

### 2.6 Voice and tone guide
| Context | Tone | Example opening line |
|---|---|---|
| Fiction | Literary, sensory, slow | "জোয়ার আসার আগে গ্রামের সব দরজায় দড়ি বাঁধা হয়।" |
| Case file | Clipped, factual, timestamped | "২৩ মার্চ, ১৯০৯। রাত আনুমানিক ২টা। প্রথম সাক্ষী…" |
| Science | Curious, clear, wonder plus caution | "সমুদ্রের নিচে একটা শব্দ শোনা গেল। পৃথিবীর কোনো প্রাণী এত জোরে ডাকে না, অন্তত আমরা তা-ই ভেবেছিলাম।" |
| Debunking | Friendly, firm, never mocking the reader | "ভিডিওটা ভয়ংকর। চলুন, ফ্রেম ধরে ধরে দেখি।" |
| Community | Warm, playful-dark | "এ মাসে আপনারা আমাদের ঘুম কেড়েছেন। সেরা পাঁচটি দুঃস্বপ্ন:" |

---

<a id="3-design-system"></a>
## 3. The dark-moody-mysterious design system

### 3.1 Mood pillars (the five feelings every page should give)
1. **Found, not made.** Pages feel like evidence pulled from an archive: stamps, index numbers, paper wear.
2. **Light is rare.** One light source (a lantern, a phone screen, the moon); everything else falls into shadow.
3. **Absence over monster.** Empty chairs, wrong reflections, a door slightly open. Show less.
4. **Texture is mood.** Grain, scratches, ink bleed, foxing, fog.
5. **Silence on the page.** Generous negative space, especially around titles.

### 3.2 Color palette
Monochrome-first with **one accent**, used on less than 5% of any spread.

| Token | Name (বাংলা) | HEX | Use |
|---|---|---|---|
| `--ink` | কালি | `#0B0B0C` | Deepest black, online background, opener pages |
| `--soot` | ঝুল | `#17171A` | Online surface / cards |
| `--charcoal` | কয়লা | `#2A2A2E` | Borders, secondary panels |
| `--ash` | ছাই | `#6F6E6B` | Captions, metadata |
| `--fog` | কুয়াশা | `#B9B4A8` | Secondary text on dark |
| `--bone` | হাড় | `#E9E3D5` | Main text on dark / paper tone in print |
| `--paper` | পুরোনো কাগজ | `#F2EDE1` | Print page background feel (actual paper choice) |
| `--oxblood` | শুকনো রক্ত | `#6E1518` | **The only accent**: stamps, section numbers, links, one word in a title |
| `--lantern` | হারিকেনের আলো | `#B8842C` | *Online only, rare*: audio buttons, the ARG, "lantern mode" |
| `--verdigris` | কলঙ্ক-সবুজ | `#3E5A54` | *Optional*: sci-fi/cosmic section tint (online) |

**Print color strategy:**
- **Interior:** 1-color black (K only) is the cheapest offset option and perfectly on-brand. Optional upgrade: **2-color (black + oxblood spot/Pantone)** for stamps and section marks.
- **Cover:** 4-color (CMYK) mostly desaturated, with the accent, matte lamination and spot UV on the title or eyes. A black-on-black gloss effect looks very premium.

### 3.3 Typography
Bangla text has tall matras, conjuncts (যুক্তাক্ষর) and stacked vowel signs. It needs more line spacing than English.

| Role | Recommended fonts (check each license) | Notes |
|---|---|---|
| Body text (print + web) | **Tiro Bangla**, **Noto Serif Bengali** | Literary serif feel; Noto has many weights; both OFL (Google Fonts) |
| UI / captions / dossier labels | **Hind Siliguri**, **Anek Bangla**, **Noto Sans Bengali** | Clean sans for metadata, tables, web UI |
| Display titles (base) | **Galada**, **Atma**, **Mina**, **Baloo Da 2** | Customize and distress them; don't use plain |
| **Hand-lettered story titles** | Scanned brush/pen lettering by you or an artist | **Biggest mood multiplier.** Each cover story gets a unique hand-lettered title (draw → scan at 1200 dpi → vectorize in Inkscape) |
| Latin accents (case numbers, dates) | **Special Elite** (typewriter), **Courier Prime**, **IM Fell** family (old print) | For "CASE NO. 13/1433", stamps, footnote marks |
| Popular local fonts | SolaimanLipi, Kalpurush, Siyam Rupali, Li-series fonts | Free to download, but **check commercial print and embedding terms** before use |

**Typesetting rules:**
- Body: 10–11 pt print / 18–20 px web; **line-height 1.65–1.8**.
- Measure: 55–70 characters per line in print; max-width ~38em on web.
- **Ragged-right** body text is safer than full justification for Bangla (fewer ugly gaps). If you justify, check every paragraph.
- Use Bangla numerals (০১২৩৪৫৬৭৮৯) in body and page numbers; Latin numerals only on "case file" stamps for the archival feel.
- Never let an AI image model render Bangla text. **Always typeset titles separately.**
- Always use **Unicode** (Avro or a Unicode keyboard), never legacy Bijoy ANSI encoding. Convert old Bijoy text with a converter before layout.

### 3.4 "One palette, many textures": each section has its own print technique
This keeps 72 monochrome pages varied while staying unified.

| Section | Visual technique | Reference mood (public domain or generic, for learning only) |
|---|---|---|
| Folk horror (লোকজ) | **Woodcut / linocut**, Battala-print feel, rough gouges | 19th-century Calcutta Battala woodcuts, Kalighat line work |
| Gothic | **Copper etching / drypoint**, crosshatching, architectural detail | Piranesi *Carceri*, Gustave Doré engravings |
| Supernatural | **Charcoal + smudge**, soft edges, faces half-erased | Odilon Redon's charcoal "noirs" |
| Cosmic | **Mezzotint / aquatint**, deep velvety black, impossible geometry, stipple stars | 19th-century astronomical plates, deep-sea expedition engravings |
| Urban | **Photocopy / xerox noise**, CCTV stills, dither, harsh flash | Zine culture, surveillance frames |
| Medical | **Anatomical engraving**, clinical diagrams, specimen labels | 18th–19th-century anatomy atlases |
| Crime / thriller | **Noir high-contrast**, venetian-blind shadows, wet streets | Film noir lighting |
| Sci-fi | **Blueprint negative / technical drawing**, scanlines | Patent drawings, engineering plates |
| Case files | **Dossier collage**: paper clips, redaction bars, stamps, evidence photos with numbered tags | Police files, court records |
| Science | **Scientific plate**: scale bars, specimen numbers, depth charts | Natural-history engravings |
| Dark history | **Archival photo treatment**: halftone, sepia-to-gray, foxing, torn edges | Old newspapers, colonial maps |
| Debunking | **Forensic annotation**: arrows, circles, frame grabs, measurement grids, a red pen | Fact-check reports |
| Comics | **Ink noir**: solid blacks, minimal grey, silent panels | Black-and-white noir comics |

### 3.5 Recurring graphic elements (the "kit")
- **Section stamps:** rubber-stamp style, in oxblood. Example: `গল্প · লোকজ হরর` / `নথি · ইতিহাস`.
- **File numbers:** every story has an archive number, e.g., `নথি নং ১৪৩৩/০১/০৩` (Bangla year / issue / item).
- **Fact/fiction badge:** a small square, **গ** (গল্প) or **ন** (নথি), on every page corner.
- **Content warning icons:** tiny glyphs (blood drop, skull, mind, child, insect, needle), explained on the contents page.
- **Lantern bullet:** a small hurricane-lantern icon as a section divider (replaces ✱).
- **Redaction bars** for teasers ("next month: ███████ এর রহস্য").
- **Moon phase strip** on the contents page (the issue's new-moon date).
- **Paper wear layer:** a subtle scan of real old paper multiplied over pages (very light in print, to avoid muddy text).

### 3.6 Logo direction
- Wordmark: custom-drawn Bangla lettering of the name, with a sharp, slightly etched edge, **not** dripping-blood clichés.
- Symbol: a **hurricane lantern whose flame is an eye**, or a lantern inside a keyhole. It works small (favicon, stamp) and large (cover seal).
- Variants: full masthead (cover), compact stamp (social avatars), single-glyph favicon.

### 3.7 Layout grids
- **Print:** 6-column grid, 4 mm gutter; fiction in 1 wide column or 2 columns; non-fiction in 3-column dossier grids with sidebars ("নথিভুক্ত তথ্য / কিংবদন্তি / বর্তমান বিতর্ক" boxes from your PDF).
- **Web:** single reading column (max ~38em) + "margin notes" that float on desktop and fold inline on mobile.

---

<a id="4-content-architecture"></a>
## 4. Content architecture

The magazine has **four parts**, each split into **departments**. Some departments are **fixed** (every issue) and some **rotate** (sub-genres cycle month to month).

```
অন্ধকারনামা
├── ভাগ ১ · গল্প (Fiction)                  ~ 45% of pages
├── ভাগ ২ · নথি (Non-fiction)               ~ 35%
├── ভাগ ৩ · খেলা ও সমাজ (Interactive & community)  ~ 12%
└── ভাগ ৪ · দপ্তর (Front/back matter, almanac, credits)  ~ 8%
```

### 4.1 Part 1: গল্প (Fiction)

#### ক. ভয়সংহিতা — Horror (6 rotating sub-genres)
One horror sub-genre is the **cover story** each month; a second horror sub-genre fills the "second horror" slot.

| Sub-genre | Bangla label | Core territory | Signature fears | Visual technique |
|---|---|---|---|---|
| Folk | লোকজ হরর | Sundarbans, haor, char lands, river ghats, village taboos | Rules you must not break; the forest/river that remembers | Woodcut |
| Cosmic | মহাজাগতিক হরর | Deep sea (Swatch of No Ground), ancient structures, forbidden knowledge | Scale, insignificance, wrong geometry | Mezzotint |
| Gothic | গথিক | Zamindar baris, tea-estate bungalows, hill stations, Old Dhaka mansions | Inheritance, family secrets, decaying houses | Etching |
| Supernatural | অতিপ্রাকৃত | Ghosts, cursed heirlooms, the afterlife | Grief, the dead who don't leave | Charcoal |
| Urban | নাগরিক হরর | Metro rail, ride-share apps, high-rises, load-shedding, mobile wallets, Facebook groups | Technology, anonymity, crowded loneliness | Photocopy/CCTV |
| Medical | মেডিক্যাল হরর | Hospitals, labs, outbreaks, body changes | Your own body as stranger | Anatomical engraving |

**Horror craft rules:** no monster required; dread over gore; the scariest rule is the one the reader understands too late; endings may stay open.

#### খ. অপরাধের ছায়া — Mystery, Crime and Thriller
- Whodunits, locked-room mysteries, psychological suspense, cyber thrillers, historical mysteries, urban noir.
- **New: the recurring detective duo** (§5.2) appears every 2–3 months.
- After the story: a small "**আপনি কি ধরতে পেরেছিলেন?**" (Did you catch it?) box showing where the clues were.

#### গ. আগামী অন্ধকার — Sci-fi
AI and identity, surveillance, climate-changed Bangladesh (floating cities, sea walls, migration), digital afterlives, biotech, deep space isolation. In the spirit of moral speculative fiction: social irony, an ethical twist. Inspired by the *Twilight Zone / Black Mirror* style of storytelling, without copying any plot.

#### ঘ. অন্য অন্ধকার — Translation
- Lesser-known world suspense, noir and weird fiction.
- **Two tracks:**
  1. **Public-domain classics** (no rights fee, verify status): e.g., M.R. James, Algernon Blackwood, Arthur Machen, W.W. Jacobs, Robert W. Chambers, William Hope Hodgson, Sheridan Le Fanu, Ambrose Bierce, Guy de Maupassant, Nikolai Gogol, Lafcadio Hearn's Japanese ghost tales, Ryūnosuke Akutagawa.
  2. **Contemporary licensed works**: get written permission from the rights holder.
- Every translation shows: original author, original title, first publication, translator, and rights status.

#### ঙ. এক পৃষ্ঠার অন্ধকার — Flash fiction (অণুগল্প)
- 3 per issue, one page each, 150–400 words, each with a small spot illustration.
- Twists beyond "it was a ghost": moral shocks, unreliable narrators, impossible situations, ending with a single image.

#### চ. কালো ফ্রেম — Noir comics
4–6 page self-contained black-and-white graphic short story. Deep blacks, real locations, minimal dialogue, silent panels, a visual twist on the last page. The splash panel is the opener.

#### ছ. NEW: ধারাবাহিক — Serialized novella
- One serialized story runs **6 parts** (one per issue, 4 pages each), ending each chapter on a cliffhanger.
- Collected later as a book (Boi Mela release) → a second revenue stream.
- Season 1 idea: **"দপ্তর ১৩"**, a young archivist inherits an office of unsolved files; each chapter opens one file. This also ties into the ARG (§5.4).

#### জ. NEW: পুরোনো পাতার আতঙ্ক — Classic revival (public-domain Bangla)
- Reprint and **annotate** forgotten Bangla ghost, crime and adventure writing whose authors died long enough ago to be public domain under the relevant law (Bangladesh copyright term is generally the author's life + 60 years; **verify each work**, and remember that rules differ in India).
- Candidates to research: Trailokyanath Mukhopadhyay (weird/satirical tales), Rabindranath Tagore's ghost stories (e.g., *ক্ষুধিত পাষাণ*, *মণিহারা*), Priyanath Mukhopadhyay's *দারোগার দপ্তর* (colonial Calcutta police memoirs: true crime from the 1890s!), Panchkari Dey and Dinendra Kumar Roy (early Bangla detective fiction), Hemendra Kumar Roy (check his death year and term).
- Add an editor's intro, a glossary of old words, and new illustrations. Cheap, prestigious and educational.

### 4.2 Part 2: নথি (Non-fiction)

#### ক. কেস-ফাইল — Case files (true mysteries, true crime, conspiracies)
Fixed 7-step dossier structure (from your PDF):
1. কী ঘটেছিল (what happened)
2. সময়রেখা (timeline graphic)
3. নথিভুক্ত তথ্য (documented facts)
4. বিতর্কিত দাবি (disputed claims)
5. প্রধান ব্যাখ্যাগুলো (main theories, with a plausibility meter)
6. খোলা প্রশ্ন (what's still open)
7. সূত্র ও যাচাইয়ের তারিখ (sources and date verified)

**Visual:** dossier collage, evidence tags, a map, a "suspects/theories board" with red thread.

#### খ. অস্বস্তিকর বিজ্ঞান — Shocking Science and Unknowns (4 rotating columns)
| Column | Bangla | Content | Format |
|---|---|---|---|
| Frontiers | সীমান্তে বিজ্ঞান | Consciousness, dark energy, ball lightning, deep-ocean sounds | What we know / don't know / how it's being tested |
| Breakthroughs | আগামীকাল আজ | Biocomputers, revived permafrost microbes, deep-sea ecosystems | Research result vs headline claim |
| Paradoxes | মাথার ভেতর গোলকধাঁধা | Fermi paradox, simulation hypothesis, time dilation, Boltzmann brains | **Two-page illustrated explainer** (fixed) |
| Experiments | পরীক্ষাগারের অন্ধকার | Isolation studies, deep-sea survival tests, ethically disturbing experiments | History, method, limits, ethics |
| **+ Showcase** | ভয়ের মাপকাঠি | Megalophobia/thalassophobia: scale charts, depth charts, giant structures | Full-page infographic poster (very shareable) |

**NEW: the folk-science bridge.** Explain the science behind Bengali folk fears:
- *আলেয়া* (will-o'-the-wisp) → marsh gas (methane/phosphine) combustion theories
- *বোবায় ধরা* → sleep paralysis and hypnagogic hallucinations
- *কানাভুলো* (getting lost in a field at night) → spatial disorientation, circling behavior
- Ghostly "presence" → infrasound, carbon monoxide, pareidolia
- *মেছো ভূত* → animal behavior, night fishing culture

#### গ. মিথ্যার ময়নাতদন্ত — Debunking and critical thinking (3 rotating columns)
1. **ভাইরাল ব্যবচ্ছেদ:** dissect one viral Bangladeshi rumor, fake ghost video, or pseudoscience forward.
2. **প্রতারণার ইতিহাস:** famous hoaxes (Piltdown Man, Cottingley Fairies, the "Surgeon's Photo," Cardiff Giant, the Hitler Diaries).
3. **ডিজিটাল গোয়েন্দা:** a hands-on skill each month: reverse image search, shadow/light analysis, metadata, audio-glitch spotting, deepfake voice signs, Google Earth verification.

Fixed end box (from your PDF): **দাবি → পাওয়া উপাদান → যাচাইয়ের পদ্ধতি → সিদ্ধান্ত → অবশিষ্ট অনিশ্চয়তা**.
Rule: never say "100% fake" from one clue; build the case from several.

#### ঘ. ইতিহাসের অন্ধকার ঘর — Dark history (5 rotating desks)
| Desk | Includes |
|---|---|
| অস্বস্তিকর অতীত | Plagues (Dancing Plague 1518; the **1817 cholera pandemic that began in the Bengal delta near Jessore**), early asylums, strange medicine, pirates (the Harmad/Magh raiders and the origin of the phrase **"মগের মুলুক"**), cursed objects, doomed expeditions |
| অমীমাংসিত ইতিহাস | Impostors (Bhawal Sannyasi), lost cities (Gangaridai, **Wari-Bateshwar**, Mahasthangarh/Pundranagar), undeciphered scripts, vanishings, assassinations |
| গোপন নেটওয়ার্ক | Anushilan Samiti and Jugantar, WWII spies, Cold War double agents, real secret societies |
| সংকেত ও মানচিত্র | Ciphers, invisible inks, phantom islands (incl. **South Talpatti / New Moore Island**, which vanished into the Bay of Bengal), old maps of Bengal (Rennell's atlas), early travelers' accounts |
| কিংবদন্তির শিকড় | Real diseases, disasters and eclipses behind legends; lost technologies (Antikythera mechanism); famous forged relics |

Each article uses three color-coded boxes: **নথিভুক্ত তথ্য / পরবর্তী কিংবদন্তি / বর্তমান বিতর্ক**.

#### ঙ. NEW: মুখোমুখি — Interviews ("Face to face with the dark")
One interview per issue with someone who lives close to darkness or mystery:
- Morgue attendants, night-shift nurses, forensic experts, police historians
- Sundarbans honey collectors (মৌয়াল), fishermen, boatmen, snake-catchers
- Folklorists, archaeologists, astronomers, crime writers, horror podcasters, game developers
Format: Q&A + portrait (real photo, treated in house style, **never AI-generated for a real person**).

#### চ. NEW: রাতের মানুষ — Night people (oral history)
Short first-person accounts from night workers: CNG drivers, security guards, bakers, call-center staff, ER doctors. Not ghost stories, but the real texture of night in Bangladesh. Sometimes eerie, always human.

#### ছ. NEW: পরিত্যক্ত — Abandoned places photo-essay
Ruined zamindar houses, Panam Nagar, colonial railway buildings, closed cinemas. Real photos treated in house style, with history. **Rules:** legal access only, safety first, no trespass encouragement, and no "haunted" claims stated as fact.

### 4.3 Part 3: খেলা ও সমাজ (Interactive and community)

| Department | Content | Frequency |
|---|---|---|
| **দেখুন, পড়ুন, খেলুন** (Reviews) | 1 book + 1 film/series + 1 indie game (+ optionally 1 podcast). Each: type of mystery/horror, who'll like it, strengths/weaknesses, spoiler-free verdict, content warnings | Monthly |
| **কমেন্টের অন্ধকার** | Best killer theories, sharpest comments, reader testimonies (labeled "পাঠকের বয়ান") | Monthly |
| **র‍্যাবিট হোল** | Local internet lore investigated: early-2000s Bangla blog mysteries, strange Google Maps spots, old urban legends (e.g., the "Lalbagh Fort tunnel to Delhi" myth) | Monthly |
| **দুই বাক্যে দুঃস্বপ্ন** | Two-sentence horror challenge; top 5 printed (with consent); criteria: originality, language, impact | Monthly |
| **NEW: আপনিই গোয়েন্দা** | A solvable mini-mystery with all the clues. Readers submit answers; the solution and winners appear next issue | Monthly |
| **NEW: শব্দজট ও সংকেত** | Dark-themed Bangla crossword, cipher puzzle, "spot the fake image" | Monthly |
| **NEW: পাঠকের আঁকা** | Reader art and photography (night photos, sketches); occasionally labeled AI art | Bi-monthly |
| **NEW: লেখার কারখানা** | Craft column: how to write suspense, build a twist, research folklore. Builds your writer pipeline | Monthly or bi-monthly |

### 4.4 Part 4: দপ্তর (Front and back matter)
| Item | Content |
|---|---|
| সূচিপত্র | Contents spread with thumbnails, content-warning legend, moon phase |
| নথিরক্ষকের নোট | Editorial written in the host voice |
| **NEW: এই মাসের অন্ধকার** (almanac page) | New moon and full moon dates; a sky event (eclipse, meteor shower); "on this day in dark history"; **ভয়ের অভিধান** (one dark Bangla word with its etymology: অমাবস্যা, শ্মশান, কুহক, ডাকিনী, প্রেত…) |
| **NEW: ভূতকোষ** (bestiary card) | One Bengali folk entity per issue (মেছো ভূত, শাঁকচুন্নি, নিশি, ব্রহ্মদৈত্য, গেছো ভূত, স্কন্ধকাটা, কানাভুলো, আলেয়া, পেত্নী, যখ, ডাকিনী…). Folklore sources, regional variants, the science or psychology behind it, an illustration. **Print:** a perforated, collectible card. **Online:** a digital card collection |
| সূত্র ও সংশোধনী | Sources, corrections, AI credits |
| পরের সংখ্যায় | Redacted teaser for next issue |
| ARG clue | Hidden somewhere in every issue (§5.4) |

---

<a id="5-new-ideas"></a>
## 5. New ideas gathered (beyond your PDFs)

### 5.1 Retention engines (why readers come back every month)
1. **Serialized novella** with cliffhangers (§4.1 ছ).
2. **"You are the detective"** solvable case, with the answer next month.
3. **Collectible bestiary cards** (ভূতকোষ): readers want the full set of 12.
4. **A 12-month hidden puzzle (ARG)** (§5.4).
5. **Reader leaderboard** for the two-sentence and detective challenges; annual winners get printed in the anthology.

### 5.2 A shared fictional universe
- **A fictional district map:** a made-up river-delta district (e.g., "মরাগাঙ জেলা", the District of the Dead River) with recurring places: a ferry ghat, a zamindar bari, a district hospital, a police station, a tea stall that's open all night. Different writers can set stories there, and readers start recognizing places. Gradually build an illustrated map.
- **A recurring detective duo** (original characters, example):
  - **তিথি হক:** a young forensic photographer in Dhaka, skeptical, tech-savvy.
  - **মাসুদ কাকা:** a retired police officer (দারোগা) from the district above, who remembers the old cases and the old fears.
  - The skeptic and the believer-ish veteran: this mirrors the magazine's own "fear + inquiry" duality.
- **A lore bible** (keep in Obsidian or Notion): characters, places, timeline, rules of the supernatural, which stories happened where.

### 5.3 Signature recurring formats (ownable "franchises")
| Format | Idea |
|---|---|
| **এক বস্তুর গল্প** (Object of the month) | One eerie object photographed like a museum specimen (an old mortuary register, a hurricane lantern, a bone flute) with its real history |
| **ভয়ের মানচিত্র** (Map of fear) | Each issue adds one district's legends to a growing Bangladesh fear map; online, it's an interactive map |
| **রাতের আকাশ** | Monthly dark-sky guide: moon phase, visible planets, meteor showers, eclipses. Mood plus real astronomy |
| **ভয়ের অভিধান** | One dark word and its etymology per issue |
| **শেষ চিঠি** | Fictional "unsent letters" or found documents: diary pages, police reports, WhatsApp transcripts, voice-note transcripts (epistolary horror) |
| **নিষিদ্ধের কারণ** | The cultural history behind a folk taboo ("why not cut nails at night?", "why not whistle after dark?"), told with anthropology, not mockery |

### 5.4 The ARG: "দপ্তর ১৩" (alternate reality game)
A meta-mystery across 12 issues that turns readers into a community of solvers.
- Each issue hides **one clue**: a cipher in a margin, an odd page number, a QR code in an illustration, an "error" in a map.
- Solving it unlocks a **hidden page** on the website (e.g., `/daptar13/<code>`), which reveals a fragment of a document, an audio recording or an image.
- Over 12 issues the fragments reveal a complete story (who the Keeper of Files is, what Office 13 really is).
- The finale is the annual special. Solvers get their names (with consent) in the "archive" and a physical reward (a signed print or a wax-sealed letter).
- **Rules:** always clearly fictional; no real locations that send people to trespass; no personal data collection beyond an email (opt-in); safe for 16+.

### 5.5 Online-native ideas
- **Lantern mode:** an optional reading effect on story openers where only a circle of "lantern light" follows the cursor/finger. *Openers only*; long reading stays accessible.
- **Ambient soundscapes:** optional rain / river / crickets / ceiling fan / distant night-traffic loop while reading (CC0 or self-recorded sounds).
- **Audio edition:** each cover story narrated (human for flagship; local TTS drafts for others; §12.7).
- **Living covers:** a 4–6 second subtle motion loop of the cover art (fog drifting, lantern flicker) for Reels/Shorts (§12.8).
- **Reading progress as a burning wick** at the top of the page.
- **Tap-to-reveal content warnings.**
- **Choose-your-path flash fiction** (simple branching story) once a quarter.
- **Digital bestiary collection** that unlocks as you read issues.

### 5.6 Print-native ideas
- **Evidence inserts** in collector editions: a folded "old newspaper clipping," a map, a sealed letter, a photo, all clearly marked fictional in small print.
- **Perforated bestiary card** in every issue.
- **"Case file" envelope packaging** (kraft envelope + stamp) for the collector edition.
- **Spot-gloss black-on-black** hidden image on the cover, visible only when tilted under light.
- **A page meant to be read with a phone flashlight:** very dark printed image with a hidden detail.
- **Bookmark with the moon calendar** for the year.

### 5.7 Special issues
| Special | When | Concept |
|---|---|---|
| **অমাবস্যা বিশেষ সংখ্যা** (New-moon special) | Kartik new moon (Oct/Nov; the Bhoot Chaturdashi season in Bengali culture) | Double-size horror special, the biggest issue of the year |
| **বর্ষার ভূত** | Srabon (Jul/Aug) | Bengali ghost-story season tradition: rain, rivers, old houses |
| **বইমেলা সংকলন** | Falgun (February, Ekushey Boi Mela) | Annual "best of" anthology book + serialized novella collected |
| **নববর্ষ সংখ্যা** | Boishakh (April) | Year start: new ARG season, new serial, prophecies and omens |

### 5.8 Multimedia spin-offs (later stages)
- **Audio podcast:** monthly narrated story + 10-minute "case file" discussion.
- **YouTube / Facebook video:** "60-second case files", "debunk in 60 seconds", narrated flash fiction over the illustrations.
- **Merch:** art prints of openers, a bestiary card deck, postcards, stickers, tote bags, a moon-calendar poster.
- **Events:** "horror reading nights" at cafés and campuses during winter; writing workshops; a yearly short-story award ("অন্ধকার পুরস্কার").

### 5.9 Community and contributor pipeline
- **Open submissions** with a clear guideline page (§20.5), payment terms and response time.
- **Campus ambassadors** at universities (DU, JU, BUET, RU, CU, SUST…) to distribute, collect submissions and run reading nights.
- **Writer's room:** a small Discord or Facebook group for regular contributors.
- **Young writers' issue** once a year (age 16–25), with mentoring.

### 5.10 Public-domain treasure chest (cheap, rights-safe content)
Always verify status for your target countries before publishing.
- **Art references** (for style study and AI style training): Gustave Doré, Francisco Goya (*Los Caprichos*, *Disasters of War*), Giovanni Battista Piranesi (*Carceri*), Odilon Redon, Félicien Rops, Harry Clarke, Hokusai and Tsukioka Yoshitoshi (Japanese ghost prints), Kalighat paintings, **Battala woodcuts** (19th-century Calcutta popular prints: very local and very on-brand), old anatomical atlases, Ernst Haeckel's *Art Forms in Nature*, old maps (Rennell's *Bengal Atlas*).
- **Text:** the Bangla classics listed in §4.1 জ and the world weird fiction listed in §4.1 ঘ.
- **Sources:** Wikimedia Commons, Internet Archive, Biodiversity Heritage Library, Library of Congress, Rijksmuseum, The Met Open Access, David Rumsey Map Collection.

---

<a id="6-issue-blueprint"></a>
## 6. Issue blueprint

### 6.1 Standard print issue: 72 pages + 4 cover pages
72 is a multiple of 8, so it prints cleanly in signatures (4 × 16 + 8). Cover pages: C1 (front), C2 (inside front), C3 (inside back), C4 (back).

| Pages | Count | Section | Fixed / rotating | Notes |
|---|---|---|---|---|
| C1 | – | Cover | Fixed | Cover-story art + hand-lettered title + 3–4 coverlines |
| C2 | – | Inside front | Fixed | Full-bleed atmospheric art + issue epigraph *or* a paid ad later |
| 1–2 | 2 | সূচিপত্র | Fixed | Contents spread, content-warning legend, moon strip |
| 3 | 1 | নথিরক্ষকের নোট + masthead | Fixed | Editorial + team credits |
| 4 | 1 | এই মাসের অন্ধকার | Fixed | Almanac, sky, dark word, on-this-day |
| 5–14 | 10 | **প্রচ্ছদ গল্প** (cover horror) | Rotating sub-genre | 2-page opener spread + 8 pages text with 1–2 spot illustrations |
| 15–20 | 6 | অপরাধের ছায়া | Fixed slot | + "Did you catch it?" box |
| 21–26 | 6 | দ্বিতীয় গল্প | Rotating: 2nd horror *or* sci-fi | Alternates monthly |
| 27–32 | 6 | কেস-ফাইল | Fixed | Dossier layout |
| 33–36 | 4 | ধারাবাহিক | Fixed (6-part seasons) | Cliffhanger ending |
| 37–40 | 4 | অস্বস্তিকর বিজ্ঞান | Rotating column | |
| 41–42 | 2 | মাথার ভেতর গোলকধাঁধা | Fixed | Two-page paradox explainer |
| 43–48 | 6 | কালো ফ্রেম (comic) | Fixed | |
| 49–52 | 4 | ইতিহাসের অন্ধকার ঘর | Rotating desk | |
| 53–58 | 6 | অন্য অন্ধকার *or* পুরোনো পাতার আতঙ্ক | Alternating | Translation / classic revival |
| 59–61 | 3 | এক পৃষ্ঠার অন্ধকার ×3 | Fixed | Flash fiction |
| 62–63 | 2 | মিথ্যার ময়নাতদন্ত | Rotating column | |
| 64 | 1 | ভূতকোষ card | Fixed | Perforated in print |
| 65–66 | 2 | মুখোমুখি *or* রাতের মানুষ *or* পরিত্যক্ত | Rotating | |
| 67–68 | 2 | দেখুন, পড়ুন, খেলুন | Fixed | Reviews |
| 69 | 1 | কমেন্টের অন্ধকার + দুই বাক্যে দুঃস্বপ্ন | Fixed | |
| 70 | 1 | আপনিই গোয়েন্দা + শব্দজট/সংকেত | Fixed | |
| 71 | 1 | র‍্যাবিট হোল | Fixed | Can expand online |
| 72 | 1 | সূত্র, সংশোধনী, AI credits, পরের সংখ্যায় | Fixed | |
| C3 | – | Inside back | Fixed | Submission call / subscription / ARG hint |
| C4 | – | Back cover | Fixed | A single eerie image + one line. *Or* a paid ad later |

**Approximate word budgets** (Bangla, ~180 × 250 mm page, 10.5 pt; finalize after test pages):
| Slot | Words (approx.) |
|---|---|
| Cover story | 3,000–4,000 |
| Crime / second story | 1,800–2,500 |
| Translation / classic | 2,000–2,800 |
| Case file | 1,800–2,400 + graphics |
| Serial chapter | 1,300–1,600 |
| Science feature | 1,200–1,600 |
| Two-page explainer | 500–700 + diagrams |
| Dark history | 1,200–1,600 |
| Flash fiction | 150–400 each |
| Debunk | 600–900 |
| Reviews | 150–250 each |

> Make **3–4 real sample pages** before locking the word counts: test font size, columns and image sizes (your PDF's advice is right).

### 6.2 Lean issue: 48 pages (emergency fallback)
For months with fewer submissions or less time: cover story (10), crime (6), case file (6), serial (4), science or history (4), comic (4), flash ×2 (2), debunk (2), front matter (4), community + reviews (4), bestiary + back matter (2) = **48**.

### 6.3 Online issue structure
- **Issue landing page:** the cover, animated living-cover loop, editor's note, list of pieces with tags and reading times.
- **Each piece is its own web page**: full text, opener art, margin notes, audio player (where available), content-warning tap-reveal, "next in this issue" link.
- **Release rhythm (keeps traffic up all month):**
| Day | Release |
|---|---|
| Day 1 (new issue) | PDF/flipbook for members; cover story, editorial, almanac free online |
| Day 3–5 | Case file + science |
| Day 10 | Comic preview + flash fiction |
| Day 15 | Two-sentence challenge prompt + audio story |
| Day 20 | Dark history + debunk |
| Day 25 | Reader challenge results, ARG clue hint, next-issue teaser |
| Last 3 days | Teaser art snippets (from your PDF) |
- **Free vs member content:** see §16.2.

---

<a id="7-calendar"></a>
## 7. 12-month editorial calendar (Bangla seasons)

Each issue carries **both dates**: e.g., *বৈশাখ ১৪৩৪ · এপ্রিল ২০২৭*. Themes are loose: the cover story, comic, one non-fiction piece and the cover build the theme; other pieces can vary (from your PDF). Your PDF's six themes are included below.

**Proposed timing:** a free **"সংখ্যা ০"** preview zine at **Ekushey Boi Mela (February 2027)** to build the audience, then **Issue 01 on Pohela Boishakh 1434 (14 April 2027)**: "the first darkness of the new year."

| # | Bangla month (approx.) | Theme | Cover sub-genre | 2nd story | Case / non-fiction anchor | Science / history | Bestiary card |
|---|---|---|---|---|---|---|---|
| 01 | বৈশাখ (Apr–May) | **নদীর নিচে আরেকটি রাত** (Another night beneath the river) | Folk horror | Cosmic | A documented historical river mystery | Deep-ocean sounds; Swatch of No Ground | মেছো ভূত |
| 02 | জ্যৈষ্ঠ (May–Jun) | **শুকনো পুকুর** (The dried pond): heat, drought, what surfaces | Supernatural | Sci-fi (climate) | Bhawal Sannyasi case (Part 1 of 2) | Heat and hallucination science | পেত্নী |
| 03 | আষাঢ় (Jun–Jul) | **যে বাড়ি ঘুমায় না** (The house that doesn't sleep) | Gothic | Crime | Bhawal Sannyasi (Part 2) | Infrasound and "haunted" houses | ব্রহ্মদৈত্য |
| 04 | শ্রাবণ (Jul–Aug) | **বর্ষার ভূত** (monsoon ghost special) | Supernatural | Folk | A colonial-era police case (*দারোগার দপ্তর*) | Ball lightning | নিশি |
| 05 | ভাদ্র (Aug–Sep) | **জলের তলার গ্রাম** (The drowned village): floods, haor | Cosmic | Medical | Vanished island: South Talpatti | Thalassophobia showcase | যখ |
| 06 | আশ্বিন (Sep–Oct) | **মুখোশ** (Masks): impostors, identity | Crime (cover) | Urban | Famous impostors | Capgras syndrome; face perception | গেছো ভূত |
| 07 | কার্তিক (Oct–Nov) | **অমাবস্যা বিশেষ** (double issue) | All six horror sub-genres (anthology) | – | Cursed objects: Koh-i-Noor & Hope Diamond | Sleep paralysis (বোবায় ধরা) | শাঁকচুন্নি |
| 08 | অগ্রহায়ণ (Nov–Dec) | **মাঠের আলেয়া** (Lights in the field): harvest, rural taboos | Folk | Sci-fi | Dancing plague and mass hysteria | Will-o'-the-wisp chemistry | আলেয়া |
| 09 | পৌষ (Dec–Jan) | **শহর যখন অফলাইন** (When the city goes offline) | Urban | Crime (cyber) | A deepfake voice-scam investigation | Surveillance and digital forensics | কানাভুলো |
| 10 | মাঘ (Jan–Feb) | **নিষিদ্ধ মানচিত্র** (Forbidden maps): ciphers, lost cities | Gothic | Translation | Voynich manuscript / Indus script | Phantom islands; Wari-Bateshwar | স্কন্ধকাটা |
| 11 | ফাল্গুন (Feb–Mar) | **শরীরের গোপন দরজা** (The body's secret door) + Boi Mela anthology | Medical | Supernatural | History of asylums | Permafrost microbes; Cotard's syndrome | ডাকিনী |
| 12 | চৈত্র (Mar–Apr) | **আকাশ থেকে কোনো উত্তর নেই** (No answer from the sky) + ARG finale | Sci-fi/Cosmic | Folk | The Wow! signal | Fermi paradox; the Great Filter | Year finale: "the Keeper" |

**Rotation check:** every horror sub-genre gets at least 2 cover/second slots per year; every non-fiction desk appears at least twice.

---

<a id="8-issue-01"></a>
## 8. Issue 01 in full detail

**Issue:** সংখ্যা ০১ · বৈশাখ ১৪৩৪ · April 2027
**Theme:** **নদীর নিচে আরেকটি রাত** (Another night beneath the river)
**Cover:** a half-submerged country boat under a foggy mangrove canopy at night, one hurricane lantern still burning *under* the water. Woodcut-etching hybrid; title hand-lettered in bone white; the word "নিচে" in oxblood.

**Coverlines:**
- শেষ খেয়ার যাত্রী, *যে নৌকার যাত্রীদের কেউ মুখ তুলছে না*
- সমুদ্রের অচেনা শব্দ যাচাই হয় কীভাবে?
- সাত নম্বর লকার, *মৃত মানুষের লকারে প্রতি মাসে নতুন চিঠি*
- ভাইরাল "নদীর ভূত" ভিডিওর ময়নাতদন্ত

### 8.1 Full lineup (titles and premises are original proposals)
| Slot | Title | Premise | Visual |
|---|---|---|---|
| Cover story · Folk horror | **শেষ খেয়ার যাত্রী** | A ferryman on a remote Sundarbans-edge river takes the last crossing every night. Tonight his passengers keep their faces down, and his dead father's rule was "never count the passengers on the last boat." | Woodcut: ferry landing, single lantern, faces hidden under shawls, mist |
| Crime | **সাত নম্বর লকার** | A railway-station locker belonging to a man dead for three years receives a new letter every month. A young station clerk opens one. | Noir: locker rows, a hand, wet floor reflection |
| Second story · Cosmic | **তলদেশে যে আলো জ্বলে** | A research vessel over the *Swatch of No Ground* records a light pattern from the canyon floor that matches the structure of a village drowned 200 years ago. | Mezzotint: tiny ship, vast black water, faint geometric glow below |
| Case file | **নদীর খাতা: একটি নথিসমৃদ্ধ ঐতিহাসিক মামলা** | Choose a documented historical river-related case (to finalize after research) | Dossier collage |
| Serial, Part 1 | **দপ্তর ১৩: প্রথম নথি** | A young archivist inherits a key to an office that doesn't appear in the building plan | Charcoal: a door at the end of a corridor |
| Science | **সমুদ্রের অচেনা শব্দ যাচাই হয় কীভাবে?** | Deep-ocean sounds (Bloop, Upsweep, Julia): what they were thought to be vs what science found; plus our own Swatch of No Ground | Scientific plate: spectrograms as engraved art |
| Two-page explainer | **সময় সবার জন্য এক নয় কেন?** | Time dilation explained with a river-current metaphor | Diagrammatic etching |
| Comic | **জানালার ওপারে জোয়ার** | A woman in a Dhaka high-rise sees river water outside her 14th-floor window every night at 3:00 | Ink noir, 6 pages, silent final panel |
| Dark history | **মগের মুলুক: হার্মাদ জলদস্যুদের সত্য ইতিহাস** | The Arakanese-Portuguese pirates of the Bay of Bengal, and how a phrase was born | Archival treatment, old map |
| Classic revival | A public-domain Bangla ghost story (to select after verifying status) | Annotated reprint | New woodcut illustration |
| Flash ×3 | **ভুল নম্বর** / **লিফট** / **স্মৃতিভ্রংশ** | Three separate premises (from your PDF) | Spot illustrations |
| Debunk | **ভাইরাল "নদীর ভূত" ভিডিওর ব্যবচ্ছেদ** | Frame-by-frame breakdown of a (real, viral) fake river-ghost clip | Forensic annotation |
| Bestiary | **ভূতকোষ ০১: মেছো ভূত** | Regional variants, fishing culture, the psychology behind it | Collectible card |
| Interview | **মুখোমুখি: একজন খেয়া-মাঝির ৩০ বছরের রাত** | A real boatman's nights (oral history; not about ghosts unless he brings it up) | Real portrait, house-style treatment |
| Reviews | 1 book, 1 film/series, 1 indie horror game | Spoiler-free | Small thumbnails |
| Challenge | **"নৌকায় উঠেই বুঝলাম…"** | Two-sentence horror prompt (results in Issue 02) | – |
| You are the detective | **ঘাটের চায়ের দোকান** | A small solvable mystery with 6 clues | Illustrated scene with hidden clues |
| Rabbit hole | A strange spot on Google Maps along a Bangladeshi river (to be researched) | – | Map screenshot, annotated |
| ARG clue #1 | Hidden in the cover-story opener: a sequence of boat numbers that decode to a URL | – | – |

### 8.2 Issue 01 production checklist (pre-launch specific)
- [ ] Finalize name, logo, tagline
- [ ] Commission or write the cover story; get the comic artist on board early (comics take longest)
- [ ] Verify public-domain status of the classic revival story
- [ ] Interview the boatman (consent form, photo release)
- [ ] Find a real viral clip to debunk, and get permission or use screenshots under fair-dealing/critique norms (check local law)
- [ ] Build the website issue page and audio player
- [ ] Print 3 test pages on your chosen paper; check that the darks don't turn muddy
- [ ] Prepare the Issue 02 buffer: at least the cover story and case file drafted

---

<a id="9-art-direction"></a>
## 9. Story opener and art direction system

### 9.1 Opener layout (every fiction piece)
```
┌──────────────────────────────────────────┐
│ [stamp] গল্প · লোকজ হরর     নথি নং ১৪৩৪/০১/০১ │
│                                          │
│        ░░░ monochrome illustration ░░░    │
│        ░░ (negative space top for ░░░     │
│        ░░  the title)              ░░░    │
│                                          │
│   শেষ খেয়ার যাত্রী   ← hand-lettered title │
│   লেখক: ……  |  চিত্র: ……                │
│                                          │
│   "যে রাতে নদী গুনতে ভুলে যায়…" ← 1-line hook │
│   ⚠ content warning icons                │
│                                          │
│   মূল গল্পের প্রথম অনুচ্ছেদ (drop cap)…        │
└──────────────────────────────────────────┘
```

| Slot | Image size |
|---|---|
| Cover story | Full 2-page spread or a full page + title page |
| Crime / second story / translation | Full page or two-thirds page |
| Serial | Half page (consistent frame each chapter, like a TV series' title card) |
| Flash fiction | Small spot illustration (about 1/6 page) |
| Comic | Splash panel = opener |

**Rules (from your PDF, kept):**
- The image never reveals the twist or the ending.
- Crime stories use the same horror-noir visual language, but no ghosts or supernatural elements unless the story has them.
- No scratch texture *behind body text*; texture only on margins and images (readability).
- One clear focal point; clean negative space for the title.

### 9.2 Art direction rules
| Element | Direction |
|---|---|
| Color | Black, white, grays only (plus the accent, typeset, never in the image) |
| Texture | Scratches, ink, grain, wear, paper stains |
| Light | One main light source; deep but readable shadows |
| Subject | A disturbing moment or symbol from the story |
| Location | Believable Bangladeshi or story-specific environments with accurate local details (bamboo, tin roofs, lungi/saree/shawl, CNG, rickshaw, ghat steps, mangrove roots, ceiling fans, window grilles) |
| Fear | Absence, wrong reflection, abnormal shape, unknown presence |
| **Avoid** | Cartoon, glossy 3D, neon, gratuitous blood, the same monster in every image, Western-default faces and architecture, ethnic or religious caricature |

### 9.3 The master prompt template (English works best for image models)
```
Editorial opening illustration for a Bengali horror magazine.
Scene: [specific, spoiler-free moment from the story].
Setting: [precise location, architecture, landscape, era, Bangladeshi details].
Subject: [character, object, or barely visible presence].
Composition: [camera angle, where the focal point sits], large empty dark area at the top for a title.
Technique: [woodcut | copper etching with crosshatching | charcoal on rough paper | mezzotint | photocopy noise | anatomical engraving].
Strict monochrome black, white and grayscale. Realistic anatomy and believable materials.
Scratchy drypoint lines, rough charcoal, distressed ink, subtle grain, atmospheric depth.
Low-key lighting from a single source: [lantern | moon | phone screen | streetlight].
Restrained, quiet dread. One clear focal point.
No text, no lettering, no logo, no watermark.
```
**Negative prompt** (for SDXL-type models; FLUX-type models mostly ignore negatives, so put "avoid" ideas into the positive as *"clean, no color"* etc.):
```
color, saturated, neon, cartoon, anime, 3d render, glossy, plastic skin, text, letters, watermark, logo, signature, gore, blood splatter, extra fingers, deformed hands, oversharpened, HDR
```

### 9.4 Prompt library by section (starting points)
1. **Folk · ferry ghat**
   `A deserted wooden ferry landing on a Sundarbans-edge river at midnight, one kerosene hurricane lantern on wet brick steps, a lone boatman in a lungi and shawl looking at a human-shaped absence in the river mist, mangrove roots like fingers, woodcut print with gouge marks and drypoint scratches, strict monochrome, deep shadows, no visible monster, no text.`
2. **Gothic · zamindar bari**
   `Interior of a decaying zamindar mansion in rural Bengal, a long portrait gallery where one frame is empty and dripping with damp, moonlight through broken louvered windows, crumbling plaster, copper etching with dense crosshatching, strict black and white, Piranesi-like depth, quiet dread, no text.`
3. **Urban · metro**
   `An empty elevated metro station in Dhaka at 3 a.m., fluorescent light flickering, a single passenger on the far platform whose reflection in the train window faces the wrong way, CCTV still with photocopy noise and dither, harsh flash contrast, monochrome, no text.`
4. **Cosmic · deep sea**
   `A tiny research ship on a vast black Bay of Bengal at night, far below the surface faint geometric lights arranged like the streets of a drowned village, enormous scale, mezzotint velvet blacks, stippled highlights, monochrome, awe and dread, no text.`
5. **Supernatural · heirloom**
   `An old harmonium in a dark Old Dhaka room, its keys pressed down by no one, dust motes in a single shaft of light, a framed photograph turned to the wall, charcoal on rough paper with smudged edges, monochrome, intimate and sad, no text.`
6. **Medical · ward**
   `A dengue ward at night in a Bangladeshi district hospital, rows of mosquito nets glowing faintly, every patient sleeping in exactly the same pose, a nurse frozen at the far end, anatomical-engraving linework, clinical and cold, monochrome, no text.`
7. **Crime · locker**
   `Rows of old steel lockers in a railway station, locker number seven slightly open with an envelope inside, wet floor reflecting a single bulb, venetian-blind shadows, film noir high contrast ink, monochrome, no text.`
8. **Sci-fi · climate Dhaka**
   `A flooded future Dhaka with half-submerged high-rises and floating bamboo walkways, a huge sea wall on the horizon with searchlights, blueprint-negative technical drawing style, white lines on black, scanlines, monochrome, no text.`
9. **Science plate · deep-ocean sound**
   `A 19th-century scientific engraving plate showing a sound spectrogram as a mysterious mountain range, with an anglerfish and a hydrophone drawn like specimens, scale bars, numbered specimen labels left blank, monochrome engraving, no readable text.`
10. **Bestiary · মেছো ভূত**
   `A gaunt shadowy figure crouching at the edge of a village fish market at night, only its long fingers and the glint of fish scales visible, bamboo baskets, kerosene lamp, woodcut style inspired by 19th-century Calcutta popular prints, monochrome, eerie but not grotesque, no text.`

### 9.5 Consistency methods (so every issue looks like one magazine)
1. **Fixed style suffix:** keep the "Technique + monochrome + no text" block identical in every prompt.
2. **Style reference images:** feed 2–4 approved images as style references (IP-Adapter / Redux / the model's reference-image feature).
3. **Your own style LoRA (best):** train on 30–80 images in your house style (public-domain engravings + your own approved outputs + your own hand-drawn scratches). See §12.4.
4. **Same post-processing pass** for every image: the darkroom script (§13.1) unifies grain, contrast and scratches.
5. **A human finishing pass** in Krita/GIMP: fix hands, faces, local details; add hand-drawn scratches.
6. **Seed log:** record prompt, seed, model, LoRA and settings for every published image (also needed for AI disclosure).

---

<a id="10-online-edition"></a>
## 10. The online edition

### 10.1 What "modern magazine" means online
| Feature | Why |
|---|---|
| Dark mode by default, with a "paper" light mode toggle | Brand mood + readability choice |
| Every piece is a fast web page (not just a PDF) | Shareable, searchable (SEO), readable on cheap phones and slow data |
| Audio narration player | Bangla audio stories are hugely popular |
| Ambient sound toggle | Mood |
| Living covers (short motion loops) | Social media hooks |
| Content-warning tap-reveal | Respect and accessibility |
| Tags by sub-genre and desk | Discovery ("all folk horror", "all case files") |
| Interactive fear map (Leaflet + OpenStreetMap) | Signature feature, grows every month |
| Hidden ARG pages | Engagement |
| Membership + PDF/flipbook downloads | Revenue |
| Newsletter | An audience you own (Facebook reach can drop any time) |
| Submissions form | Contributor pipeline |

### 10.2 Reading experience specs
- Body text color `#E9E3D5` (bone) on `#0B0B0C`/`#121214`: **never pure white on pure black** (eye strain, halation).
- Bangla body 18–20 px, line-height 1.75, max-width ~38em, ragged right.
- Opener images: full-width, with lazy-loaded responsive sizes (AVIF/WebP).
- Respect `prefers-reduced-motion`: disable lantern mode and motion loops.
- Font-size controls (A− / A+).
- Alt text for every image (in Bangla).
- Works offline after first load (PWA): great for night reading with bad data.

### 10.3 Recommended tech stack (cheap, fast, Bangla-safe)
**Phase 1 (launch, almost free):**
| Need | Tool | Why |
|---|---|---|
| Site generator | **Astro** (with MDX content collections) | Static, very fast, cheap; write each piece as a Markdown file |
| Hosting | **Cloudflare Pages** or **Netlify** (free tiers) | Free, global CDN, fast in Bangladesh |
| Fonts | Self-host Tiro Bangla / Noto Serif Bengali / Hind Siliguri as WOFF2 | Don't rely on the reader's system fonts |
| Search | **Pagefind** (static search) | No server needed; **test Bangla word search** quality before relying on it |
| Map | **Leaflet + OpenStreetMap** | Free, open |
| Flipbook (optional) | **StPageFlip** (JS library) or a hosted flipbook service | Page-turn effect for the digital issue |
| Newsletter | **Listmonk** (self-hosted, open source) or Buttondown / MailerLite | Own your audience |
| Analytics | **Umami** or **Plausible** (privacy-friendly) | No invasive tracking |
| Comments | Keep discussions on Facebook at first; later **Remark42** (self-hosted) | Your audience already lives on Facebook |
| Forms (submissions, challenges) | Google Forms → later Tally or a self-hosted form | Simple start |

**Phase 2 (memberships and payments):**
- Bangladesh payments: **bKash, Nagad, cards** via local gateways such as **SSLCommerz, aamarPay, ShurjoPay** (compare fees and onboarding requirements; most need a trade license and bank account).
- Options:
  - **WordPress + WooCommerce + a local payment plugin** + a membership plugin (easiest, most BD-developer-friendly), with your Astro site kept for reading *or* move reading into WordPress with a custom dark theme.
  - **Ghost** (beautiful publishing + memberships), but its built-in payments use Stripe, which isn't available for Bangladeshi businesses as of my knowledge. Only workable with workarounds.
  - **Custom:** Astro + a small backend (Supabase/PocketBase) + gateway API. Most flexible, most work.
- International readers (West Bengal, diaspora): check which global platforms (Gumroad, Payhip, Ko-fi, etc.) currently support payouts to Bangladesh before choosing.

**Phase 3:** a PWA app feel, push notifications for new issues, an audio podcast feed (RSS).

### 10.4 Content repository structure (one source → web + print)
```
andhakarnama/
├── issues/
│   └── 1434-01-boishakh/
│       ├── issue.yml               # theme, date, cover, lineup, ARG clue
│       ├── stories/
│       │   ├── shesh-kheyar-jatri.md   # frontmatter: title, author, artist, type: golpo|nothi, subgenre, cw: [...], words
│       │   └── ...
│       ├── art/
│       │   ├── raw/                # AI drafts + seed logs (not published)
│       │   ├── final/              # print-ready 300/1200 ppi TIFF
│       │   └── web/                # AVIF/WebP
│       ├── audio/
│       └── print/                  # print CSS overrides, exported PDFs
├── design/                         # tokens.css, fonts, textures, logo, stamps
├── site/                           # Astro project
├── print/                          # Paged.js / Vivliostyle templates
├── scripts/                        # darkroom.py, comfy_batch.py, watermark.py, ...
├── lore/                           # lore bible (district map, characters)
└── docs/                           # style guide, submission guidelines, contracts
```
Put it under **Git** (GitHub private repo): you get version history, backups, and the ability to collaborate.

### 10.5 SEO and discoverability (Bangla)
- Bangla titles and meta descriptions; English slugs (`/golpo/shesh-kheyar-jatri`) for shareable links.
- Open Graph images: auto-generated card = opener art + Bangla title (pre-rendered, since social sites don't always render Bangla fonts correctly).
- Topic hub pages: "বাংলার লোককথার ভূত", "অমীমাংসিত রহস্য", "বাংলাদেশের পরিত্যক্ত বাড়ি" are search traffic magnets.
- Structured data (Article, Person, PodcastEpisode).

### 10.6 PDF edition and piracy
- Bangla PDFs often have **broken copy-paste** (complex script shaping). That's fine for reading but bad for accessibility and search, which is another reason the **web version is primary**.
- Reality: paid PDFs get shared in Facebook groups. Mitigate (you can't fully prevent):
  - **Per-buyer watermark** with an order ID on every page (script in §13.3).
  - Make the **web/membership experience better than the PDF** (audio, extras, ARG, early access).
  - Keep the price low enough that buying is easier than hunting for a pirated copy.

---

<a id="11-print-edition"></a>
## 11. The print edition

### 11.1 Format options
| Option | Trim size | Pros | Cons |
|---|---|---|---|
| **A (recommended)** | ~180 × 250 mm (B5-like) | Book-like, "dossier," cheaper paper, fits bags and shelves | Less "magazine" presence |
| B | A4, 210 × 297 mm | Big art impact, classic magazine | More paper cost; heavier |
| C | ~6 × 9 in (152 × 229 mm) digest | Pulp-digest nostalgia, cheapest | Small art; tight comics |

**Ask your printer first** which trim fits their press sheet sizes (local presses commonly work with Demy/Double Demy/Crown sheet sizes). The right trim can cut paper waste a lot.

### 11.2 Paper and binding
| Part | Suggested | Notes |
|---|---|---|
| Interior | 80–100 gsm uncoated offset, white *or* cream/book paper | Cream = vintage mood but lower contrast; **test the darkest image on both** |
| Art-heavy signature (optional) | 100–115 gsm matte art paper for the comic/opener signature | Better blacks |
| Cover | 250–300 gsm art card, matte lamination, spot UV on title/eyes | Matte black feels premium |
| Binding | **Saddle stitch** up to ~64–72 pp at moderate paper weight; **perfect binding** for 72+ or thicker paper | Perfect binding gives a spine (title on spine = shelf collectible) |

### 11.3 Prepress specifications (send this to designers and printers)
| Spec | Value |
|---|---|
| Bleed | 3 mm all sides |
| Safe margin | 5–6 mm inside trim; 10 mm+ from spine on perfect binding |
| Photo/grayscale images | 300 ppi at final size, grayscale, **converted with the printer's dot-gain profile** |
| Scratchy line art (pure black and white) | **1-bit bitmap at 1200 ppi** → razor-sharp etching lines |
| Body text black | 100% K only (never rich black for small text) |
| Large black areas (cover) | Rich black (e.g., C40 M30 Y30 K100) only on CMYK cover; ask the printer for their recipe |
| Total ink limit | Ask the printer (often ~260–300% for uncoated) |
| Dot gain | Uncoated paper darkens midtones a lot → **lift shadows and midtones** before print or darks turn muddy. Print a test page! |
| Fonts | Embedded (PDF/X-1a or PDF/X-4 as your printer requires) |
| Large dark pages on thin paper | Watch for show-through and set-off; use 85–90% gray texture instead of solid black where possible |

### 11.4 Print economics strategy
- The **black-only interior** is your biggest cost advantage. Monochrome isn't just style, it's economics.
- Start with **pre-orders** (collect money first, then print the exact quantity plus a small surplus).
- Get quotes from 2–3 presses for 300 / 500 / 1,000 copies; unit cost drops sharply with quantity.
- Digital (short-run) printing for under ~200 copies; offset above that (confirm the break-even with your printer).

### 11.5 Editions
| Edition | Contents |
|---|---|
| Standard | Magazine + perforated bestiary card |
| Collector (limited, numbered) | + kraft "case file" envelope, evidence inserts, an art print, a wax-seal sticker, signed by the cover artist |
| Annual box | 12 issues + a slipcase + the year's bestiary card set |

### 11.6 Distribution channels (Bangladesh first)
1. **Direct:** your website and Facebook shop, with courier delivery (Pathao, RedX, Steadfast, Sundarban Courier, etc.; compare COD support and rates).
2. **Online bookstores:** e.g., Rokomari (check their periodical/consignment terms).
3. **Bookshops:** Nilkhet, Banglabazar, Aziz Super Market (indie culture), Baatighar, campus bookstalls.
4. **Ekushey Boi Mela** (February): annual anthology + back issues + collector edition. Needs a publisher stall or a partnership with an existing publisher.
5. **Campus ambassadors** (§5.9).
6. **Later:** Kolkata (College Street) and diaspora via international shipping or POD. Note that spelling conventions differ (Bangla Academy vs Paschimbanga Bangla Akademi); keep your house standard consistent.

---

<a id="12-ai-tools"></a>
## 12. AI tools for your PC (RTX 3050 8GB VRAM · 24GB RAM)

> **Decision (6 December 2026):** text is written with **Claude**; images with **Nano Banana** (Gemini image models via API) instead of local image models; translation and audio tools are postponed. Layout happens in the local **অন্ধকারনামা Studio** web app in this folder (see `README.md` and `CLAUDE.md`). The local-model notes below stay as a reference only.

> The AI model landscape changes every few months. The specific model names below were current as of late 2026 research. **Always check the model card (license + VRAM needs) on Hugging Face before downloading**, and prefer models whose license allows **commercial use** (you'll be selling the magazine).

### 12.1 What your hardware can realistically do
| Task | Fits on 8GB VRAM? | Notes |
|---|---|---|
| Image generation (SDXL) | ✅ Comfortable | ~1024px images in seconds to tens of seconds; huge LoRA ecosystem |
| Image generation (FLUX.2 klein 4B, Z-Image Turbo) | ✅ With GGUF/quantized versions | Modern quality; few-step fast generation |
| Image generation (large 12–20B models: FLUX.1-dev, Qwen-Image) | ⚠️ Possible with GGUF Q4 + `--lowvram` + RAM offload | Slow; check licenses (FLUX.1-dev is **non-commercial**) |
| Upscaling to print size | ✅ | Real-ESRGAN / 4x models, tiled |
| LoRA training (SDXL) | ⚠️ Possible with memory optimizations | Slow but doable overnight |
| LLM 7–14B (Q4) | ✅ | Runs mostly or fully on GPU |
| LLM ~30B MoE (e.g., Qwen3-30B-A3B, Q4) | ⚠️ Yes, with CPU/RAM offload | MoE models run surprisingly well on 8GB + 24GB RAM |
| LLM 30B+ dense | ❌ Too slow | Use a cloud model for these tasks |
| Speech-to-text (Whisper) | ✅ | faster-whisper large-v3 / turbo |
| Bangla TTS (Indic Parler-TTS, IndicF5) | ✅ | Short passages at a time |
| Short image-to-video (2–5 s) | ⚠️ With low-VRAM tools (FramePack, Wan small/GGUF) | Slow; fine for 4–6 s "living covers" |

**Golden rules for 8GB:**
1. **Run one big model at a time.** Close Ollama/LM Studio before ComfyUI, and vice versa (`ollama stop <model>`).
2. Use **GGUF** quantized image models (ComfyUI-GGUF) and **fp8 / GGUF text encoders**.
3. Generate around **1–1.5 megapixels**, then **upscale**. Don't generate at print size.
4. Use **tiled VAE decode** for big images.
5. Close Chrome/Discord hardware acceleration while generating (they use VRAM).
6. Set the Windows **page file to 32–48 GB** on an SSD so RAM offload doesn't crash.
7. Keep NVIDIA drivers updated; keep models on your fastest SSD.

### 12.2 Recommended local stack (install in this order)
| # | Tool | What for | Link / repo |
|---|---|---|---|
| 1 | **Pinokio** *or* **Stability Matrix** | One-click installers and managers for ComfyUI, Forge, FramePack, etc. | pinokio.computer · `LykosAI/StabilityMatrix` |
| 2 | **ComfyUI** | Main image engine (node workflows, API for batch scripts) | `comfyanonymous/ComfyUI` |
| 3 | **ComfyUI-Manager** + **ComfyUI-GGUF** | Install custom nodes; run quantized models | `Comfy-Org/ComfyUI-Manager` · `city96/ComfyUI-GGUF` |
| 4 | **Krita + Krita AI Diffusion** plugin | Painting, inpainting, compositing, hand finishing; uses ComfyUI as backend | krita.org · `Acly/krita-ai-diffusion` |
| 5 | **Ollama** *or* **LM Studio** | Local LLMs | `ollama/ollama` · lmstudio.ai |
| 6 | **Open WebUI** *or* **AnythingLLM** | Chat UI + RAG over your research PDFs | `open-webui/open-webui` · `Mintplex-Labs/anything-llm` |
| 7 | **faster-whisper** | Interview transcription | `SYSTRAN/faster-whisper` |
| 8 | **IndicTrans2** | English ↔ Bangla translation drafts | `AI4Bharat/IndicTrans2` |
| 9 | **Indic Parler-TTS / IndicF5** | Bangla text-to-speech for audio drafts | Hugging Face: `ai4bharat/indic-parler-tts`, `ai4bharat/IndicF5` |
| 10 | **Upscayl** *or* Real-ESRGAN | Upscaling | `upscayl/upscayl` · `xinntao/Real-ESRGAN` |
| 11 | **GIMP + G'MIC**, **Inkscape** | Texture filters, engraving effects, vectorizing hand lettering | gimp.org · gmic.eu · inkscape.org |
| 12 | **Python 3.11+** with Pillow, NumPy, OpenCV, pypdf, reportlab | Automation scripts (§13) | – |

### 12.3 Image models: what to use for what
| Model | Strength | 8GB approach | License (verify!) | Use for |
|---|---|---|---|---|
| **FLUX.2 [klein] 4B** | Modern quality, good prompt following, fast (few steps) | GGUF Q4–Q8 via ComfyUI-GGUF | Apache 2.0 for the 4B (the 9B variant is reported as **non-commercial**) | **Main opener generator** |
| **Z-Image Turbo** | Photoreal and artistic, fast, small | GGUF Q8 + Qwen3-4B text encoder | Check model card | Realistic scenes, then the darkroom pass |
| **SDXL fine-tunes** (e.g., Juggernaut XL and other photoreal/art checkpoints) | Huge LoRA and ControlNet ecosystem; easy to train LoRAs | Native fp16 fits | CreativeML OpenRAIL++-M (commercial OK with use restrictions); check each fine-tune | **Style LoRA training**, ControlNet compositions, inpainting in Krita |
| **Chroma** (FLUX.1-schnell-based community model) | Strong artistic styles | GGUF | Apache 2.0 (check) | Etching/woodcut experiments |
| **FLUX.1 [schnell]** | Fast, decent | GGUF | Apache 2.0 | Backup |
| FLUX.1 [dev] | High quality | GGUF Q4, slow | **Non-commercial** unless you buy a license | Avoid for the commercial magazine |
| Qwen-Image / Qwen-Image-Edit | Great composition and editing | Heavy GGUF + offload; slow | Apache 2.0 (check) | Occasional edits if you have patience |

**Practical choice:** start with **FLUX.2 klein 4B (GGUF)** for openers and **SDXL** for LoRA training, inpainting and ControlNet work in Krita.

### 12.4 Train your own house-style LoRA (your secret weapon)
- **Trainers:** `kohya-ss/sd-scripts` (with the `bmaltais/kohya_ss` GUI), `Nerogar/OneTrainer`, or `ostris/ai-toolkit` (FLUX-family LoRAs; check 8GB support for your chosen base model).
- **Dataset (30–80 images, rights-clean):**
  - Public-domain engravings, etchings, woodcuts and charcoal works (§5.10), especially **Battala woodcuts**, Doré, Goya, Piranesi, Redon.
  - Photos you take yourself (ghats, alleys, old houses) converted by the darkroom script.
  - Your own ink scratches, hatching and lettering scans.
  - **Never** train on living artists' work without permission. Never put living artists' names in prompts.
- **Captions:** describe content, not style; put a trigger word like `andhakar_style` at the start.
- **8GB SDXL settings to start with:** rank 16–32, batch size 1, gradient checkpointing on, fp16/bf16 mixed precision, 8-bit Adam (or Adafactor), 1024px buckets, ~1,500–3,000 steps, cache latents and text encoder outputs.
- Train **separate small LoRAs** for different textures if needed: `andhakar_woodcut`, `andhakar_etching`, `andhakar_charcoal`.

### 12.5 The image workflow (step by step)
1. **Brief:** the editor writes a 3-line art brief: moment (no spoiler), setting details, technique (from §3.4).
2. **Thumbnail:** a 2-minute rough sketch (paper or Krita) for composition and title space.
3. **Generate:** ComfyUI batch of 8–16 variants (§13.2), using the sketch with ControlNet (lineart/scribble/depth) for composition control.
4. **Select:** pick 1–2; log the seed and prompt.
5. **Fix:** inpaint hands, faces and local details in Krita AI Diffusion; correct cultural details (clothing, architecture, objects).
6. **Upscale:** 2–4× (Real-ESRGAN / 4x-UltraSharp-type models / tiled diffusion upscale).
7. **Darkroom pass:** the §13.1 script for unified grain, scratches, contrast and vignette.
8. **Hand finish:** add real ink scratches, paper texture, and a small hand-drawn detail. This makes it *yours*.
9. **Export:** print (300 ppi grayscale TIFF or 1200 ppi bitmap) + web (AVIF/WebP at 1600/1080/720 px).
10. **Credit:** log for the AI disclosure line (§14).

### 12.6 Comics workflow
- Best quality: **hire a human comic artist** (this is where AI is weakest: consistency, acting, storytelling).
- AI-assisted alternative:
  1. Script → thumbnails (stick figures are fine).
  2. Character consistency: a small **character LoRA** for each recurring character, or reference-image methods (IP-Adapter / PuLID / the model's reference feature).
  3. Poses: ControlNet OpenPose / depth from your thumbnails (or a 3D posing tool such as the free **Blender** or posing apps).
  4. Generate panels → paint over in Krita → **ink-noir pass** (threshold to 2–3 tones).
  5. **Panels, balloons and Bangla lettering** in Krita, Inkscape or Scribus (never AI-rendered text).
- Lettering: a Bangla font for comics (e.g., *Atma* or a hand-lettered font of your own). Keep balloons short.

### 12.7 LLMs for text work (local)
**Hard truth:** small local models write mediocre Bangla prose, so use them as **assistants, not authors**. Final Bangla writing and editing must be human. For high-quality Bangla help, cloud models (Claude, Gemini, ChatGPT) are much better than anything that fits on 8GB.

| Model (Ollama / LM Studio) | Size class | Use for |
|---|---|---|
| **Qwen3 8B / 14B** | Fits 8GB at Q4 (14B with slight offload) | Brainstorming, outlines, research summaries, English drafts, title lists |
| **Qwen3-30B-A3B** (MoE) | Q4 with RAM offload | Best "smart" option for your machine: deeper brainstorming and critique |
| **Gemma family (Gemma 3 12B, or the newest Gemma that fits)** | Q4 | Good multilingual quality; test its Bangla |
| **Llama 3.1 8B** | Q4 | General backup |
| Bangla-specific small models (e.g., TituLLM family and other Bangla fine-tunes on Hugging Face) | Small | Test them; may beat general models on Bangla fluency but be weaker at reasoning |

**Test before adopting:** give each model the same 5 tasks (a Bangla paragraph rewrite, a title list, a summary of an English source in Bangla, a spelling check, a horror premise) and judge the Bangla yourself.

**Where LLMs genuinely help:**
- **Idea mining:** "Give 30 premises combining [folk element] + [modern Bangladesh setting] + [fear type]."
- **Story doctor:** paste a draft (English or Bangla) → ask for pacing problems, plot holes, where the dread drops.
- **Research assistant (RAG):** load your PDFs and notes into **AnythingLLM** or **Open WebUI** → ask questions **with citations to your own files**. Always verify against the source.
- **Fact-check checklist generator:** "List every factual claim in this article as a numbered list" (then you verify each).
- **Headline and coverline variants**, social captions, newsletter drafts.
- **Consistency checker:** "Here's the lore bible; does chapter 3 contradict it?"
- **Translation first drafts** (with IndicTrans2 or a cloud model) → a human translator rewrites.
- **Puzzle generation:** ciphers, crossword clue drafts (human-checked).

**Useful apps:**
- **KoboldCpp** (`LostRuins/koboldcpp`): writing-focused interface with story mode and memory.
- **SillyTavern** (`SillyTavern/SillyTavern`): roleplay your characters (e.g., "interview" মাসুদ কাকা to find his voice).
- **Open WebUI / AnythingLLM:** research RAG.

**Example system prompt (brainstorm partner):**
```
You are the story editor of a dark Bangla horror-and-mystery magazine.
House rules: dread over gore; rooted in real Bangladeshi places and culture;
respect folk faiths; no real people defamed; twists must be fair.
When I give you a premise, return:
1) three stronger versions, 2) the core fear in one line,
3) a spoiler-free opener image idea, 4) the one rule the reader learns too late.
Answer in English unless I ask for Bangla.
```

### 12.8 Translation, speech, audio and video
| Need | Tool | Notes |
|---|---|---|
| EN ↔ BN translation draft | **IndicTrans2** (AI4Bharat; MIT license, check) | Good base drafts; a human translator must rewrite for literary quality |
| | NLLB-200 (Meta) | Good quality, but **CC-BY-NC (non-commercial)** weights. Avoid for commercial output |
| Interview transcription | **faster-whisper** (large-v3 / turbo) | Bangla accuracy is decent; also look for Bangla fine-tuned Whisper models on Hugging Face; always proofread |
| Bangla TTS (controllable voice) | **Indic Parler-TTS** (describe the voice in text), community **Bangla Parler-TTS** fine-tunes | Good for drafts, previews and minor pieces |
| Bangla TTS (voice cloning) | **IndicF5** | Needs a reference clip + its transcript. **Only clone voices with written consent** |
| Flagship audio | **Human narrator** | Best emotional quality; local TTS for everything else |
| Ambient sound | Freesound (filter CC0), your own field recordings (rain, river, fan) | Record your own: authentic and rights-free |
| Music beds | Open music-generation models (check licenses; some popular ones like MusicGen weights are **non-commercial**) or royalty-free libraries | Keep it minimal: drones and textures |
| Audio cleanup | **Audacity**, `noisereduce` (Python) | |
| Living covers / teasers | **FramePack** (`lllyasviel/FramePack`, image-to-video on ~6GB), **Wan 2.x** small/GGUF models in ComfyUI | 3–6 s subtle motion: fog, flicker, water. Check licenses |
| Video editing | **DaVinci Resolve** (free), **Kdenlive**, **CapCut** | Reels/Shorts |

### 12.9 Layout and typesetting tools (Bangla shaping is the critical test)
Bangla needs correct **complex-script shaping** (conjuncts, reph, vowel reordering). Many design apps get this wrong. **Test every tool with this string before committing:**
```
ক্ষমা জ্ঞান স্ত্রী ঙ্ক ষ্ণ হ্ম শ্রু ত্র্য কার্তিক উৎসব রূপ র‍্যাব দ্ব্যর্থ সৌন্দর্য কৃষ্ণ
```
| Tool | Bangla shaping | Cost | Verdict |
|---|---|---|---|
| **Web browsers (Chrome/Firefox)** → **Paged.js** or **Vivliostyle** for print PDF | ✅ Excellent (HarfBuzz) | Free | **Recommended**: the same HTML/CSS makes the website *and* the print PDF |
| **WeasyPrint** (HTML → PDF, Python) | ✅ Good (Pango/HarfBuzz) | Free | Good for automated templated sections |
| **Typst** | ✅ Generally good (Rust HarfBuzz port); test | Free | Code-based, fast, scriptable; good for dossier layouts |
| **Scribus** (1.6+) | ✅ Usually good (HarfBuzz since 1.5); test | Free | Classic DTP alternative |
| **Adobe InDesign** | ✅ With the **World-Ready Paragraph Composer** enabled | Paid | Industry standard if you can afford it |
| **Affinity** (free, by Canva) | ⚠️ Historically **weak complex-script support**; not confirmed fixed | Free | Use for covers/images, **not** for Bangla body text unless your test passes |
| **Figma** | ⚠️ Test first | Free tier | Good for social graphics and mockups |
| **Canva** | ✅ Usually OK | Free tier | Quick social posts |
| Krita / GIMP | ✅ Mostly | Free | Comic lettering, titles (test) |

**Recommended pipeline:** Markdown (the source) → **Astro** (website) + **Vivliostyle/Paged.js** with print CSS (print PDF), sharing the same design tokens. Hand-design the cover and cover-story opener spreads in Krita/Inkscape/Affinity as full images with typeset titles placed in HTML (or vector titles placed as SVG).

**Print CSS starter:**
```css
@page {
  size: 180mm 250mm;
  margin: 20mm 16mm 22mm 18mm;
  bleed: 3mm;
  marks: crop cross;
}
@page :left  { @bottom-left  { content: counter(page, bengali); font-family: "Hind Siliguri"; font-size: 8pt; } }
@page :right { @bottom-right { content: counter(page, bengali); font-family: "Hind Siliguri"; font-size: 8pt; } }
@page opener { margin: 0; }                 /* full-bleed story openers */
.opener { page: opener; break-before: right; }

:root { --ink:#0B0B0C; --bone:#E9E3D5; --oxblood:#6E1518; --ash:#6F6E6B; }
body  { font-family: "Tiro Bangla", "Noto Serif Bengali", serif; font-size: 10.5pt; line-height: 1.7; text-align: left; hyphens: none; }
h1.story-title { font-family: "Galada", serif; font-size: 42pt; line-height: 1.2; }
.stamp { color: var(--oxblood); font-family: "Hind Siliguri", sans-serif; letter-spacing: .05em; border: 1.5pt solid currentColor; padding: 1mm 3mm; }
.cw-icons { font-size: 8pt; color: var(--ash); }
img.lineart { image-rendering: pixelated; }   /* keep 1-bit etchings crisp in previews */
```

### 12.10 Bangla language utilities
- **Avro Keyboard** (Unicode typing; phonetic).
- **Bijoy → Unicode converters** for legacy submissions (many writers still use Bijoy).
- **Hunspell `bn_BD` dictionary** in LibreOffice for basic spell-check.
- An LLM proofreading pass (cloud models are better at Bangla) → **then a human proofreader**. Never skip the human.
- Keep a **house style sheet** (§20.6) for spellings like *রহস্য/রহস্যময়*, *ভূত/ভুত* (correct: ভূত), foreign names, numbers and dates.

### 12.11 Cloud tools (optional, when local isn't enough)
| Tool | Use | Note |
|---|---|---|
| Claude / Gemini / ChatGPT | Bangla editing help, research synthesis, critique | Much stronger Bangla than local models; don't paste unpublished contributor work without their consent |
| Midjourney / Ideogram / similar | High-end concept art | Paid; check commercial terms; never use them for Bangla text |
| Perplexity / web search | Research leads | Always go to the original sources |
| Google Fonts | Bangla web fonts | OFL licenses |

### 12.12 GitHub repos and tools: quick reference
| Purpose | Repo / project |
|---|---|
| Image generation engine | `comfyanonymous/ComfyUI` |
| Node manager | `Comfy-Org/ComfyUI-Manager` |
| Quantized models in ComfyUI | `city96/ComfyUI-GGUF` |
| Krita AI plugin | `Acly/krita-ai-diffusion` |
| Alternative UIs | `lllyasviel/stable-diffusion-webui-forge`, `invoke-ai/InvokeAI`, `mcmonkeyprojects/SwarmUI` |
| Model/package manager | `LykosAI/StabilityMatrix`, Pinokio |
| LoRA training | `kohya-ss/sd-scripts`, `bmaltais/kohya_ss`, `Nerogar/OneTrainer`, `ostris/ai-toolkit` |
| Upscaling | `xinntao/Real-ESRGAN`, `upscayl/upscayl` |
| Background removal | `danielgatis/rembg` |
| Image-to-video (low VRAM) | `lllyasviel/FramePack` |
| Local LLM | `ollama/ollama`, `ggml-org/llama.cpp`, `LostRuins/koboldcpp` |
| LLM UI / RAG | `open-webui/open-webui`, `Mintplex-Labs/anything-llm`, `SillyTavern/SillyTavern` |
| Speech-to-text | `SYSTRAN/faster-whisper` |
| Translation | `AI4Bharat/IndicTrans2` |
| Bangla TTS | `huggingface/parler-tts` + `ai4bharat/indic-parler-tts` model; `ai4bharat/IndicF5` |
| Dithering CLI | `makew0rld/didder` |
| Texture filters | G'MIC (`GreycLab/gmic`), ImageMagick |
| Print from HTML | `pagedjs/pagedjs`, `vivliostyle/vivliostyle-cli`, `Kozea/WeasyPrint` |
| Code typesetting | `typst/typst` |
| Website | `withastro/astro`, `CloudCannon/pagefind`, `Leaflet/Leaflet` |
| Flipbook | `Nodlik/StPageFlip` |
| Newsletter | `knadh/listmonk` |
| Analytics | `umami-software/umami` |
| PDF tools | `py-pdf/pypdf`, `qpdf/qpdf` |

---

<a id="13-scripts"></a>
## 13. Scripts and automation (ready to use)

Put these in `scripts/`. Requirements: `pip install pillow numpy pypdf reportlab`

### 13.1 `darkroom.py`: the house-look pass for every image
Turns any render or photo into a monochrome, crushed-black, grainy, scratched plate. Also exports 1-bit line art at 4× resolution for razor-sharp etching prints.
```python
#!/usr/bin/env python3
"""darkroom.py - give any render the house look: monochrome, crushed blacks,
grain, scratches, dust, vignette, optional paper texture, or 1-bit line art.

Usage:
  python darkroom.py in.png out.tif
  python darkroom.py in.png out.tif --grain 0.06 --scratches 30 --vignette 0.35 --paper paper.jpg --seed 7
  python darkroom.py in.png out.tif --bitmap 128     # 1-bit line art (etching/woodcut), 4x resolution
"""
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def to_array(img):
    return np.asarray(img, dtype=np.float32) / 255.0


def to_image(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def curves(a, black=0.07, white=0.93, gamma=1.15):
    a = np.clip((a - black) / (white - black), 0, 1)
    return a ** gamma                                   # gamma > 1 deepens shadows


def grain(a, amount, rng):
    weight = np.clip(1.0 - np.abs(a - 0.5) * 1.6, 0.2, 1.0)   # strongest in midtones
    return a + rng.normal(0.0, amount, a.shape) * weight


def scratches(a, count, rng):
    h, w = a.shape
    layer = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(layer)
    for _ in range(count):                              # long, slightly drifting scratches
        x = int(rng.integers(0, w))
        y0 = int(rng.integers(0, h // 2))
        y1 = y0 + int(rng.integers(h // 8, h))
        dx = int(rng.integers(-(w // 80), w // 80 + 1))
        d.line([(x, y0), (x + dx, y1)], fill=int(rng.integers(60, 200)), width=int(rng.integers(1, 3)))
    for _ in range(count * 8):                          # dust specks
        x, y, r = int(rng.integers(0, w)), int(rng.integers(0, h)), int(rng.integers(1, 4))
        d.ellipse([x, y, x + r, y + r], fill=int(rng.integers(80, 255)))
    s = to_array(layer.filter(ImageFilter.GaussianBlur(0.6)))
    return 1 - (1 - a) * (1 - s)                        # screen blend = light marks


def vignette(a, strength):
    h, w = a.shape
    y, x = np.ogrid[-1:1:h * 1j, -1:1:w * 1j]
    r = np.sqrt(x ** 2 + y ** 2) / np.sqrt(2)
    return a * (1 - strength * r ** 2)


def paper(a, path, strength):
    tex = Image.open(path).convert("L").resize((a.shape[1], a.shape[0]))
    return a * (1 - strength + strength * to_array(tex))   # multiply blend


def main():
    p = argparse.ArgumentParser()
    p.add_argument("src")
    p.add_argument("dst")
    p.add_argument("--grain", type=float, default=0.05)
    p.add_argument("--scratches", type=int, default=25)
    p.add_argument("--vignette", type=float, default=0.35)
    p.add_argument("--paper", help="scan of old paper to multiply over the image")
    p.add_argument("--paper-strength", type=float, default=0.25)
    p.add_argument("--bitmap", type=int, help="threshold 0-255: export 1-bit line art")
    p.add_argument("--dpi", type=int, default=300)
    p.add_argument("--seed", type=int, default=13)
    args = p.parse_args()
    rng = np.random.default_rng(args.seed)

    a = curves(to_array(Image.open(args.src).convert("L")))

    if args.bitmap is not None:                         # line-art route
        img = to_image(a)
        img = img.resize((img.width * 4, img.height * 4), Image.LANCZOS)
        img = img.point(lambda v: 255 if v > args.bitmap else 0).convert("1")
        img.save(args.dst, dpi=(args.dpi * 4, args.dpi * 4))
        return

    a = grain(a, args.grain, rng)
    a = scratches(np.clip(a, 0, 1), args.scratches, rng)
    a = vignette(a, args.vignette)
    if args.paper:
        a = paper(a, args.paper, args.paper_strength)
    to_image(a).save(args.dst, dpi=(args.dpi, args.dpi))


if __name__ == "__main__":
    main()
```
**Tips:** keep one fixed `--seed` per issue for a consistent look; scan 3–5 real old papers and dust sheets to use as `--paper`; for **print on uncoated paper**, after this pass lift the midtones (Levels, midpoint ~1.15) to compensate for dot gain.

### 13.2 `comfy_batch.py`: queue many opener variants from a CSV
```python
#!/usr/bin/env python3
"""comfy_batch.py - queue many opener variants in a running ComfyUI from a CSV.
1) In ComfyUI export your workflow in API format (Workflow > Export (API), or
   "Save (API Format)" with dev mode enabled) as workflow_api.json
2) Open the JSON and find the node ids for: positive prompt, seed, SaveImage. Edit CONFIG.
3) python comfy_batch.py shots.csv        (CSV columns: slug,scene,variants)
"""
import copy, csv, json, random, sys, urllib.request

CONFIG = {
    "server": "http://127.0.0.1:8188",
    "workflow": "workflow_api.json",
    "prompt_node": "6",  "prompt_key": "text",
    "seed_node": "25",   "seed_key": "noise_seed",   # a KSampler node uses "seed"
    "save_node": "9",
    "style_file": "style_suffix.txt",                # the fixed house-style block from section 9.3
}


def queue(workflow):
    body = json.dumps({"prompt": workflow}).encode("utf-8")
    req = urllib.request.Request(CONFIG["server"] + "/prompt", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)["prompt_id"]


def main(csv_path):
    with open(CONFIG["workflow"], encoding="utf-8") as f:
        base = json.load(f)
    with open(CONFIG["style_file"], encoding="utf-8") as f:
        style = f.read().strip()
    with open(csv_path, encoding="utf-8") as f, \
         open("seed_log.csv", "a", encoding="utf-8", newline="") as log:
        writer = csv.writer(log)
        for row in csv.DictReader(f):
            for i in range(int(row.get("variants") or 4)):
                wf = copy.deepcopy(base)
                seed = random.randint(0, 2**32 - 1)
                wf[CONFIG["prompt_node"]]["inputs"][CONFIG["prompt_key"]] = f"{row['scene'].strip()} {style}"
                wf[CONFIG["seed_node"]]["inputs"][CONFIG["seed_key"]] = seed
                wf[CONFIG["save_node"]]["inputs"]["filename_prefix"] = f"{row['slug']}/{row['slug']}_{i:02d}_{seed}"
                pid = queue(wf)
                writer.writerow([row["slug"], i, seed, pid, row["scene"]])
                print(f"queued {row['slug']} #{i} seed={seed} id={pid}")


if __name__ == "__main__":
    main(sys.argv[1])
```
Example `shots.csv`:
```csv
slug,scene,variants
shesh-kheyar-jatri,"A deserted wooden ferry landing on a Sundarbans-edge river at midnight, passengers with faces hidden under shawls",8
saat-number-locker,"Rows of old steel lockers in a railway station, locker number seven slightly open with an envelope inside",6
```
The `seed_log.csv` it writes doubles as your **AI disclosure record**.

### 13.3 `watermark.py`: per-buyer PDF stamp
```python
#!/usr/bin/env python3
"""watermark.py - stamp an order ID on every page of the paid PDF.
Usage: python watermark.py issue01.pdf issue01_ORD1234.pdf ORD1234
Uses Latin text only (reportlab does not shape Bangla). Never stamp phone numbers or emails.
"""
import io, sys
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas


def stamp(src, dst, order_id):
    reader, writer = PdfReader(src), PdfWriter()
    for page in reader.pages:
        w, h = float(page.mediabox.width), float(page.mediabox.height)
        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=(w, h))
        c.setFont("Helvetica", 6)
        c.setFillGray(0.5)
        c.drawString(18, 10, f"Licensed copy - {order_id} - please do not redistribute")
        c.save()
        buf.seek(0)
        page.merge_page(PdfReader(buf).pages[0])
        writer.add_page(page)
    with open(dst, "wb") as f:
        writer.write(f)


if __name__ == "__main__":
    stamp(sys.argv[1], sys.argv[2], sys.argv[3])
```

### 13.4 `idea_mill.py`: premise generator with a local LLM (Ollama)
Randomly combines folk elements × modern settings × fears and asks your local model for premises. You pick the good ones.
```python
#!/usr/bin/env python3
"""idea_mill.py - generate story premises with a local Ollama model.
Usage: ollama pull qwen3:8b   then   python idea_mill.py 10 > premises.md
"""
import json, random, sys, urllib.request

FOLK = ["nishi (a spirit that calls your name at night)", "mechho bhoot (fish-stealing ghost)",
        "kanabhulo (the field that makes you walk in circles)", "aleya (marsh lights)",
        "a forest rule of Sundarbans honey collectors", "a river ghat taboo", "a drowned village"]
SETTING = ["Dhaka metro at 3 a.m.", "a ride-share app", "a Sylhet tea-estate bungalow",
           "a launch cabin from Sadarghat", "a dengue ward", "a high-rise during load-shedding",
           "a Facebook group", "a haor during monsoon", "a railway station locker room"]
FEAR = ["being counted", "being replaced", "losing your name", "a rule learned too late",
        "the dead keeping in touch", "your own body changing", "a place that remembers"]

PROMPT = """You are the story editor of a dark Bangla horror magazine.
Write 3 original, distinct story premises (3-4 sentences each) combining:
folk element: {f} | setting: {s} | core fear: {x}.
Rules: dread over gore; culturally accurate Bangladesh details; respectful to faiths;
end each premise with 'The rule:' and the one rule the reader learns too late."""


def ask(prompt, model="qwen3:8b"):
    body = json.dumps({"model": model, "prompt": prompt, "stream": False}).encode("utf-8")
    req = urllib.request.Request("http://localhost:11434/api/generate", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)["response"]


if __name__ == "__main__":
    for n in range(int(sys.argv[1]) if len(sys.argv) > 1 else 5):
        f, s, x = random.choice(FOLK), random.choice(SETTING), random.choice(FEAR)
        print(f"\n## Batch {n + 1}: {f} / {s} / {x}\n")
        print(ask(PROMPT.format(f=f, s=s, x=x)))
```
(Some models, like Qwen3, print a "thinking" section first; disable thinking in the model options or skip that part of the output.)

### 13.5 `bn_lint.py`: a small Bangla house-style checker
```python
#!/usr/bin/env python3
"""bn_lint.py - flag common house-style issues in Bangla Markdown.
Usage: python bn_lint.py "issues/**/*.md" [--fix]
"""
import glob, re, sys

BN = "ঀ-৿"
RULES = [
    (re.compile(rf"(?<![{BN}])ভুত(?=ের|ে|$|[^{BN}])"), "ভূত", "ভূত বানান (ঊ-কার)"),
    (re.compile(r"[ \t]+।"), "।", "দাঁড়ির আগে স্পেস"),
    (re.compile(r"(?<=\S) {2,}(?=\S)"), " ", "একাধিক স্পেস"),
    (re.compile(r"\.\.\."), "…", "তিন ডট → …"),
]
LATIN_NUM = re.compile(r"(?<![\w/.:-])[0-9]+(?![\w/.:-])")
FENCE = "`" * 3                                   # a Markdown code fence


def lint(path, fix):
    with open(path, encoding="utf-8") as f:
        lines = f.read().splitlines(keepends=True)
    out, in_code, in_front, issues = [], False, False, 0
    for n, line in enumerate(lines, 1):
        s = line.strip()
        if n == 1 and s == "---":
            in_front = True
        elif in_front:
            in_front = s != "---"
        elif s.startswith(FENCE):
            in_code = not in_code
        elif not in_code:
            for rx, repl, msg in RULES:
                if rx.search(line):
                    print(f"{path}:{n}: {msg}")
                    issues += 1
                    if fix:
                        line = rx.sub(repl, line)
            if re.search(f"[{BN}]", line) and LATIN_NUM.search(line):
                print(f"{path}:{n}: ইংরেজি অঙ্ক; বাংলা অঙ্ক ব্যবহার করবেন?")
                issues += 1
        out.append(line)
    if fix:
        with open(path, "w", encoding="utf-8") as f:
            f.write("".join(out))
    return issues


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")      # Bangla output on Windows consoles
    fix = "--fix" in sys.argv
    files = [p for a in sys.argv[1:] if a != "--fix" for p in glob.glob(a, recursive=True)]
    total = sum(lint(p, fix) for p in files)
    print(f"\n{total} issue(s) in {len(files)} file(s)")
```
Extend the `RULES` list with your own house style sheet (§20.6) over time.

### 13.6 Other automation ideas
- **`make_web_images.py`:** generate AVIF/WebP in 3 sizes from `art/final/` (Pillow + `pillow-avif-plugin`).
- **`og_cards.py`:** render social share cards (opener art + Bangla title) with **Playwright** screenshotting an HTML template (the browser handles Bangla shaping correctly, unlike most image libraries).
- **`build_issue.sh`:** one command → Astro site build + Vivliostyle print PDF + watermark-ready master PDF.
- **`transcribe.py`:** faster-whisper batch on `interviews/*.m4a` → Markdown transcripts with timestamps.
- **`tts_preview.py`:** Indic Parler-TTS reads a story draft aloud so you can *hear* the rhythm of your prose (a great editing trick).

---

<a id="14-ai-policy"></a>
## 14. AI ethics and disclosure policy

Publish this on the website. Readers and writers will respect it.

1. **Humans write.** All published fiction and non-fiction is written by named human authors. AI may help with brainstorming, research organization, translation drafts and proofreading suggestions; a human makes every final decision.
2. **AI-assisted art is labeled.** Every AI-assisted image is credited, e.g.:
   > *চিত্র: AI-সহায়তায় তৈরি; শিল্প-নির্দেশনা ও হাতে সম্পাদনা: [নাম]*
3. **No fake evidence.** In non-fiction, **AI is never used to create images that look like real photographs, documents or recordings.** Reconstructions are labeled **"পুনর্নির্মিত চিত্র / কাল্পনিক উপস্থাপন"**.
4. **No real people generated.** No AI images or voices of real, identifiable people.
5. **No style theft.** No living artist's name in prompts; no training on artists' work without permission.
6. **Voice consent.** Voice cloning only with the speaker's written consent.
7. **Licenses respected.** Only models whose licenses allow commercial use go into the commercial magazine.
8. **Records kept.** A seed/prompt/model log for every published AI-assisted image.
9. **Pay humans.** Covers and comics are, as soon as the budget allows, made or finished by paid human artists.
10. **Contributor disclosure.** Submission forms ask writers to declare any AI assistance.

---

<a id="15-workflow"></a>
## 15. Team, roles and monthly workflow

### 15.1 Roles (one person can hold several)
| Role | Responsibility | Solo-start owner |
|---|---|---|
| Editor-in-chief | Issue plan, final decisions, editorial voice | You |
| Fiction editor | Selecting and structurally editing stories | You → hire/partner by Issue 04 |
| Researcher / fact-checker | Verifying non-fiction | A friend/student with a research background (paid per piece) |
| Language editor / proofreader | Bangla spelling, grammar, style | **Outsource from day 1**; this is the hardest to self-check |
| Art director / layout | Art, layout, print files | You + AI + freelancers |
| Comic artist | 4–6 pages a month | Freelancer |
| Community & publishing manager | Facebook, challenges, distribution, payments | You → a part-time assistant |
| Occasional | Translators, narrators, specialist reviewers | Per issue |

### 15.2 The pipeline: work two issues ahead
At any moment three issues are in motion:
```
Month M:   publish Issue N  ·  produce Issue N+1  ·  commission Issue N+2
```
Goal before launching Issue 01: **Issue 02 is nearly done and Issue 03 is commissioned.**

### 15.3 The monthly cycle (for Issue N+1)
| Week | Editorial | Art / design | Community / business |
|---|---|---|---|
| **1** | Lock lineup; structural edits on drafts; research and fact-check begins | Art briefs; sketches; comic thumbnails | Publish Issue N (day 1); post the two-sentence challenge prompt |
| **2** | Revised drafts; fact-check finished; source notes | Generate and select openers; comic pencils/inks | Mid-month releases (§6.3); newsletter #2 |
| **3** | Language edit; permissions and credits check | Layout; darkroom pass; web pages built | Collect challenge entries; pre-orders open for print |
| **4** | Proofread (2 rounds: on screen + printed proof) | Print PDF; printer proof; web QA on phone | Teasers (last 3 days); send files to printer; commission Issue N+3 |

### 15.4 Tools for running it
| Need | Tool |
|---|---|
| Planning board | Trello / Notion / **GitHub Projects** (if the content repo is on GitHub) |
| Lore bible, research notes | **Obsidian** (local Markdown, works with Git) |
| Manuscripts in progress | Google Docs (comments and suggestion mode are useful with writers) → final Markdown in the repo |
| Files | Git repo for text/design; cloud drive for large art masters |
| Communication | WhatsApp / Messenger group for the team; email for contributors |

---

<a id="16-business"></a>
## 16. Business: revenue, pricing, budget, marketing, KPIs

> Prices and numbers below are **starting hypotheses to test**, not market research. Validate with pre-orders and reader surveys.

### 16.1 Revenue streams (in the order to switch them on)
| Stage | Stream |
|---|---|
| Launch | Single digital issues (PDF/flipbook); **membership** (monthly / yearly) |
| Issue 03–06 | Pre-order print copies; collector editions |
| Year 1 | Merch (art prints, bestiary cards, postcards); events and workshops |
| Year 1–2 | Annual anthology book (Boi Mela); serialized novella as a book; audio (podcast sponsorship, premium audio) |
| Later | Clearly labeled ads/sponsorships (bookshops, publishers, indie game studios, VPNs and tech brands that fit); licensing stories for audio/film adaptations (with writers' shares) |

### 16.2 Free vs member content
| Free (growth) | Members (revenue) |
|---|---|
| Cover story (or its first half), editorial, almanac, 1 flash fiction, debunk article, bestiary card (web), challenge results | Full issue online, PDF/flipbook download, all audio, back-issue archive, early access, ARG bonus pages, member-only events, discounts on print and merch |

### 16.3 Pricing hypotheses (BDT, to test)
| Product | Test range |
|---|---|
| Single digital issue | ৳ ৫০–১০০ |
| Monthly membership | ৳ ৮০–১৫০ |
| Yearly membership | ~10× monthly (2 months free) |
| Standard print issue | Cost × 2–2.5 (get quotes first; likely ৳ ২০০–৪০০ range depending on size, pages and print run) |
| Collector edition | Standard + ৳ ৩০০–৬০০ |
Offer **student pricing** (campus ambassadors can verify). The audience skews young.

### 16.4 Budget categories (fill in with real quotes)
| Category | Notes |
|---|---|
| Writer fees | Per story or per word; even small fees build loyalty and quality |
| Translation fees + rights | PD works cost nothing in rights; contemporary works need fees |
| Illustration / comic | The largest creative cost if you hire artists |
| Language editing / proofreading | Non-negotiable |
| Research / fact-checking | Per piece |
| Design / layout | You, or freelance |
| Printing, binding, packaging | Quotes for 300/500/1,000 copies |
| Delivery, courier, COD charges | |
| Payment gateway fees | Typically a few % per transaction; compare |
| Web hosting, domain, email service | Low at the start |
| Marketing (boosted posts, events) | Keep small; organic first |
| Registration, legal, accounting | One-time + yearly |
| Reserve | 10–15% for surprises |

### 16.5 Marketing plan
| Channel | Tactic |
|---|---|
| **Facebook page + group** | Page for announcements; **group** for community ("দপ্তর ১৩ – পাঠক নথিঘর") where challenges, theories and ARG discussion happen |
| **Reels / Shorts / TikTok** | Living covers; "60-second case files"; "debunk in 60 seconds"; flash fiction narrated over art |
| **YouTube** | Monthly audio story + case-file discussion |
| **Newsletter** | The most reliable channel you own; weekly "one eerie thing" email |
| **Collaborations** | Bangla horror audio channels and podcasts, book clubs, indie game devs, folklore researchers, university film/literature clubs |
| **Campus** | Ambassadors; reading nights; poster drops |
| **Boi Mela** | Issue 0 launch; yearly anthology |
| **SEO** | Hub pages on folklore, mysteries, abandoned places |
| **Press** | Pitch the "fear + reason" angle to culture desks; it's a novel story |
| **Launch tactic** | 4-week countdown: one redacted "case file" teaser a week, then the cover reveal 3 days before launch |

### 16.6 KPIs to track monthly
| Metric | Why |
|---|---|
| Newsletter subscribers & open rate | Owned audience health |
| Members (paying) & churn | Revenue reality |
| Single-issue sales | Demand |
| Print pre-orders | Print viability |
| Read-through (scroll depth / audio completion) per piece | What readers actually finish (your PDF's advice) |
| Challenge entries & submissions received | Community and contributor pipeline |
| Cost per issue vs revenue per issue | Sustainability |
| On-time publication | Discipline |

Review after Issues 01–03 (your PDF's advice): which pieces are read to the end, which sections are skipped, whether people buy the next issue, real cost per issue, whether you publish on time.

---

<a id="17-legal"></a>
## 17. Legal, safety and editorial standards

> Not legal advice. Laws and procedures change; **confirm everything with a Bangladeshi lawyer or accountant** before launch.

### 17.1 Registration and business (Bangladesh; verify current procedures)
- **Periodical declaration and registration:** printed periodicals in Bangladesh have historically required a declaration under the *Printing Presses and Publications (Declaration and Registration) Act, 1973*, through the District Magistrate / Deputy Commissioner's office, and listing with the Department of Films and Publications (DFP). Check the current requirements for a monthly magazine, and whether an online-only edition needs anything separate.
- **Business basics:** trade license (city corporation/municipality), TIN, bank account; VAT/BIN if required; these are also needed for payment gateways.
- **ISSN:** an international serial number makes the magazine look professional and helps libraries; check whether to apply through a national centre or the ISSN International Centre.
- **Title check:** make sure your name isn't already registered as a periodical title.

### 17.2 Copyright
- **Your contributors:** written agreements specifying payment, print/digital rights, exclusivity period (e.g., 6–12 months), reprint/anthology rights, audio/adaptation rights (with a revenue share), and promotional use of excerpts (from your PDF).
- **Translations:** permission from the rights holder for copyrighted works; verify public-domain status per country (terms differ between Bangladesh, India and others).
- **Social media content:** posts and photos on Facebook are **not** automatically public domain; get permission for any reprint (from your PDF).
- **Fonts:** check embedding and commercial-print rights.
- **AI models:** check output and commercial-use terms (§12).

### 17.3 Defamation, privacy and sensitive content
- **True crime:** prefer historical or court-documented cases; never present speculation as fact; don't name private individuals who weren't convicted; legal review for recent cases (Bangladesh's defamation provisions and its cyber-security laws, which have changed several times in recent years, can carry serious penalties).
- **Reader submissions:** consent checkbox, age confirmation (16+), pen-name option, the right to withdraw before publication; no publishing of addresses or phone numbers.
- **Religion and community:** horror can use folk belief respectfully; never mock a religion, sacred figures, or a community's faith.
- **Suicide and self-harm:** follow safe-messaging practice (no methods, no glamorizing; include a helpline note where relevant).
- **Mental illness:** never use real conditions as a cheap scare (from your PDF).
- **Children:** no sexualized or gratuitously violent content involving minors.
- **Age label:** "১৬+" on the cover; specific content warnings inside.

### 17.4 Non-fiction verification standard (from your PDF, expanded)
1. Source notes next to important claims.
2. Primary sources where possible: research papers, archives, court records, contemporary documents.
3. Multiple reports repeating one claim ≠ independent confirmation.
4. Quotes, dates, names and numbers checked separately.
5. Real photos carry date, source and context.
6. Reconstructions and AI illustrations clearly labeled.
7. Visible corrections when errors are found (a corrections box in the next issue and on the web page).
8. **Never invent dialogue in true crime** and present it as a real conversation.
9. For "unsolved" topics: say what's solved, what's likely, what's open. Don't sell "still a total mystery" when it isn't (from your PDF).

---

<a id="18-roadmap"></a>
## 18. Launch roadmap (first 120 days, starting December 2026)

| When | Goal | Deliverables |
|---|---|---|
| **Dec 7–20, 2026** | Foundations | Shortlist 3 names; tagline; editorial policy; mood board; install the AI stack (§12.2); test the Bangla shaping string in your layout tools |
| **Dec 21–Jan 10** | Prototype | 8–12 page prototype: one story opener, one non-fiction spread, one comic page, the contents page. Test-print on 2 papers. Pick the trim size |
| **Jan 11–25, 2027** | Validation | Show the prototype to 30–50 target readers (campus, Facebook group); survey name, price, format; recruit 3–5 writers + 1 comic artist + 1 proofreader |
| **Jan 26–Feb 10** | Issue 0 | 16–24 page free preview zine "সংখ্যা ০" (sampler of every section) + the website v1 (Astro) + newsletter signup |
| **February (Boi Mela)** | Public debut | Distribute Issue 0 (print a few hundred + PDF); collect emails; announce Issue 01 for Pohela Boishakh |
| **Feb 15–Mar 15** | Issue 01 production | Full production cycle (§15.3); Issue 02 drafting starts in parallel |
| **Mar 15–Apr 10** | Pre-launch | Membership/payment setup; 4-week teaser campaign; pre-orders (if print); press and collaborations |
| **Apr 14, 2027** | **Issue 01 launch** (পহেলা বৈশাখ ১৪৩৪) | Website issue + PDF; ARG clue #1; challenge prompt |
| **After Issue 03** | Review | KPI review (§16.6); decide print frequency, price and team changes |

---

<a id="19-risks"></a>
## 19. Risks and how to handle them

| Risk | Likelihood | Mitigation |
|---|---|---|
| Burnout / missed deadlines (solo) | High | Two-issue buffer; the 48-page lean format; outsource proofreading early; serial and recurring formats reduce planning load |
| Not enough good submissions | Medium–High | PD classics + translations as filler; writing workshops; paid fees; the challenge pipeline turns readers into writers |
| Bangla typesetting bugs | Medium | Browser-based print pipeline; the shaping test string; printed proofs |
| Monochrome monotony | Medium | One palette, many textures (§3.4); varied layouts; the accent color |
| "Generic AI art" look | High if unmanaged | House LoRA; darkroom pass; hand finishing; human-made covers; strict cultural detail checks |
| Backlash against AI art | Medium | Transparent policy (§14); pay human artists; human-made covers |
| PDF piracy | High | Web-first value, watermarking, fair pricing, community goodwill |
| Facebook reach drops | High | Newsletter, website and SEO as owned channels |
| Legal trouble (defamation, religion, cyber law) | Low–Medium, high impact | Historical focus; legal review; respectful folklore; clear fiction labels |
| Print losses | Medium | Pre-orders only until demand is proven; small runs; digital-first |
| Payment gateway hurdles | Medium | Get the trade license early; start with bKash/Nagad merchant or manual payments + order forms |
| Spreading superstition by accident | Medium | Fact/fiction badges; the debunking section; "পাঠকের বয়ান" labels |

---

<a id="20-appendices"></a>
## 20. Appendices

### 20.1 Story premise bank (original, free to use and develop)
**Folk horror**
1. **জোয়ারের দরজা:** In a coastal village every door is tied with rope on high-tide nights. A newly married woman from the city unties hers.
2. **কানাভুলোর মাঠ:** A van-rickshaw driver crosses the same field four times at night; each time there's one more passenger.
3. **মৌয়ালের নিষেধ:** A honey collector breaks a forest rule to save his brother, and comes back speaking only when the tide turns.
4. **ডুবো গ্রামের বাতি:** Every monsoon the haor reveals the tin roofs of a drowned village. This year, a lamp is lit inside one.
5. **নিশির ডাক, দুবাই:** A migrant worker in a labor camp hears his mother's voice call his name at 2 a.m. His mother has been dead for a decade.
6. **মাছের হাটে শেষ ক্রেতা:** At 3 a.m. someone buys every hilsa in the Chandpur market and pays in coins that are still wet.
7. **বেদে নৌকার গান:** A boat-dwelling family's last song is the one their grandmother forbade them to sing on land.
**Cosmic**
8. **তলদেশে যে আলো জ্বলে** (Issue 01).
9. **নতুন চর:** A char appears overnight in the Meghna, with a stone staircase going down.
10. **তারাহীন পুকুর:** A village pond that reflects everything except the stars.
11. **গণনা:** An astronomy club in Rajshahi detects a signal that repeats a lullaby every village grandmother knows.
**Gothic**
12. **প্রতিকৃতির ঘর:** A zamindar bari portrait gallery gains one new face every generation, always before a death.
13. **ম্যানেজারের খাতা:** A Srimangal tea-estate bungalow's 1920s ledger lists workers' names who are still on today's attendance sheet.
14. **১৯২৪-এর গলি:** An Old Dhaka lane appears only on a 1924 survey map, and only at night.
15. **কুয়াশার বাংলো:** A couple's hill-station honeymoon bungalow has a guestbook whose last entry is in their handwriting, dated next year.
**Supernatural**
16. **হারমোনিয়াম:** An inherited harmonium plays one note at 3:17 a.m. Each night the note is a little higher.
17. **উল্টো ছবি:** A family photo on the wall turns to face it every morning.
18. **বিয়ের ভিডিও:** A wedding video shows an extra guest in every frame, standing a little closer each time.
19. **মর্গের রেজিস্টার:** A morgue attendant's 30 years, and the one body that signed itself out.
**Urban**
20. **স্টেশন ১৭:** The last metro train stops at a station that isn't on the map.
21. **রেটিং ০.০:** A ride-share driver with zero rating and a car registered in 1987 always arrives first.
22. **গ্রুপ পোস্ট:** A Facebook group posts photos of the inside of your flat, taken tonight.
23. **বাবার ট্রানজ্যাকশন:** A mobile-wallet transfer arrives every month from your dead father's number.
24. **শূন্য তলা:** A Gulshan high-rise lift has a button for floor 0.
25. **লোডশেডিং:** In every blackout, the whole building hears the same knocks, in the same order.
26. **লাইভ:** At 3 a.m. you get a "Live" notification from your friend, who is asleep beside you.
**Medical**
27. **একই স্বপ্ন:** In a dengue ward, the recovered patients all describe the same stranger's childhood home.
28. **ঘুমের ওষুধ:** A pharmacy's sleeping pills make you wake in someone else's life, for one hour.
29. **কবিরাজ:** A rural healer's cure works, and the price is paid by the next patient.
30. **ট্রায়াল:** A medical-trial volunteer's blood type changes every week.
**Crime / thriller**
31. **সাত নম্বর লকার** (Issue 01).
32. **লঞ্চের কেবিন ২১৩:** A locked-cabin murder on the overnight Barisal launch.
33. **শ্রেণিবদ্ধ বিজ্ঞাপন:** Classified ads in an old newspaper form a code announcing murders.
34. **কণ্ঠস্বর:** A deepfake-voice kidnapping scam, and the victim's voice calls back.
35. **তিথি ও মাসুদ কাকা #১: পুরোনো থানার ফাইল:** The detective duo's first case.
**Sci-fi**
36. **শেষ অনলাইন:** A dead person's digital copy starts mentioning events that happened after their death (from your PDF).
37. **ভাসমান ঢাকা ২০৭১:** In a floating city, the sea-wall committee decides who lives on the lower deck.
38. **জ্যোতিষ অ্যাপ:** An AI astrology app predicts deaths with perfect accuracy; its developers can't switch it off.
39. **কারওয়ান বাজারে স্মৃতি:** Memories are traded wholesale at dawn.
40. **রিলে:** A Bangladeshi engineer alone on a Mars relay station receives a call from her village.
**Flash fiction (one-line seeds)**
41. ভুল নম্বর: the wrong number keeps calling to apologize for something you haven't done yet.
42. লিফট: the lift's mirror shows one extra passenger, always behind *you*.
43. স্মৃতিভ্রংশ: a man with dementia keeps setting a place at the table for someone the family never knew.
44. The last SMS from a phone buried with its owner.
45. A child's drawing of the family has one more person every day.
46. The night guard who salutes an empty gate at 2 a.m., every night, for 30 years.
47. A recipe in a grandmother's notebook that ends: "and never cook it for the one who asks for it."
48. The voice note that is 40 seconds of breathing, recorded from inside your room.
49. A rickshaw bell at night in a city where rickshaws are banned on that road.
50. A tea stall that's only open during funerals.

### 20.2 Non-fiction topic bank
**Case files:** Bhawal Sannyasi case · *দারোগার দপ্তর* cases (colonial Calcutta) · Somerton Man (solved) · Dyatlov Pass (current evidence) · Mary Celeste · Zodiac ciphers (Z340 solved) · Hinterkaifeck · Elisa Lam (debunk-adjacent) · the Lalbagh Fort tunnel legend (folklore investigation)
**Science:** deep-ocean sounds (Bloop, Upsweep, Julia) · Swatch of No Ground · ball lightning · sleep paralysis (বোবায় ধরা) · will-o'-the-wisp (আলেয়া) · infrasound · pareidolia · Capgras and Cotard syndromes · permafrost microbes · Ophiocordyceps ("zombie" fungus) · Toxoplasma · mass psychogenic illness · the Wow! signal · Fermi paradox · Great Filter · dark-forest hypothesis · Boltzmann brain · time dilation · deep-sea gigantism · tardigrades
**Dark history:** Dancing Plague 1518 · the 1817 cholera pandemic from the Bengal delta · Harmad/Magh pirates and "মগের মুলুক" · indigo planters' cruelty (*নীলদর্পণ*) · Cellular Jail (কালাপানি) · colonial asylums · the Hope Diamond & Koh-i-Noor · Franklin Expedition (ships found) · SS Vaitarna (1888) · Thuggee (and the colonial myth around it)
**Lost places & scripts:** Gangaridai · Wari-Bateshwar · Mahasthangarh · Paharpur · Mainamati · Panam Nagar · Bikrampur excavations · Indus script · Linear A · Phaistos Disc · Voynich manuscript
**Secret networks:** Anushilan Samiti & Jugantar · WWII Calcutta and Chittagong · Operation Mincemeat · double agent Garbo · the Cambridge Five · historical secret societies vs internet myth
**Maps & myths:** South Talpatti/New Moore Island · Sandy Island (removed from maps in 2012) · Hy-Brasil · Rennell's *Bengal Atlas* · early travelers on Bengal (Ibn Battuta, Xuanzang, Fa-Hien) · origins of vampire myths (diseases, decomposition)
**Hoaxes:** Piltdown Man · Cottingley Fairies · the "Surgeon's Photo" · Cardiff Giant · Hitler Diaries · crystal skulls · Bangladeshi viral rumors (e.g., child-abduction panics; treat with care, since some led to real violence)

### 20.3 Bestiary list (ভূতকোষ, 12+ cards)
মেছো ভূত · পেত্নী · শাঁকচুন্নি · ব্রহ্মদৈত্য · নিশি · গেছো ভূত · স্কন্ধকাটা · কানাভুলো · আলেয়া · যখ · ডাকিনী · বেঘো ভূত · মামদো ভূত · কন্দকাটা · একানোড় · দেও · জ্বিন (*handle with religious sensitivity; maybe exclude*) · বোবা (sleep-paralysis entity) · **NEW urban entities created by the magazine** (e.g., "লোডশেডিংয়ের লোক", "শেষ ট্রেনের যাত্রী"): your own original folklore

Each card: name · regional variants · where it's said to appear · what it wants · traditional protection · the science/psychology angle · sources (folklore collections, e.g., Dakshinaranjan Mitra Majumder's *ঠাকুরমার ঝুলি* tradition, regional ethnographies).

### 20.4 Checklists

**Fact-check checklist (per non-fiction piece)**
- [ ] Every claim numbered and listed
- [ ] Each claim has a source; primary where possible
- [ ] Names, dates, numbers, quotes checked individually
- [ ] Images: source, date, permission/license, caption
- [ ] Reconstructions/AI labeled
- [ ] "Solved / likely / open" clearly separated
- [ ] Legal sensitivity reviewed (living people, ongoing cases)
- [ ] Source notes and verification date written

**Story acceptance checklist**
- [ ] Original (or rights confirmed); AI-use declared
- [ ] Dread built through atmosphere, not just gore
- [ ] The ending is earned and fair
- [ ] Cultural details are accurate; folk faith treated respectfully
- [ ] Content warnings identified
- [ ] Opener image moment chosen (no spoiler)
- [ ] Contract signed

**Pre-press checklist**
- [ ] Page count a multiple of 4 (8 preferred); imposition confirmed with the printer
- [ ] 3 mm bleed; safe margins; spine/gutter allowance
- [ ] Images 300 ppi grayscale (line art 1200 ppi bitmap); dot gain compensated
- [ ] Text 100% K; rich black only on the cover
- [ ] Fonts embedded; Bangla shaping proofread on the **printed proof**
- [ ] Page numbers, contents page and running heads match
- [ ] Credits, AI credits, sources, corrections present
- [ ] Bestiary card perforation marked (if used)
- [ ] Printer's hard proof signed off

**Web publish checklist**
- [ ] Frontmatter: title, author, artist, type (গল্প/নথি), sub-genre, content warnings, reading time
- [ ] Images AVIF/WebP + alt text in Bangla
- [ ] Social share card renders the Bangla title correctly
- [ ] Mobile check on a cheap Android phone and slow 3G throttle
- [ ] Audio file + transcript (if any)
- [ ] Paywall/free status set
- [ ] Links, sources and the corrections section live

### 20.5 Submission guidelines (template)
> **অন্ধকারনামা-য় লেখা পাঠান**
> আমরা খুঁজছি: হরর (লোকজ, মহাজাগতিক, গথিক, অতিপ্রাকৃত, নাগরিক, মেডিক্যাল), রহস্য-রোমাঞ্চ, কল্পবিজ্ঞান, অণুগল্প এবং গবেষণানির্ভর নন-ফিকশন।
> - **দৈর্ঘ্য:** গল্প ১,৫০০–৪,০০০ শব্দ; অণুগল্প ১৫০–৪০০ শব্দ; নন-ফিকশন প্রস্তাব ২০০ শব্দে।
> - **ফরম্যাট:** ইউনিকোড বাংলা (বিজয় নয়), .docx বা Google Docs।
> - **সঙ্গে দিন:** ঘরানা ও শব্দসংখ্যা, ৩–৪ লাইনের পরিচিতি, সমাপ্তিসহ সারসংক্ষেপ, সম্ভাব্য বিষয়বস্তু-সতর্কতা, পূর্বপ্রকাশের তথ্য, এবং AI-সহায়তা ব্যবহার করেছেন কি না।
> - **আমরা চাই না:** অকারণ রক্তপাত, ধর্ম বা সম্প্রদায়কে আঘাত, বাস্তব মানুষকে নিয়ে মানহানিকর লেখা, AI দিয়ে লেখা গল্প।
> - **সম্মানী:** [পরিমাণ]; প্রকাশের [X] দিনের মধ্যে।
> - **উত্তর:** [৬] সপ্তাহের মধ্যে।
> - **অধিকার:** প্রথম প্রকাশের অধিকার, [৬] মাসের একচেটিয়া সময়; পরে লেখকের কাছে ফেরত। সংকলন/অডিওর জন্য আলাদা চুক্তি ও সম্মানী।

### 20.6 House style sheet (starter)
| Topic | Rule |
|---|---|
| Spelling standard | Bangla Academy প্রমিত বানান |
| ভূত | Always ভূত (ঊ-কার); ভুতুড়ে stays as is |
| কী / কি | কী for "what" (pronoun); কি for yes/no questions |
| Numbers | Bangla numerals in text; Latin only for stamps and case numbers |
| Dates | ১৪ এপ্রিল ২০২৭ / ১ বৈশাখ ১৪৩৪; issues show both calendars |
| Foreign names | First mention: Bangla + original in brackets: লাভক্রাফট (H. P. Lovecraft) |
| Quotes | Bangla curly quotes "…" |
| Ellipsis | … (a single character) |
| Content warnings | Standard icon set + short text |
| Labels | গল্প / নথি badge on every page |

### 20.7 Contributor contract key points
Parties · work title · payment and schedule · rights granted (first print + digital, territory, exclusivity period) · reversion of rights · anthology/audio/adaptation options with separate fees or shares · moral rights (credit, no unapproved edits beyond normal editing) · originality and AI-use warranty · editing approval process · promotional excerpts · kill fee if the piece is accepted but not published · governing law.

### 20.8 Glossary
| Term | Meaning |
|---|---|
| ARG | Alternate reality game: a puzzle story spread across media |
| Bleed | Image area extending past the trim edge so no white edge shows after cutting |
| ComfyUI | Node-based local image-generation app |
| ControlNet | A method to guide image generation with sketches, poses or depth maps |
| Dot gain | Ink spreading on paper that makes prints darker than the screen |
| GGUF | A compressed (quantized) model file format that fits big models in small VRAM |
| Inpainting | Regenerating only part of an image |
| LoRA | A small add-on model that teaches a base model a style or character |
| MoE | Mixture-of-experts: big models where only part runs per token (good for low VRAM) |
| PD | Public domain |
| Perfect binding | Glued spine binding (like a paperback) |
| RAG | Retrieval-augmented generation: an LLM answering from your own documents |
| Saddle stitch | Folded pages stapled through the spine |
| Signature | A printed sheet folded into 8/16/32 pages |
| Spot UV | A glossy coating on selected areas of a print |

### 20.9 Decisions you need to make next
1. **Name** (shortlist: অন্ধকারনামা / তমসা / আলেয়া / your own).
2. **Trim size** (180 × 250 mm recommended vs A4).
3. **Launch plan:** Issue 0 at Boi Mela 2027 → Issue 01 on Pohela Boishakh 1434?
4. **Solo or small team** for the first 3 issues; who proofreads.
5. **Layout pipeline:** browser-based (Vivliostyle/Paged.js) vs Scribus vs InDesign.
6. **Payment setup:** gateway vs manual bKash/Nagad at the start.
7. **Comics:** a human artist from Issue 01, or AI-assisted until the budget allows?
8. **Host persona:** keep "নথিরক্ষক" and the "দপ্তর ১৩" ARG?

### 20.10 Sources consulted for the AI tools section (December 2026)
- [Best Flux Model for 8GB VRAM (2026)](https://localaimaster.com/vram/best-flux-model-8gb-vram)
- [Best ComfyUI Models in 2026: Flux.2, SDXL, Qwen-Image & More](https://www.alexanderharte.com/best-comfyui-models/)
- [Best Local Image Generation Models 2026: VRAM and Mac](https://vdf.ai/blog/best-local-image-generation-models/)
- [Local Image Generation 2026: Ultra-Low VRAM Models](https://local-ai-zone.github.io/blog/local-image-generation-2026.html)
- [Flux ComfyUI: The Complete Guide (December 2026)](https://www.thundercompute.com/blog/flux-comfyui-ai-image-generation)
- [Open Source LLMs for Bengali: A 2026 Comparison (SiliconFlow)](https://www.siliconflow.com/articles/best-open-source-llm-for-bengali)
- [Evaluating open-weight LLMs for Bengali text classification (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742879)
- [Best Open Source LLMs to Run Locally in 2026 (Hugging Face blog)](https://huggingface.co/blog/daya-shankar/open-source-llm-models-to-run-locally)
- [Indic Parler-TTS paper (arXiv 2505.18609)](https://arxiv.org/html/2505.18609v2) · [IndicF5 model card](https://huggingface.co/AbhishekDelMundu/IndicF5) · [Bangla Parler-TTS fine-tune](https://huggingface.co/Tanmoyshome/bn-parler-tts)
- [W3C Bengali Script Resources (2026)](https://www.w3.org/TR/2026/DNOTE-beng-lreq-20260320/) · [W3C Bengali Gap Analysis](https://www.w3.org/TR/beng-gap)
- [Affinity: free all-in-one design suite (Digital Production)](https://digitalproduction.com/2025/10/30/affinity-free-all-in-one-design-suite/) · [TypeDrawers: post-Canva Affinity discussion](https://typedrawers.com/discussion/comment/70590)

*Several of these are secondary guides. Confirm model sizes, VRAM needs and licenses on the official model cards before use.*

---

*— ন.*
*দপ্তর ১৩ · নথি নং ০০০/০০ · "এই ফাইলটি এখনো খোলা।"*
