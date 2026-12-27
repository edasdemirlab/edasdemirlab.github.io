---
title: "Ekibe katıl"
permalink: /tr/lab/katil/
description: "Hacettepe Üniversitesi'nde Erdi Daşdemir ile yüksek lisans ve doktora için başvuru, burslar ve açık tez konuları."
translation: /lab/join/
---
<div class="notice--primary"><b>Şu anda hem yüksek lisans hem doktora öğrencisi kabul ediyorum.</b></div>

## Kimler için uygun
- Endüstri mühendisliği, matematik, bilgisayar mühendisliği, istatistik veya yakın bir alanda lisans derecen var.
- Matematiksel modellemeyi ve kod yazmayı (Python veya R) seviyorsun.
- Gurobi gibi çözücülerde deneyim işine yarar ama şart değil.

## Nasıl başvurulur
1. **Programa başvur.** Yüksek lisans ve doktora kabulü Hacettepe Üniversitesi Fen Bilimleri Enstitüsü üzerinden yapılır. Tarih ve koşullar için enstitü ilanlarını takip et.
2. **Bana yaz.** edasdemir@hacettepe.edu.tr adresine özgeçmişini, transkriptini ve hangi [araştırma alanımızla](/tr/lab/arastirma/) neden ilgilendiğini anlatan birkaç satırı gönder.

## Burs ve destek
- TÜBİTAK BİDEB lisansüstü bursları (yüksek lisans için 2210, doktora için 2211). Güncel çağrılar için TÜBİTAK'ı takip et.
- Proje bursları: TÜBİTAK 3501 gibi projelerimizde açık pozisyon olduğunda bu sayfada duyururuz.

{% if site.data.lab.topics.size > 0 %}
## Açık tez konuları
{% for t in site.data.lab.topics %}
- **{{ t.title_tr }}** ({{ t.level_tr | default: t.level }}). {{ t.summary_tr }}
{% endfor %}
{% endif %}

<h2 class="section-title">Öğrenciler ekipte ne yapar?</h2>
{% include lab_home.html section="path" tr=true %}

<h2 class="section-title">Sık sorulan sorular</h2>
{% include lab_home.html section="faq" tr=true %}
