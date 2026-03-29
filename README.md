# 💊 İlaç Hatırlatıcı Uygulaması

Bu uygulama, ilaçlarınızı zamanında almanızı hatırlatmak için tasarlanmış bir mobil uygulamadır.

## 🚀 Özellikler

- **İlaç Ekleme**: İlaç adı, doz ve hatırlatma saati belirleyebilirsiniz
- **Bildirim Sistemi**: Belirlenen saatte push notification ile hatırlatma yapar
- **Gün Seçimi**: Hangi günler hatırlatma yapılacağını seçebilirsiniz
- **İlaç Düzenleme/Silme**: Eklenen ilaçları düzenleyebilir veya silebilirsiniz
- **Veri Kalıcılığı**: İlaçlar AsyncStorage ile saklanır

## 📱 Kurulum

### 1. Node.js ve npm Kurulumu
Öncelikle sisteminizde Node.js kurulu olmalıdır. Kurulu değilse:
- **macOS**: `brew install node`
- **Windows**: [nodejs.org](https://nodejs.org/) üzerinden indirin

### 2. Projeyi Çalıştırma

```bash
# Proje klasörüne girin
cd medicine-reminder

# Bağımlılıkları yükleyin
npm install

# Uygulamayı başlatın (Expo Go ile)
npx expo start
```

### 3. Mobil Cihazda Çalıştırma

**iOS (iPhone/iPad)**:
1. App Store'dan "Expo Go" uygulamasını indirin
2. Terminalde `npx expo start` komutunu çalıştırın
3. QR kodu Expo Go uygulaması ile tarayın

**Android**:
1. Play Store'dan "Expo Go" uygulamasını indirin
2. Terminalde `npx expo start` komutunu çalıştırın
3. QR kodu Expo Go uygulaması ile tarayın

## 💻 Bilgisayarda Çalıştırma

### iOS Simulator
```bash
npx expo start --ios
```

### Android Emulator
```bash
npx expo start --android
```

## 📂 Proje Yapısı

```
medicine-reminder/
├── App.js              # Ana uygulama dosyası
├── app.json            # Expo konfigürasyonu
├── package.json        # Bağımlılıklar
├── babel.config.js     # Babel konfigürasyonu
└── README.md           # Bu dosya
```

## 🛠️ Kullanılan Teknolojiler

- **React Native**: Cross-platform mobil geliştirme
- **Expo**: React Native geliştirme framework'ü
- **AsyncStorage**: Yerel veri saklama
- **Expo Notifications**: Push bildirimleri

## 📝 Lisans

MIT License
