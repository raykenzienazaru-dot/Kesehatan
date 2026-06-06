// Notification and Reminder Scheduler for Health Reminder AI Logic

const TelegramConfig = {
    BOT_TOKEN: '8952836274:AAH4W97I9xNVJ6DobC2aI_au9_AipWgk25g',
    sendMessage(chatId, text) {
        if (!chatId) return Promise.reject("No Chat ID provided");
        const url = `https://api.telegram.org/bot${this.BOT_TOKEN}/sendMessage`;
        return fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: chatId,
                text: text,
                parse_mode: 'HTML'
            })
        }).then(response => {
            if (!response.ok) {
                return response.json().then(errData => {
                    throw new Error(errData.description || "Gagal mengirim notifikasi Telegram");
                }).catch(() => {
                    throw new Error("Gagal mengirim notifikasi Telegram");
                });
            }
            return response.json();
        });
    }
};

const ReminderSystem = {
    lastWaterCheck: Date.now(),
    notifiedItems: {}, // Track sent notifications to prevent spamming: { "med_id_08:00": DateString }

    init() {
        // Request browser permission if requested
        if (window.Notification && Notification.permission === 'default') {
            console.log("Meminta izin notifikasi browser...");
        }

        // Start scheduler loop (every 30 seconds)
        setInterval(() => {
            this.checkReminders();
        }, 30000);
        
        console.log("Sistem Pengingat diinisialisasi.");
    },

    requestBrowserPermission() {
        if (!window.Notification) {
            alert("Browser Anda tidak mendukung notifikasi sistem.");
            return Promise.resolve(false);
        }
        return Notification.requestPermission().then(permission => {
            const allowed = permission === 'granted';
            if (allowed) {
                this.sendLocalNotification("Izin Aktif", "Notifikasi kesehatan Anda akan tampil di sini!");
            }
            return allowed;
        });
    },

    sendLocalNotification(title, message) {
        if (window.Notification && Notification.permission === 'granted') {
            new Notification(title, {
                body: message,
                icon: 'assets/icons/heart.svg' // Fallback to a heart icon
            });
        }
    },

    sendNotification(title, message) {
        const profile = Storage.getProfile();
        
        // Log to action feed
        Storage.addActivityLog('reminder', `[PENGINGAT] ${title}: ${message}`);

        // 1. Browser system notification
        if (profile.browserNotificationEnabled) {
            this.sendLocalNotification(title, message);
        }

        // 2. Telegram notification
        if (profile.telegramEnabled && profile.telegramChatId) {
            // Helper function to escape HTML special characters for Telegram compatibility
            const escapeHTML = (text) => {
                if (!text) return '';
                return text.toString()
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
            };
            const escapedTitle = escapeHTML(title);
            const escapedMessage = escapeHTML(message);
            const telegramMessage = `🔔 <b>${escapedTitle}</b>\n\n${escapedMessage}\n\n<i>Dikirim secara otomatis oleh Health Reminder AI</i>`;
            TelegramConfig.sendMessage(profile.telegramChatId, telegramMessage)
                .then(() => console.log("Telegram notification sent successfully."))
                .catch(err => {
                    console.error("Gagal mengirim Telegram:", err);
                    Storage.addActivityLog('reminder', `Error Telegram: ${err.message || err}`);
                });
        }

        // Trigger updates in UI if listener exists
        if (window.onNotificationTriggered) {
            window.onNotificationTriggered();
        }
    },

    async testTelegram(chatId) {
        const testMsg = "⚡ <b>Tes Koneksi Health Reminder AI</b>\n\nNotifikasi Telegram Anda berhasil dikonfigurasi! Anda akan menerima jadwal obat, pengingat minum air, dan tips kesehatan di sini.";
        try {
            await TelegramConfig.sendMessage(chatId, testMsg);
            return { success: true };
        } catch (error) {
            console.error(error);
            return { success: false, error: error.message || error };
        }
    },

    checkReminders() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const timeString = `${hours}:${minutes}`;
        const todayStr = now.toDateString();

        const profile = Storage.getProfile();
        if (!profile.name) return; // Wait until profile is set

        // 1. Check Medications
        const medicines = Storage.getMedicines();
        medicines.forEach(med => {
            med.times.forEach(time => {
                if (time === timeString) {
                    const notifyKey = `med_${med.id}_${time}`;
                    if (this.notifiedItems[notifyKey] !== todayStr) {
                        this.notifiedItems[notifyKey] = todayStr;
                        this.sendNotification(
                            "Jadwal Minum Obat",
                            `Halo ${profile.name}, waktunya minum obat: ${med.name} (Dosis: ${med.dosage}). Harap segera konsumsi dan tandai di dashboard!`
                        );
                    }
                }
            });
        });

        // 2. Check Sleep & Wake Targets
        const sleepLogs = Storage.getSleepLogs();
        if (sleepLogs.targetSleepTime === timeString) {
            const notifyKey = `sleep_target_${timeString}`;
            if (this.notifiedItems[notifyKey] !== todayStr) {
                this.notifiedItems[notifyKey] = todayStr;
                this.sendNotification(
                    "Waktunya Tidur 😴",
                    `Halo ${profile.name}, waktu sudah menunjukkan ${timeString}. Matikan layar gadget, rileks sejenak, dan bersiaplah untuk tidur agar kesehatan Anda tetap terjaga.`
                );
            }
        }

        if (sleepLogs.targetWakeTime === timeString) {
            const notifyKey = `wake_target_${timeString}`;
            if (this.notifiedItems[notifyKey] !== todayStr) {
                this.notifiedItems[notifyKey] = todayStr;
                this.sendNotification(
                    "Waktunya Bangun Pagi ☀️",
                    `Selamat pagi ${profile.name}! Sekarang jam ${timeString}. Waktunya bangun, regangkan tubuh, dan minum segelas air hangat untuk memulai hari.`
                );
            }
        }

        // 3. Check Water Intake Reminder
        // Trigger water reminder if user hasn't logged water for 2 hours during active hours (07:00 to 22:00)
        const currentHour = now.getHours();
        if (currentHour >= 7 && currentHour <= 22) {
            const waterLogs = Storage.getWaterLogs();
            
            let lastDrankTime = null;
            if (waterLogs.history.length > 0) {
                // Get the last item's time
                const lastLog = waterLogs.history[waterLogs.history.length - 1];
                const [h, m] = lastLog.time.split(':').map(Number);
                lastDrankTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
            } else {
                // Default to 07:00 today (start of active hours) if no water logged yet today
                lastDrankTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 0);
            }

            const timeSinceLastDrankMs = lastDrankTime ? (now - lastDrankTime) : (now - this.lastWaterCheck);

            // 2 hours in ms is 7200000. Let's make it 2 hours.
            if (timeSinceLastDrankMs >= 7200000) {
                const waterTarget = profile.waterTarget || 2000;
                if (waterLogs.consumed < waterTarget) {
                    const notifyKey = `water_remind_${currentHour}`;
                    if (this.notifiedItems[notifyKey] !== todayStr) {
                        this.notifiedItems[notifyKey] = todayStr;
                        this.lastWaterCheck = now.getTime();
                        
                        this.sendNotification(
                            "Pengingat Hidrasi 💧",
                            `Sudah lebih dari 2 jam Anda tidak mencatat minum air putih. Ayo minum segelas air sekarang untuk mencapai target harian Anda (${waterLogs.consumed}/${waterTarget} ml).`
                        );
                    }
                }
            }
        }

        // 4. Daily Sports Reminder (at 16:30)
        if (timeString === "16:30") {
            const notifyKey = `sports_reminder`;
            if (this.notifiedItems[notifyKey] !== todayStr) {
                this.notifiedItems[notifyKey] = todayStr;
                let sportsAdvice = "Ayo lakukan peregangan atau jalan santai selama 15-30 menit sore ini agar otot tetap lentur dan sirkulasi darah lancar.";
                if (profile.illnesses.includes('hipertensi')) {
                    sportsAdvice = "Ayo lakukan olahraga ringan seperti berjalan kaki atau bersepeda santai. Ini membantu mengontrol tekanan darah Anda.";
                } else if (profile.illnesses.includes('diabetes')) {
                    sportsAdvice = "Latihan fisik sore ini dapat membantu meningkatkan sensitivitas insulin dan mengontrol kadar gula darah Anda.";
                }
                this.sendNotification("Waktunya Berolahraga 🏃‍♂️", sportsAdvice);
            }
        }
    }
};

window.ReminderSystem = ReminderSystem;
window.TelegramConfig = TelegramConfig;
