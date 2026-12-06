---
title: "Join us"
permalink: /lab/join/
translation: /tr/lab/katil/
---
<p class="lead-p">The Dasdemir Research Group is always happy to meet curious students who like math, coding and real problems.</p>

<div class="notice--primary"><b>I am currently accepting both MS and PhD students.</b></div>

## Who fits
- You have a degree in industrial engineering, mathematics, computer science, statistics or a related field.
- You like modeling real problems and writing code (Python or R).
- Experience with optimization solvers such as Gurobi is a plus, not a must.

## How to apply
1. **Apply to the program.** MS and PhD admission is through the Graduate School of Science and Engineering (Fen Bilimleri Enstitüsü) of Hacettepe University. Check their calls for dates and requirements.
2. **Write to me.** Send an email to edasdemir@hacettepe.edu.tr with your CV, transcript and a few lines on which of our [research areas](/lab/research/) interests you and why.

## Funding
- TÜBİTAK BİDEB graduate scholarships (2210 for MS, 2211 for PhD). Check TÜBİTAK for current calls.
- Project scholarships: when our funded projects (such as TÜBİTAK 3501) have open positions, we announce them on this page.

{% if site.data.lab.topics.size > 0 %}
## Open thesis topics
{% for t in site.data.lab.topics %}
- **{{ t.title }}** ({{ t.level }}). {{ t.summary }}
{% endfor %}
{% endif %}

<h2 class="section-title">Your path with us</h2>
{% include lab_home.html section="path" %}

<h2 class="section-title">Questions students ask</h2>
{% include lab_home.html section="faq" %}
