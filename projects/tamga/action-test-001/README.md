# PROJECT TAMGA — Action Test 001

Deli Dumrul ve köprüden geçen yolcu. 6 saniye, 720 × 1280, 24 kare/sn,
sessiz H.264 MP4. Üç akçe görsel bir semboldür. Destandaki ücretin miktarına
ilişkin bir iddia içermez.

- **0–2 sn:** Yolcunun ağırlık taşıyan ayağı tahta üzerinde sabit kalır.
  Diğer ayak yay çizerek ilerler. Kalça/diz dönüşümleri bu temas
  noktalarından hesaplanır. Omuz ve dirsekler adımla karşı fazda salınır.
- **2–4 sn:** Dumrul omuz ve dirsek pozlarını değiştirip avucunu kaldırır.
  Yolcu son adımını kısaltıp iki tabanını köprüye oturtur.
- **4–6 sn:** Doğrudan el planına kesilir. Her akçe önce yolcunun bilek
  matrisine bağlıdır, sonra kısa bir düşüşle Dumrul'un avucuna geçer ve onun
  bilek matrisini izler.

## Render

Depo kökünden, ortamda bulunan Chromium, FFmpeg, Node.js ve deponun mevcut
`playwright-core` bağımlılığıyla:

```sh
PLAYWRIGHT_CHROME=/usr/bin/chromium node projects/tamga/action-test-001/render.mjs
```

Chromium başka bir konumdaysa yürütülebilir dosyanın yolunu değiştirin.
Playwright'ın Chromium'u zaten hazırsa `PLAYWRIGHT_CHROME` atlanabilir.
Render, Chromium'un korumalı alanı etkinken çalışır. MP4
`projects/tamga/action-test-001/out/tamga-action-test-001.mp4` konumuna
yazılır. Aynı komuta `--stills` eklemek örnek kareleri bu klasöre yazar.

## Kaynaklar

`characters.js`, Woodcut [rig.js](../../../styles/woodcut/demo/rig.js)
içindeki parça önbelleğini ve eklem matrislerini doğrudan kullanır.
Duruş ve jest pozlarının yapısı Bell Founder'ın
[chars.js](../../../styles/woodcut/demo/chars.js), karşı fazlı adım mantığı
Ukiyo-e'nin [traveler.js](../../../styles/ukiyoe/demo/traveler.js) örneğini
izler. Kostüm, profil ve köprü çizimleri bu sahne için oluşturuldu.

`payment.js` yakın plan ellerini mevcut [Sculpt](../../../styles/woodcut/demo/hands.js)
ve `woodcutFilter` ile hazırlar. Özellikle Bell Founder'ın
[shots2.js](../../../styles/woodcut/demo/shots2.js) içindeki el ve nesne temas
noktası tekniği kullanılır. `film.js`, [film.js](../../../styles/woodcut/demo/film.js)
ve [stage.js](../../../styles/woodcut/demo/stage.js) örneğindeki çekim seçimini
ve iki baskı plakasını dikey kadraja uyarlar. Karakterler 12, akçelerin düşüşü
24 kare/sn örneklenir.
