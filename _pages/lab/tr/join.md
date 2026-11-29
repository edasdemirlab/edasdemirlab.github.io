---
title: "Bize katıl"
permalink: /tr/lab/katil/
layout: single
author_profile: true
---
<p style="text-align:right"><a href="/lab/join/">English</a> · <a href="/tr/lab/">Laboratuvar</a></p>

Matematiği, kod yazmayı ve gerçek problemleri seven meraklı öğrencilerle tanışmaktan her zaman mutluluk duyarız.

**Şu anda hem yüksek lisans hem doktora öğrencisi kabul ediyorum.**

## Kimler için uygun
- Endüstri mühendisliği, matematik, bilgisayar mühendisliği, istatistik veya yakın bir alanda lisans derecen var.
- Gerçek problemleri modellemeyi ve kod yazmayı (Python veya R) seviyorsun.
- Gurobi gibi optimizasyon çözücüleri deneyimi artıdır, şart değildir.

## Nasıl başvurulur
1. **Programa başvur.** Yüksek lisans ve doktora kabulü Hacettepe Üniversitesi Fen Bilimleri Enstitüsü üzerinden yapılır. Tarih ve koşullar için enstitü ilanlarını takip et.
2. **Bana yaz.** edasdemir@hacettepe.edu.tr adresine özgeçmişini, transkriptini ve hangi [araştırma alanımızla](/tr/lab/) neden ilgilendiğini anlatan birkaç satırı gönder.

## Burs ve destek
- TÜBİTAK BİDEB lisansüstü bursları (yüksek lisans için 2210, doktora için 2211). Güncel çağrılar için TÜBİTAK'ı takip et.
- Proje bursları: TÜBİTAK 3501 gibi projelerimizde açık pozisyon olduğunda bu sayfada duyururuz.

{% if site.data.lab.topics.size > 0 %}
## Açık tez konuları
{% for t in site.data.lab.topics %}
- **{{ t.title_tr }}** ({{ t.level }}). {{ t.summary_tr }}
{% endfor %}
{% endif %}
