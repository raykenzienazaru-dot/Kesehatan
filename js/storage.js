// Storage Management for Health Reminder AI Logic

const STORAGE_KEYS = {
    PROFILE: 'health_reminder_profile',
    WATER_LOG: 'health_reminder_water',
    MEDICINES: 'health_reminder_medicines',
    SLEEP_LOGS: 'health_reminder_sleep',
    ACTIVITY_LOGS: 'health_reminder_activity'
};

const Storage = {
    // User Profile
    getProfile() {
        const defaultProfile = {
            name: '',
            age: '',
            weight: '',
            height: '',
            illnesses: [], // e.g. ['diabetes', 'hipertensi']
            complaints: '',
            telegramChatId: '',
            telegramEnabled: false,
            browserNotificationEnabled: false,
            waterTarget: 2000 // default in ml
        };
        const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
        return data ? { ...defaultProfile, ...JSON.parse(data) } : defaultProfile;
    },

    saveProfile(profile) {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
        this.addActivityLog('profile', 'Memperbarui profil kesehatan');
    },

    // Water Intake Tracker
    getWaterLogs() {
        const today = new Date().toDateString();
        const defaultWater = {
            date: today,
            consumed: 0,
            history: [] // { time: '10:00', amount: 250 }
        };
        const data = localStorage.getItem(STORAGE_KEYS.WATER_LOG);
        if (!data) return defaultWater;
        
        const parsed = JSON.parse(data);
        if (parsed.date !== today) {
            // Reset daily progress but keep a summary in history if we want (or start fresh)
            return defaultWater;
        }
        return parsed;
    },

    saveWaterLogs(logs) {
        localStorage.setItem(STORAGE_KEYS.WATER_LOG, JSON.stringify(logs));
    },

    addWater(amount) {
        const logs = this.getWaterLogs();
        logs.consumed += amount;
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${minutes}`;
        logs.history.push({ time: timeStr, amount });
        this.saveWaterLogs(logs);
        this.addActivityLog('water', `Minum air putih sebanyak ${amount} ml`);
        return logs;
    },

    resetWater() {
        const today = new Date().toDateString();
        const logs = {
            date: today,
            consumed: 0,
            history: []
        };
        this.saveWaterLogs(logs);
        this.addActivityLog('water', 'Mereset catatan konsumsi air hari ini');
        return logs;
    },

    // Medications Tracker
    getMedicines() {
        const data = localStorage.getItem(STORAGE_KEYS.MEDICINES);
        return data ? JSON.parse(data) : [];
    },

    saveMedicines(medicines) {
        localStorage.setItem(STORAGE_KEYS.MEDICINES, JSON.stringify(medicines));
    },

    addMedicine(name, dosage, times) {
        const medicines = this.getMedicines();
        const newMed = {
            id: 'med_' + Date.now(),
            name,
            dosage,
            times, // array of times, e.g., ["08:00", "13:00", "20:00"]
            history: {} // e.g., { "2026-06-05": ["08:00"] }
        };
        medicines.push(newMed);
        this.saveMedicines(medicines);
        this.addActivityLog('medicine', `Menambahkan jadwal obat: ${name} (${dosage})`);
        return newMed;
    },

    deleteMedicine(id) {
        let medicines = this.getMedicines();
        const med = medicines.find(m => m.id === id);
        if (med) {
            medicines = medicines.filter(m => m.id !== id);
            this.saveMedicines(medicines);
            this.addActivityLog('medicine', `Menghapus jadwal obat: ${med.name}`);
        }
        return medicines;
    },

    logMedicineIntake(id, timeStr, taken = true) {
        const medicines = this.getMedicines();
        const med = medicines.find(m => m.id === id);
        if (med) {
            const todayStr = new Date().toDateString();
            if (!med.history[todayStr]) {
                med.history[todayStr] = [];
            }

            if (taken) {
                if (!med.history[todayStr].includes(timeStr)) {
                    med.history[todayStr].push(timeStr);
                    this.addActivityLog('medicine', `Sudah meminum obat: ${med.name} pada jam ${timeStr}`);
                }
            } else {
                med.history[todayStr] = med.history[todayStr].filter(t => t !== timeStr);
                this.addActivityLog('medicine', `Membatalkan status minum obat: ${med.name} jam ${timeStr}`);
            }
            this.saveMedicines(medicines);
        }
        return medicines;
    },

    // Sleep Tracker
    getSleepLogs() {
        const data = localStorage.getItem(STORAGE_KEYS.SLEEP_LOGS);
        return data ? JSON.parse(data) : {
            targetSleepTime: '22:00',
            targetWakeTime: '06:00',
            history: [] // { date: '2026-06-05', sleepTime: '22:30', wakeTime: '06:15', duration: 7.75 }
        };
    },

    saveSleepLogs(logs) {
        localStorage.setItem(STORAGE_KEYS.SLEEP_LOGS, JSON.stringify(logs));
    },

    addSleepLog(sleepTime, wakeTime) {
        const logs = this.getSleepLogs();
        
        // Calculate duration
        const today = new Date();
        const dateStr = today.toDateString();
        
        const [sHour, sMin] = sleepTime.split(':').map(Number);
        const [wHour, wMin] = wakeTime.split(':').map(Number);
        
        let sleepDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), sHour, sMin);
        let wakeDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), wHour, wMin);
        
        // If sleep is after wake, it means sleep was last night (e.g. sleep 22:00, wake 06:00 today)
        if (sleepDate > wakeDate) {
            sleepDate.setDate(sleepDate.getDate() - 1);
        }
        
        const diffMs = wakeDate - sleepDate;
        const durationHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
        
        const newLog = {
            id: 'sleep_' + Date.now(),
            date: dateStr,
            sleepTime,
            wakeTime,
            duration: durationHours
        };
        
        // Remove duplicate entry for the same date if exists
        logs.history = logs.history.filter(item => item.date !== dateStr);
        logs.history.push(newLog);
        
        // Keep only last 10 entries for history tracking
        if (logs.history.length > 10) {
            logs.history.shift();
        }
        
        this.saveSleepLogs(logs);
        this.addActivityLog('sleep', `Mencatat waktu tidur: ${durationHours} jam (Tidur: ${sleepTime}, Bangun: ${wakeTime})`);
        return logs;
    },

    updateSleepTargets(sleepTarget, wakeTarget) {
        const logs = this.getSleepLogs();
        logs.targetSleepTime = sleepTarget;
        logs.targetWakeTime = wakeTarget;
        this.saveSleepLogs(logs);
        this.addActivityLog('sleep', `Mengubah target tidur: ${sleepTarget} - ${wakeTarget}`);
        return logs;
    },

    // Activity Feed
    getActivityLogs() {
        const data = localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS);
        return data ? JSON.parse(data) : [];
    },

    addActivityLog(type, text) {
        const logs = this.getActivityLogs();
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${minutes}`;
        const dateStr = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
        
        logs.unshift({
            id: 'act_' + Date.now(),
            type, // 'profile' | 'water' | 'medicine' | 'sleep' | 'reminder'
            text,
            time: timeStr,
            date: dateStr,
            timestamp: Date.now()
        });

        // Limit to 20 activity logs
        if (logs.length > 20) {
            logs.pop();
        }

        localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(logs));
        return logs;
    },

    clearActivityLogs() {
        localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify([]));
    }
};

window.Storage = Storage;
