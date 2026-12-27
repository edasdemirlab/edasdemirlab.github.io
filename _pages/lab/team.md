---
title: "People"
permalink: /lab/team/
description: "Current students, graduates and co-advised students of Erdi Dasdemir at Hacettepe University."
translation: /tr/lab/ekip/
---

## Principal investigator
<div class="pi-row">
  <img src="/assets/images/erdifoto/ed-vesika3.jpg" alt="Erdi Dasdemir">
  <p><b>Dr. Erdi Dasdemir</b>, Assistant Professor of Industrial Engineering, Hacettepe University. <a href="/personal/">More about me</a>.</p>
</div>

## Current students
{% include lab_sections.html section="team" students_only=true %}

{% if site.data.lab.alumni.size > 0 %}
## Alumni
{% include lab_sections.html section="theses" %}
{% endif %}

{% if site.data.lab.coadvised.size > 0 %}
## Co-advised students
{% include lab_sections.html section="coadvised" %}
{% endif %}

{% if site.data.lab.bsc.size > 0 %}
## BSc projects
{% include lab_sections.html section="bsc" %}
{% endif %}

{% include lab_sections.html section="cta" %}
