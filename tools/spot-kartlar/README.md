# Spot kartlar (Asistan Odası, herkese açık)

Asistan Odası'nın üst sağındaki beyaz tahta. Kaynak: emre'nin gönderdiği `NEU-Spot-Kartlar.html` (proje dosyaları `spot-kartlar/`).
Betik tahtayı çerçeve boyutuna göre ölçekler (sitede 396×306, tasarımın 1,5 katı); Türkçe metinler olduğu gibi kalır, İngilizcesi `en.json` sözlüğüyle üretilir (kart kimliği → [soru, cevap]).

Yeni sürüm gelince `en.json`a eklenen/değişen kartların İngilizcesini yazın, sonra:

    node tools/spot-kartlar/uret.mjs NEU-Spot-Kartlar.html

Eksik kart ya da konu varsa betik durur. Bir kartın yalnızca metni değiştiyse uyarmaz; eski sürümle karşılaştırın.
