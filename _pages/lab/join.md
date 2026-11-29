---
title: "Join us"
permalink: /lab/join/
layout: single
author_profile: true
---
<p style="text-align:right"><a href="/tr/lab/katil/">Türkçe</a> · <a href="/lab/">Lab home</a></p>

We are always happy to meet curious students who like math, coding and real problems.

**I am currently accepting both MS and PhD students.**

## Who fits
- You have a degree in industrial engineering, mathematics, computer science, statistics or a related field.
- You like modeling real problems and writing code (Python or R).
- Experience with optimization solvers such as Gurobi is a plus, not a must.

## How to apply
1. **Apply to the program.** MS and PhD admission is through the Graduate School of Science and Engineering (Fen Bilimleri Enstitüsü) of Hacettepe University. Check their calls for dates and requirements.
2. **Write to me.** Send an email to edasdemir@hacettepe.edu.tr with your CV, transcript and a few lines on which of our [research themes](/lab/) interests you and why.

## Funding
- TÜBİTAK BİDEB graduate scholarships (2210 for MS, 2211 for PhD). Check TÜBİTAK for current calls.
- Project scholarships: when our funded projects (such as TÜBİTAK 3501) have open positions, we announce them on this page.

{% if site.data.lab.topics.size > 0 %}
## Open thesis topics
{% for t in site.data.lab.topics %}
- **{{ t.title }}** ({{ t.level }}). {{ t.summary }}
{% endfor %}
{% endif %}
