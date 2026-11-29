---
title: "Ekip"
permalink: /tr/lab/ekip/
layout: single
author_profile: true
---
{% include lab_style.html %}
<p style="text-align:right"><a href="/lab/team/">English</a> · <a href="/tr/lab/">Laboratuvar</a></p>

## Yürütücü
**Dr. Öğr. Üyesi Erdi Daşdemir**, Endüstri Mühendisliği. [Hakkımda](/personal/).

## Öğrenciler
<div class="lab-grid">
{% for p in site.data.lab.current %}{% include lab_card.html p=p tr=true %}{% endfor %}
</div>

{% if site.data.lab.alumni.size > 0 %}
## Mezunlar
| Yıl | Ad | Derece | Tez | Şu an |
|---|---|---|---|---|
{% for a in site.data.lab.alumni %}| {{ a.year }} | {{ a.name }} | {{ a.degree }} | {{ a.thesis_tr }} | {{ a.now }} |
{% endfor %}
{% endif %}

Katılmak ister misiniz? [Bize katıl](/tr/lab/katil/) sayfasına bakın.
