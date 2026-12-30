# Portfolio — Ejjurothu Gowtham

Personal portfolio site: a single static page (HTML, CSS and a small script) with no build step.

## Links

- **Live site:** https://gowthame23.github.io/portfolio/
- **Source:** https://github.com/gowthame23/portfolio

## Projects on the site

| Project | Live | Source |
|---|---|---|
| CampusPulse | https://campuspulse-gowtham.vercel.app (showcase: https://gowthame23.github.io/campus_pulse/) | https://github.com/gowthame23/campus_pulse |
| EduAxis | https://edu-axis-steel.vercel.app (API docs: https://eduaxis-api.onrender.com/api-docs/) | https://github.com/gowthame23/edu_axis |
| Mend | https://mend-chi-sooty.vercel.app | https://github.com/gowthame23/medu |
| IED-GCN research | https://ied-gcn-gowtham.streamlit.app | https://github.com/gowthame23/IED-GCN |
| Landslide analysis | https://landslide-analysis-gowtham.streamlit.app (dashboard: https://gowthame23.github.io/data_1/dashboards/landslide/) | https://github.com/gowthame23/landslide-analysis |

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8080
```

## Files

- `index.html`: the page
- `style.css`: styles: dark and light theme, moving background glow, scroll and hover animations (all switched off when the visitor's device asks for reduced motion)
- `script.js`: theme switch, mobile menu, typed words in the header, scroll reveal, count-up numbers and mouse effects. The page still shows everything if this file fails to load
- `img/`: project pictures made from each app's own screenshots (`docs/screenshots` in each repo) and, for IED-GCN, from its saved risk map
- `photo.jpg`, `Ejjurothu_Gowtham_Resume.pdf`: profile photo and downloadable resume (built from `final/resumes/resume_software.html`)
