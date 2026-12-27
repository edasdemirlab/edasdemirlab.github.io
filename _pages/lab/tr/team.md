---
title: "Ekip"
permalink: /tr/lab/ekip/
description: "Erdi Daşdemir'in Hacettepe Üniversitesi'ndeki öğrencileri, mezunları ve ortak danışmanlık yaptığı öğrenciler."
translation: /lab/team/
---

## Yürütücü
<div class="pi-row">
  <img src="/assets/images/erdifoto/ed-vesika3.jpg" alt="Erdi Daşdemir">
  <p><b>Dr. Öğr. Üyesi Erdi Daşdemir</b>, Hacettepe Üniversitesi Endüstri Mühendisliği Bölümü. <a href="/personal/">Hakkımda</a>.</p>
</div>

## Öğrenciler
{% include lab_sections.html section="team" students_only=true tr=true %}

{% if site.data.lab.alumni.size > 0 %}
## Mezunlar
{% include lab_sections.html section="theses" tr=true %}
{% endif %}

{% if site.data.lab.coadvised.size > 0 %}
## Ortak danışmanlık yaptığım öğrenciler
{% include lab_sections.html section="coadvised" tr=true %}
{% endif %}

{% if site.data.lab.bsc.size > 0 %}
## Lisans öğrenci projeleri
{% include lab_sections.html section="bsc" tr=true %}
{% endif %}

{% include lab_sections.html section="cta" tr=true %}
