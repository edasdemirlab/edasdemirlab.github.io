---
title: "Bize katıl"
permalink: /tr/lab/katil/
translation: /lab/join/
---
<p class="lead-p">Daşdemir Araştırma Grubu olarak matematiği, kod yazmayı ve gerçek problemleri seven meraklı öğrencilerle tanışmaktan her zaman mutluluk duyarız.</p>

<div class="notice--primary"><b>Şu anda hem yüksek lisans hem doktora öğrencisi kabul ediyorum.</b></div>

## Kimler için uygun
- Endüstri mühendisliği, matematik, bilgisayar mühendisliği, istatistik veya yakın bir alanda lisans derecen var.
- Gerçek problemleri modellemeyi ve kod yazmayı (Python veya R) seviyorsun.
- Gurobi gibi optimizasyon çözücüleri deneyimi artıdır, şart değildir.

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

<h2 class="section-title">Bizimle yolun</h2>
{% include lab_home.html section="path" tr=true %}

<h2 class="section-title">Sık sorulan sorular</h2>
{% include lab_home.html section="faq" tr=true %}
