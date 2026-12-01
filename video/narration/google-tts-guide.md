# Narasi Google TTS untuk video CARRY

Durasi video **2 menit 19 detik**. Naskah mengikuti sepuluh adegan dari versi yang sudah dirender. Satu file audio cukup.

## Buat audio di Google AI Studio

1. Buka Speech Playground dan pilih **Gemini 3.8 Flash TTS** dengan satu speaker. Pilih suara **Charon**. [Google AI Studio](https://aistudio.google.com/generate-speech) · [Panduan TTS Google](https://ai.google.dev/gemini-api/docs/speech-generation)
2. Tempel arahan pembacaan di bawah pada kolom **Style** atau **Style instructions** bila tersedia. Jika tampilannya memakai pilihan aksen dan kecepatan, pilih **American English** dan tempo sedang.
3. Tempel seluruh [naskah CARRY](google-tts-script.txt) di kolom transkrip. Sertakan tag `<long pause>` karena setiap tag menandai batas antaradegan.
4. Jalankan generasi, dengarkan awal dan akhir, lalu unduh **WAV** asli. **MP3** juga bisa digunakan jika itu format yang tersedia.
5. Kirim satu file audio ke chat ini. Durasi mentah boleh lebih pendek dari 2:19. Jeda dan subtitle akan diselaraskan saat pemasangan.

## Arahan pembacaan

```text
Read the transcript in clear American English as a calm, confident product-demo narrator. Use a warm, conversational tone and a steady pace of about 150 words per minute. Pronounce Carry like the English word carry and QR as the letters Q and R. Gently emphasize offline and acknowledged. Treat each long pause tag as a clean scene break. Deliver a consistent, dry voice recording with natural sentence pauses.
```

## Acuan sinkronisasi video

| Paragraf | Waktu adegan | Isi |
|---|---|---|
| 1 | 0:00–0:08 | Pembuka |
| 2 | 0:08–0:21 | Tiga profil offline |
| 3 | 0:21–0:41 | Persetujuan anggota |
| 4 | 0:41–0:58 | Pengiriman melalui QR |
| 5 | 0:58–1:13 | Sam meneruskan pesan ke Chris |
| 6 | 1:13–1:26 | Chris mengirim konfirmasi ke Sam |
| 7 | 1:26–1:41 | Konfirmasi sampai ke Alex |
| 8 | 1:41–1:53 | Ledger |
| 9 | 1:53–2:12 | Peran Kiro |
| 10 | 2:12–2:19 | Penutup |
