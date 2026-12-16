# Podcast Opportunity Explorer

[Open the explorer](https://kellendowney.github.io/podcast/) · [42-second case video](demo.mp4) · [Validation](validation.pdf) · [Test output](audit.txt)

**Which English true crime feed deserves a first listen for a weekly, fact-led series?** Select **Crime · new in 90 days**. The first two bylines illustrate why a ranking alone cannot make this decision.

Kellen Downey's independent extension of the [USC Marshall M7 team project](https://github.com/JoanneY416/DSO576-project/tree/46bfdfea61395de9bed38daa8c96314b366a6ef0). The original team built the scope, screening approach and first Streamlit product. This edition uses a Python build, SQLite verification and a browser-based interface. It preserves the historical snapshot. No sign-in or live server process is needed on GitHub Pages.

## What to try

- **Bella / True Crime**. Expanding 30 days to 90 increases the queue from 2,257 to 2,680. All 423 additional IDs can be inspected. Only 157 are primary and 266 secondary. Ouch! Was that a Ghost? (#6584292, fit 77.5, 169 episodes, 4.24 releases/month) ranks above TrueCrime.FM (#5648390, fit 75.2, 255 episodes, 5.06/month). The first describes occasional crime in a paranormal program. The second claims researched case coverage. Listen to TrueCrime.FM first, then check factual sourcing, release gaps, rights and audience. Compared with manually scanning two directories, this isolates new IDs and filters 266 secondary matches up front if desired. No time saving or deal performance was measured.
- **Daniel / Kids**. 6,377 pass episode depth, 5,916 have a non-explicit flag, and 5,858 survive identity checks. Of these, 3,173 list Kids first and 2,685 list it secondarily. Applying primary before deduplication gives 3,174 because a different representative survives for one GUID. Primary still includes parenting. The optional stories shortlist requires the Stories tag and excludes Parenting. Start with Skookum Kid's Stories (#7051872). Listen for age suitability and review ads. A missing tag can exclude valid stories.
- **Sofía / Spanish music**. Of 1,567 matches, 1,478 are primary. Search for La Vitrola. Red Moskito Radio (#1168189) and Radioamiga (#1198772) open independently. Radioamiga mentions multiple genres, so verify actual covers and licenses before approaching it.
- **Sophie / Health**. Of 20,821 eligible IDs, 13,315 are primary. Healing Our Grieving Hearts (#6859406) averages 4.36 releases/month. Review clinical claims, credentials and sponsor fit before using a grief-focused show for a wellness campaign.

## Design and boundaries

The November 28, 2026 Podcast Index extract spans the four editorial briefs above. English and Spanish are the review languages for these cases. Restricting the scope keeps every qualifying row available in a small static download. Other markets need a new extract. The upper limit is 180 days. The default 90 days includes seasonal breaks, and 20 episodes gives editors a back catalog to sample. The initial screen permits every content flag and score to expose what narrower rules remove.

The seven counts follow source rows, active language, category, depth, explicit preference, discovery threshold and deduplication. Any category checks eight fields. The first eligible row per trimmed, case-sensitive GUID survives. Blank, null and empty-address sentinel GUIDs remain separate. A feed ID is a row identifier. Multiple feeds may represent one show.

Weekly fit prioritizes primary category, then 60 × (1 − age in days / window) + 30 × min(rate / 4.35, 4.35 / rate) + 10 × min(episodes / 100, 1). Rate = (episodes − 1) × 30.4375 / observed span in days. Missing or reversed dates, spans below 30 days, fewer than two episodes and the 1,000 cap receive no rate credit. These feeds can be under-ranked. This is a transparent weekly commissioning preference. An average cannot establish regularity. Release history, listener counts and legal rights are unavailable. Ties use recency, depth and ascending ID. Discovery is the source popularityScore (0–9 here), with no verified audience interpretation.

The first ten distinct normalized author names limit the initial listening commitment. Unknown authors count individually. Redacted or missing titles stay in Browse all. Different names can refer to one publisher. Descriptions are source claims rendered as plain text with email-like strings removed.

## Reproduce

Use Python 3.11+ and Node 22+. Run inside this folder. The build fetches the team's pinned SQLite snapshot if absent. Its SHA-256 must match before export.

```sh
python build.py scope.db
python verify.py scope.db
node test.js
node render_test.js
python -m http.server 8765
```

Open http://localhost:8765/ in a current browser with DecompressionStream support. For an optional browser run, install Playwright and Chromium, then run `python browser_test.py`. Pass the deployed URL as its first argument to check the public version. To regenerate the captioned walkthrough use Pillow, DejaVu Sans and ffmpeg with `python film.py`.

For the original November 28 publisher SQLite file, run `python verify.py /path/to/podcastindex_feeds.db --publisher`. This checks the 4,773,746-row reference and compares all six sets against the bundled extract. The publisher file was unavailable for this edition. The scope audit verifies the included rows and cannot independently establish completeness upstream.

[Podcast Index](https://podcastindex.org/) supplies the underlying catalog. Show metadata and descriptions belong to their respective creators. The project does not redistribute audio.
