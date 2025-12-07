// Sayaç durumlarını tutacak değişkenler
let startTime;
let elapsedTime = 0;
let timerInterval;
let isRunning = false;
let lapTimes = []; // Tur zamanlarını tutar
const MAX_TIME = 20000; // 20 saniye milisaniye cinsinden
let lastLapTime = 0; // Son tur zamanını tutar (fark hesaplamak için)

// DOM elementlerini seçme
const display = document.getElementById('display');
const startStopBtn = document.getElementById('startStopBtn');
const resetBtn = document.getElementById('resetBtn');
const lapBtn = document.getElementById('lapBtn'); // Tur Kaydet
const lapList = document.getElementById('lapList');
const lapResetAllBtn = document.getElementById('lapResetAllBtn'); // Tur Sıfırla

/**
 * Zamanı milisaniyeden SS.SS formatına dönüştürür (Geri Sayım için)
 * @param {number} ms - Milisaniye cinsinden zaman
 * @returns {string} SS.SS formatında dize
 */
function formatTime(ms) {
    // Kalan zamanı hesapla (20000 - geçen süre)
    let remainingTime = MAX_TIME - ms;
    
    if (remainingTime < 0) {
        remainingTime = 0;
    }

    let seconds = Math.floor(remainingTime / 1000);
    let centiseconds = Math.floor((remainingTime % 1000) / 10); 

    let displayString = seconds.toString().padStart(2, '0') + "." + centiseconds.toString().padStart(2, '0');
    
    // CSS ile uyarı rengi vermek için (5 saniyenin altı)
    if (remainingTime <= 5000 && remainingTime > 0) {
        display.classList.add('warning');
    } else {
        display.classList.remove('warning');
    }

    return displayString;
}

/**
 * Sayacı güncelleyen ana fonksiyon
 */
function updateTimer() {
    elapsedTime = Date.now() - startTime;
    
    // Geri sayım 0'a ulaştıysa durdur
    if (elapsedTime >= MAX_TIME) {
        elapsedTime = MAX_TIME;
        stopTimer();
    }
    
    display.textContent = formatTime(elapsedTime);
}

/**
 * Sayacı başlatır veya durdurur
 */
function startStopTimer() {
    if (isRunning) {
        // Durdur
        clearInterval(timerInterval);
        isRunning = false;
        startStopBtn.textContent = 'Devam Et';
        startStopBtn.classList.replace('pause', 'start');
        lapBtn.disabled = true; // Durmuşken tur kaydedilemez
    } else {
        // Başlat/Devam Et
        if (elapsedTime >= MAX_TIME) {
            // Zaman bittiyse tekrar başlatamaz, sıfırlanması gerekir.
            return; 
        }

        startTime = Date.now() - elapsedTime; 
        timerInterval = setInterval(updateTimer, 10);
        isRunning = true;
        startStopBtn.textContent = 'Durdur';
        startStopBtn.classList.replace('start', 'pause');
        lapBtn.disabled = false; // Çalışırken tur kaydedilebilir
    }
}

/**
 * Mevcut kalan zamanı Tur olarak kaydeder
 */
function addLap() {
    if (!isRunning) return; // Sadece çalışırken tur kaydet

    const lapTimeRecorded = elapsedTime; // Geri sayımın ne kadar ilerlediği (milisaniye)

    // Tur Süresi: Bir önceki tur kaydedildiğinden beri geçen süre.
    const lapDifference = lapTimeRecorded - lastLapTime;
    
    // Kalan Süre: Tur kaydedildiği anda ekranda görünen süre
    const remainingTime = MAX_TIME - lapTimeRecorded;

    lapTimes.push({
        time: lapTimeRecorded, // Geçen toplam süre
        diff: lapDifference,   // Önceki turdan fark
        remaining: remainingTime // Kalan süre
    });
    
    lastLapTime = lapTimeRecorded; // Son turu güncelle
    
    // Tur Listesi Elemanını Oluştur
    const lapItem = document.createElement('li');
    const lapNumber = lapTimes.length;

    // Gösterim: Tur numarası | Kalan Süre (O anki) | Fark (Geçen süre)
    lapItem.innerHTML = `
        <span>Tur ${lapNumber}:</span> 
        <span>Kalan: ${formatTime(lapTimeRecorded)}</span> 
        <span>Fark: +${formatTime(MAX_TIME - lapDifference)}</span> 
    `;

    // Yeni turu listenin başına ekle (en son tur en üstte)
    lapList.prepend(lapItem);
    
    // Tur Sıfırla tuşunu görünür yap
    lapResetAllBtn.style.display = 'block';
}

/**
 * Sayacı Sıfırlar
 */
function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    elapsedTime = 0;
    lastLapTime = 0; // Tur farkı hesabını sıfırla
    
    // Ekranda 20.00 görünmesini sağlar.
    display.textContent = formatTime(elapsedTime); 
    
    startStopBtn.textContent = 'Başlat';
    startStopBtn.classList.remove('pause');
    startStopBtn.classList.add('start');
    
    lapBtn.disabled = true;
    display.classList.remove('warning');
    
    // Not: Bu tuş kronometreyi sıfırlar, tur listesini değil.
}

/**
 * Tur Listesini Sıfırlar (İstenen 'Tur Sıfırla' işlevi)
 */
function resetLaps() {
    lapTimes = []; 
    lapList.innerHTML = ''; 
    lapResetAllBtn.style.display = 'none';
}

/**
 * Sayacı tam olarak durdurur (Zaman dolduğunda otomatik çağrılır)
 */
function stopTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    startStopBtn.textContent = 'BİTTİ!';
    startStopBtn.disabled = true; // Bittiğinde tuşu devre dışı bırak
    lapBtn.disabled = true;
    
    // Bittiğinde 1 saniye sonra tuşu tekrar etkinleştir
    setTimeout(() => {
        startStopBtn.textContent = 'Başlat';
        startStopBtn.classList.remove('pause');
        startStopBtn.classList.add('start');
        startStopBtn.disabled = false;
    }, 1000);
}


// Olay dinleyicileri
startStopBtn.addEventListener('click', startStopTimer);
lapBtn.addEventListener('click', addLap); // Tur Kaydet
resetBtn.addEventListener('click', resetTimer); // Kronometre Sıfırla
lapResetAllBtn.addEventListener('click', resetLaps); // Tur Listesi Sıfırla

// Başlangıç ayarları
resetTimer();
