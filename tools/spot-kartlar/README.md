# Spot kartlar (Asistan Odası, herkese açık)

Asistan Odası'nın üst sağındaki beyaz tahta. Kaynak: emre'nin gönderdiği `NEU-Spot-Kartlar.html` (proje dosyaları `spot-kartlar/`).
Türkçesi olduğu gibi kullanılır; İngilizcesi `en.json` sözlüğüyle üretilir (kart kimliği → [soru, cevap]).

Yeni sürüm gelince `en.json`a eklenen/değişen kartların İngilizcesini yazın, sonra:

    node tools/spot-kartlar/uret.mjs NEU-Spot-Kartlar.html

Eksik kart ya da konu varsa betik durur. Bir kartın yalnızca metni değiştiyse uyarmaz; eski sürümle karşılaştırın.
