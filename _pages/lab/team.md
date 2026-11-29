---
title: "Team"
permalink: /lab/team/
layout: single
author_profile: true
---
{% include lab_style.html %}
<p style="text-align:right"><a href="/tr/lab/ekip/">Türkçe</a> · <a href="/lab/">Lab home</a></p>

## Principal investigator
**Dr. Erdi Dasdemir**, Assistant Professor of Industrial Engineering. [More about me](/personal/).

## Current students
<div class="lab-grid">
{% for p in site.data.lab.current %}{% include lab_card.html p=p %}{% endfor %}
</div>

{% if site.data.lab.alumni.size > 0 %}
## Alumni
| Year | Name | Degree | Thesis | Now |
|---|---|---|---|---|
{% for a in site.data.lab.alumni %}| {{ a.year }} | {{ a.name }} | {{ a.degree }} | {{ a.thesis }} | {{ a.now }} |
{% endfor %}
{% endif %}

Want to join? See [Join us](/lab/join/).
