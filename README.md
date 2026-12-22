# ashaabrizvi.com

Personal portfolio of Ashaab Rizvi, Data & Analytics Consultant. Live at [ashaabrizvi.com](https://ashaabrizvi.com).

## Stack

- Jekyll on GitHub Pages, served from the `main` branch with a custom domain (`CNAME`)
- One page: `index.html`, styled by `assets/css/portfolio.css`, made interactive by `assets/js/portfolio.js` (plain JavaScript, no frameworks)
- Public sample at `/retail-kpi/`: `retail-kpi.html`, with its code in `samples/retail-kpi/` and results in `_data/retail_kpi.json`
- Content data in `_data/`: `reading.yml` (current reads and favourites), `books.yml` (author lookup for those titles), `certs.yml` (certifications)
- Site settings in `_config.yml`: resume toggle, Kaggle link, analytics code

## Run locally

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## Common updates

- **Resume:** add `assets/resume/Ashaab_Rizvi_Resume.pdf`, then set `resume_ready: true` in `_config.yml`
- **Certifications:** add or edit entries in `_data/certs.yml` (tier: featured, more or other)
- **Reading:** edit `_data/reading.yml`; add any new title to `_data/books.yml` so its author shows
