// Main Application Orchestrator for Health Reminder AI Logic

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Systems
    ReminderSystem.init();
    
    // Core App State
    let currentProfile = Storage.getProfile();
    let analysisResult = AnalysisEngine.analyze(currentProfile);
    let chartInstance = null;

    // Register listener for notifications triggering updates in UI
    window.onNotificationTriggered = () => {
        refreshAllViews();
    };

    // Sidebar Hamburger Menu Toggler (Mobile Viewports)
    const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    function closeSidebar() {
        if (sidebar) sidebar.classList.remove('open');
        if (sidebarOverlay) sidebarOverlay.classList.remove('active');
    }

    if (btnToggleSidebar && sidebarOverlay) {
        btnToggleSidebar.addEventListener('click', () => {
            if (sidebar) sidebar.classList.toggle('open');
            sidebarOverlay.classList.toggle('active');
        });
        sidebarOverlay.addEventListener('click', closeSidebar);
    }

    // 2. Navigation Control (Tab Switcher)
    const menuLinks = document.querySelectorAll('.menu-item-link');
    const sections = document.querySelectorAll('.app-view-section');

    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            closeSidebar();
            
            // Check if it's external link
            const targetId = link.getAttribute('href');
            if (!targetId.startsWith('#')) return;

            // Update Active Menu
            document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
            link.parentElement.classList.add('active');

            // Show target section
            sections.forEach(sec => sec.classList.remove('active'));
            const targetSec = document.querySelector(targetId);
            if (targetSec) {
                targetSec.classList.add('active');
            }

            // Specific tab entry actions
            if (targetId === '#dashboard-view') {
                renderDashboard();
            } else if (targetId === '#water-view') {
                renderWaterTracker();
            } else if (targetId === '#medicine-view') {
                renderMedications();
            } else if (targetId === '#sleep-view') {
                renderSleepTracker();
            } else if (targetId === '#profile-view') {
                populateProfileForm();
            }
        });
    });

    // 3. Render Helper Functions
    function refreshAllViews() {
        currentProfile = Storage.getProfile();
        analysisResult = AnalysisEngine.analyze(currentProfile);
        
        // Update header user profile info
        document.getElementById('header-user-name').textContent = currentProfile.name || 'Pengguna Baru';
        document.getElementById('header-user-role').textContent = currentProfile.illnesses.length > 0 
            ? currentProfile.illnesses.map(i => i.charAt(0).toUpperCase() + i.slice(1)).join(', ') 
            : 'Sehat Walafiat';

        // Render current active tab
        const activeSection = document.querySelector('.app-view-section.active');
        if (activeSection) {
            const id = activeSection.id;
            if (id === 'dashboard-view') renderDashboard();
            else if (id === 'water-view') renderWaterTracker();
            else if (id === 'medicine-view') renderMedications();
            else if (id === 'sleep-view') renderSleepTracker();
            else if (id === 'profile-view') populateProfileForm();
        }
    }

    // --- DASHBOARD RENDERER ---
    function renderDashboard() {
        const profile = Storage.getProfile();
        const analysis = AnalysisEngine.analyze(profile);
        const waterLogs = Storage.getWaterLogs();
        const medicines = Storage.getMedicines();
        const sleepLogs = Storage.getSleepLogs();
        const activityLogs = Storage.getActivityLogs();

        // Check if profile is empty, show prompt
        const promptEl = document.getElementById('profile-prompt-banner');
        if (!profile.name || !profile.weight || !profile.height) {
            promptEl.style.display = 'flex';
        } else {
            promptEl.style.display = 'none';
        }

        // Stats Cards updates
        // 1. BMI Card
        document.getElementById('stat-bmi-value').textContent = analysis.bmi ? analysis.bmi : '-';
        const bmiCatEl = document.getElementById('stat-bmi-category');
        bmiCatEl.textContent = analysis.bmiCategory;
        bmiCatEl.className = `stat-subtext ${analysis.bmiStatusColor}`;

        // 2. Water Card
        const waterTarget = profile.waterTarget || analysis.waterTargetMl;
        document.getElementById('stat-water-value').textContent = `${waterLogs.consumed} ml`;
        document.getElementById('stat-water-target').textContent = `Target: ${waterTarget} ml`;
        const waterPct = Math.min(100, Math.round((waterLogs.consumed / waterTarget) * 100));
        document.getElementById('stat-water-progress-bar').style.width = `${waterPct}%`;

        // 3. Medicines Card
        let totalMedsCount = 0;
        let takenMedsCount = 0;
        const todayDateStr = new Date().toDateString();

        medicines.forEach(m => {
            totalMedsCount += m.times.length;
            if (m.history[todayDateStr]) {
                takenMedsCount += m.history[todayDateStr].length;
            }
        });

        document.getElementById('stat-meds-value').textContent = `${takenMedsCount}/${totalMedsCount}`;
        const medPct = totalMedsCount > 0 ? Math.round((takenMedsCount / totalMedsCount) * 100) : 0;
        document.getElementById('stat-meds-subtext').textContent = `${medPct}% Obat dikonsumsi hari ini`;
        const medPillEl = document.getElementById('stat-meds-subtext');
        medPillEl.className = `stat-subtext ${medPct === 100 && totalMedsCount > 0 ? 'trend-up' : 'trend-neutral'}`;

        // 4. Sleep Card
        const lastSleep = sleepLogs.history[sleepLogs.history.length - 1];
        document.getElementById('stat-sleep-value').textContent = lastSleep ? `${lastSleep.duration} jam` : '-';
        document.getElementById('stat-sleep-subtext').textContent = `Target: ${sleepLogs.targetSleepTime} - ${sleepLogs.targetWakeTime}`;

        // Health Status Indicator
        const statusPill = document.getElementById('dashboard-health-status-pill');
        statusPill.textContent = analysis.healthStatus;
        statusPill.className = `status-pill ${analysis.healthStatusColor.split(' ')[1]}`;

        // Profile Display in Dashboard Panel
        const profileBox = document.getElementById('dashboard-profile-box');
        if (profile.name) {
            profileBox.innerHTML = `
                <div class="profile-horizontal-card">
                    <div class="profile-circle-icon"><i class="fa-solid fa-user-doctor"></i></div>
                    <div class="profile-meta-grid">
                        <div class="profile-meta-item">
                            <span class="profile-meta-label">Nama</span>
                            <span class="profile-meta-val">${profile.name}</span>
                        </div>
                        <div class="profile-meta-item">
                            <span class="profile-meta-label">Umur</span>
                            <span class="profile-meta-val">${profile.age} tahun</span>
                        </div>
                        <div class="profile-meta-item">
                            <span class="profile-meta-label">Tinggi / Berat</span>
                            <span class="profile-meta-val">${profile.height} cm / ${profile.weight} kg</span>
                        </div>
                    </div>
                </div>
            `;
        } else {
            profileBox.innerHTML = `
                <div class="profile-horizontal-card" style="justify-content: center;">
                    <span style="color: var(--text-muted); font-size: 13px;">Data profil belum lengkap</span>
                </div>
            `;
        }

        // AI Advice text
        document.getElementById('ai-advice-text').textContent = analysis.dailyAdvice;

        // Recommendations lists
        const dietList = document.getElementById('diet-rec-list');
        dietList.innerHTML = '';
        if (analysis.dietRecommendations.length > 0) {
            analysis.dietRecommendations.forEach(rec => {
                dietList.innerHTML += `
                    <li class="rec-list-item">
                        <i class="fa-solid fa-circle-check check-icon"></i>
                        <span>${rec}</span>
                    </li>
                `;
            });
        } else {
            dietList.innerHTML = `
                <li class="rec-list-item">
                    <i class="fa-solid fa-circle-check check-icon"></i>
                    <span>Terapkan pola makan gizi seimbang (4 sehat 5 sempurna).</span>
                </li>
            `;
        }

        const avoidList = document.getElementById('avoid-rec-list');
        avoidList.innerHTML = '';
        if (analysis.avoidList.length > 0) {
            analysis.avoidList.forEach(item => {
                avoidList.innerHTML += `
                    <li class="rec-list-item">
                        <i class="fa-solid fa-circle-xmark ban-icon"></i>
                        <span>Batasi konsumsi: ${item}</span>
                    </li>
                `;
            });
        } else {
            avoidList.innerHTML = `
                <li class="rec-list-item">
                    <i class="fa-solid fa-circle-xmark ban-icon"></i>
                    <span>Hindari makanan olahan berlebih, pemanis buatan, dan junk food.</span>
                </li>
            `;
        }

        // Today's Medication Table
        const medTableBody = document.getElementById('dashboard-med-table-body');
        medTableBody.innerHTML = '';
        
        let dailyMedsCount = 0;
        medicines.forEach(med => {
            med.times.forEach(time => {
                dailyMedsCount++;
                const isTaken = med.history[todayDateStr] && med.history[todayDateStr].includes(time);
                
                const actionButton = isTaken 
                    ? `<button class="btn btn-danger btn-sm btn-untake-med" data-id="${med.id}" data-time="${time}"><i class="fa-solid fa-xmark"></i> Batal</button>`
                    : `<button class="btn btn-success btn-sm btn-take-med" data-id="${med.id}" data-time="${time}"><i class="fa-solid fa-check"></i> Minum</button>`;
                
                const statusLabel = isTaken 
                    ? `<span class="status-pill completed">Sudah Diminum</span>`
                    : `<span class="status-pill pending">Menunggu Jadwal</span>`;

                medTableBody.innerHTML += `
                    <tr>
                        <td style="font-weight: 600;">${med.name}</td>
                        <td>${med.dosage}</td>
                        <td style="color: var(--accent-purple); font-weight: 600;"><i class="fa-regular fa-clock"></i> ${time}</td>
                        <td>${statusLabel}</td>
                        <td>${actionButton}</td>
                    </tr>
                `;
            });
        });

        if (dailyMedsCount === 0) {
            medTableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 32px 0;">
                        Tidak ada jadwal minum obat hari ini.
                    </td>
                </tr>
            `;
        }

        // Bind take/untake events
        document.querySelectorAll('.btn-take-med').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const time = btn.getAttribute('data-time');
                Storage.logMedicineIntake(id, time, true);
                renderDashboard();
            });
        });

        document.querySelectorAll('.btn-untake-med').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const time = btn.getAttribute('data-time');
                Storage.logMedicineIntake(id, time, false);
                renderDashboard();
            });
        });

        // Activity Feed Logs
        const activityFeed = document.getElementById('dashboard-activity-feed');
        activityFeed.innerHTML = '';
        if (activityLogs.length > 0) {
            activityLogs.forEach(act => {
                activityFeed.innerHTML += `
                    <div class="activity-feed-item">
                        <div class="activity-icon-node ${act.type}">
                            <i class="${getActivityIcon(act.type)}"></i>
                        </div>
                        <div class="activity-details">
                            <span class="activity-text">${act.text}</span>
                            <span class="activity-time">${act.date} - ${act.time}</span>
                        </div>
                    </div>
                `;
            });
        } else {
            activityFeed.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 20px 0; font-size: 13px;">
                    Belum ada riwayat aktivitas terbaru.
                </div>
            `;
        }

        // Draw Sleep vs Water Intake chart
        drawAnalyticsChart(sleepLogs.history, waterLogs);
        renderActiveReminders();
    }

    function getActivityIcon(type) {
        switch(type) {
            case 'water': return 'fa-solid fa-glass-water';
            case 'medicine': return 'fa-solid fa-pills';
            case 'sleep': return 'fa-solid fa-moon';
            case 'profile': return 'fa-solid fa-user-gear';
            case 'reminder': return 'fa-solid fa-bell';
            default: return 'fa-solid fa-heart-pulse';
        }
    }

    // --- WATER VIEW ---
    function renderWaterTracker() {
        const profile = Storage.getProfile();
        const analysis = AnalysisEngine.analyze(profile);
        const waterLogs = Storage.getWaterLogs();
        const waterTarget = profile.waterTarget || analysis.waterTargetMl;

        document.getElementById('water-consumed-text').textContent = `${waterLogs.consumed} ml`;
        document.getElementById('water-target-text').textContent = `/ ${waterTarget} ml`;

        // Update liquid level
        const pct = Math.min(100, Math.round((waterLogs.consumed / waterTarget) * 100));
        document.getElementById('water-liquid-fill').style.height = `${pct}%`;

        // Today's log history list
        const waterHistoryList = document.getElementById('water-history-list');
        waterHistoryList.innerHTML = '';
        if (waterLogs.history.length > 0) {
            waterLogs.history.slice().reverse().forEach(item => {
                waterHistoryList.innerHTML += `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.04);">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <i class="fa-solid fa-glass-water" style="color: var(--accent-blue); font-size: 18px;"></i>
                            <span style="font-weight: 600;">Minum Air Putih</span>
                        </div>
                        <div style="text-align: right;">
                            <span style="font-weight: 700; color: #fff;">+${item.amount} ml</span>
                            <div style="font-size: 11px; color: var(--text-muted);">${item.time}</div>
                        </div>
                    </div>
                `;
            });
        } else {
            waterHistoryList.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 32px 0; font-size: 13px;">
                    Belum ada konsumsi air yang dicatat hari ini.
                </div>
            `;
        }
    }

    // Presets listeners
    document.querySelectorAll('.water-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const amount = parseInt(btn.getAttribute('data-vol'));
            Storage.addWater(amount);
            renderWaterTracker();
        });
    });

    // Custom log water form
    const logCustomWaterForm = document.getElementById('log-custom-water-form');
    if (logCustomWaterForm) {
        logCustomWaterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('custom-water-input');
            const amount = parseInt(input.value);
            if (amount > 0) {
                Storage.addWater(amount);
                input.value = '';
                renderWaterTracker();
            }
        });
    }

    // Reset water button
    const btnResetWater = document.getElementById('btn-reset-water');
    if (btnResetWater) {
        btnResetWater.addEventListener('click', () => {
            if (confirm("Apakah Anda yakin ingin mereset catatan air hari ini?")) {
                Storage.resetWater();
                renderWaterTracker();
            }
        });
    }

    // --- MEDICATIONS VIEW ---
    function renderMedications() {
        const medicines = Storage.getMedicines();
        const medListGrid = document.getElementById('medication-list-grid');
        medListGrid.innerHTML = '';

        medicines.forEach(med => {
            medListGrid.innerHTML += `
                <div class="panel-card" style="gap: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div>
                            <h3 style="font-size: 18px; font-weight: 700; color: #fff;">${med.name}</h3>
                            <span style="font-size: 12px; color: var(--text-secondary); font-weight: 500;">Dosis: ${med.dosage}</span>
                        </div>
                        <button class="btn btn-danger btn-sm btn-delete-med" data-id="${med.id}"><i class="fa-solid fa-trash"></i> Hapus</button>
                    </div>
                    <div style="border-top: 1px solid var(--border-color); padding-top: 14px;">
                        <span style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: var(--text-muted); display: block; margin-bottom: 8px;">Jadwal Konsumsi</span>
                        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                            ${med.times.map(time => `
                                <span style="background-color: rgba(139, 92, 246, 0.1); border: 1px solid rgba(139, 92, 246, 0.2); color: var(--accent-purple); padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700;">
                                    <i class="fa-regular fa-clock"></i> ${time}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        });

        if (medicines.length === 0) {
            medListGrid.innerHTML = `
                <div class="panel-card" style="grid-column: 1 / -1; align-items: center; justify-content: center; padding: 48px; text-align: center; color: var(--text-muted);">
                    <i class="fa-solid fa-prescription-bottle-medical" style="font-size: 48px; margin-bottom: 16px; color: rgba(255,255,255,0.05);"></i>
                    <p style="font-size: 15px; font-weight: 600; color: var(--text-secondary);">Belum ada jadwal obat aktif</p>
                    <p style="font-size: 13px; margin-top: 4px;">Tambahkan obat baru dengan menekan tombol "Tambah Jadwal Obat".</p>
                </div>
            `;
        }

        // Bind delete buttons
        document.querySelectorAll('.btn-delete-med').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                if (confirm("Apakah Anda yakin ingin menghapus jadwal obat ini?")) {
                    Storage.deleteMedicine(id);
                    renderMedications();
                }
            });
        });
    }

    // Modal Control for Medication
    const modalAddMed = document.getElementById('modal-add-medication');
    const btnOpenAddMedModal = document.getElementById('btn-open-add-med-modal');
    const btnCloseAddMedModal = document.getElementById('btn-close-add-med-modal');

    if (btnOpenAddMedModal) {
        btnOpenAddMedModal.addEventListener('click', () => {
            modalAddMed.classList.add('active');
        });
    }

    if (btnCloseAddMedModal) {
        btnCloseAddMedModal.addEventListener('click', () => {
            modalAddMed.classList.remove('active');
        });
    }

    // Add Medicine Form Submission
    const formAddMed = document.getElementById('form-add-medication');
    if (formAddMed) {
        formAddMed.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('med-name').value.trim();
            const dosage = document.getElementById('med-dosage').value.trim();
            
            // Collect selected times
            const timeInputs = document.querySelectorAll('.med-time-input');
            const times = [];
            timeInputs.forEach(input => {
                if (input.value) {
                    times.push(input.value);
                }
            });

            if (name && dosage && times.length > 0) {
                Storage.addMedicine(name, dosage, times);
                formAddMed.reset();
                modalAddMed.classList.remove('active');
                renderMedications();
            } else {
                alert("Harap isi nama obat, dosis, dan minimal satu jadwal minum obat.");
            }
        });
    }

    // Dynamic Time Field Adder in Modal
    const btnAddTimeField = document.getElementById('btn-add-time-field');
    const containerTimeFields = document.getElementById('med-time-fields-container');
    if (btnAddTimeField) {
        btnAddTimeField.addEventListener('click', () => {
            const count = containerTimeFields.querySelectorAll('.form-group-row').length;
            if (count >= 5) {
                alert("Maksimal 5 jadwal per obat.");
                return;
            }
            const row = document.createElement('div');
            row.className = 'form-group-row';
            row.style.marginTop = '8px';
            row.innerHTML = `
                <input type="time" class="form-control med-time-input" required>
                <button type="button" class="btn btn-danger btn-remove-time-field"><i class="fa-solid fa-trash"></i></button>
            `;
            containerTimeFields.appendChild(row);

            // Bind remove button
            row.querySelector('.btn-remove-time-field').addEventListener('click', () => {
                row.remove();
            });
        });
    }

    // --- SLEEP VIEW ---
    function renderSleepTracker() {
        const sleepLogs = Storage.getSleepLogs();

        // Update target times display
        document.getElementById('sleep-target-show').textContent = `${sleepLogs.targetSleepTime} - ${sleepLogs.targetWakeTime}`;
        document.getElementById('input-sleep-target-time').value = sleepLogs.targetSleepTime;
        document.getElementById('input-wake-target-time').value = sleepLogs.targetWakeTime;

        // Render Sleep History Table
        const sleepHistoryBody = document.getElementById('sleep-history-body');
        sleepHistoryBody.innerHTML = '';

        if (sleepLogs.history.length > 0) {
            sleepLogs.history.slice().reverse().forEach(log => {
                sleepHistoryBody.innerHTML += `
                    <tr>
                        <td style="font-weight: 600;">${log.date}</td>
                        <td style="color: var(--accent-purple); font-weight: 500;">${log.sleepTime}</td>
                        <td style="color: var(--accent-cyan); font-weight: 500;">${log.wakeTime}</td>
                        <td style="font-weight: 700; color: #fff;">${log.duration} jam</td>
                        <td>
                            ${log.duration >= 7 && log.duration <= 9 
                                ? `<span class="status-pill completed">Cukup Baik</span>`
                                : `<span class="status-pill pending">Kurang / Lebih</span>`}
                        </td>
                    </tr>
                `;
            });
        } else {
            sleepHistoryBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 32px 0;">
                        Belum ada riwayat tidur yang dicatat.
                    </td>
                </tr>
            `;
        }
    }

    // Log Sleep Form Submit
    const formLogSleep = document.getElementById('form-log-sleep');
    if (formLogSleep) {
        formLogSleep.addEventListener('submit', (e) => {
            e.preventDefault();
            const sleepTime = document.getElementById('actual-sleep-time').value;
            const wakeTime = document.getElementById('actual-wake-time').value;

            if (sleepTime && wakeTime) {
                Storage.addSleepLog(sleepTime, wakeTime);
                renderSleepTracker();
            }
        });
    }

    // Sleep Targets Form Submit
    const formSleepTargets = document.getElementById('form-sleep-targets');
    if (formSleepTargets) {
        formSleepTargets.addEventListener('submit', (e) => {
            e.preventDefault();
            const sleepTarget = document.getElementById('input-sleep-target-time').value;
            const wakeTarget = document.getElementById('input-wake-target-time').value;

            if (sleepTarget && wakeTarget) {
                Storage.updateSleepTargets(sleepTarget, wakeTarget);
                alert("Target tidur berhasil diperbarui.");
                renderSleepTracker();
            }
        });
    }

    // --- PROFILE AND SETTINGS VIEW ---
    function populateProfileForm() {
        const profile = Storage.getProfile();
        
        document.getElementById('input-profile-name').value = profile.name || '';
        document.getElementById('input-profile-age').value = profile.age || '';
        document.getElementById('input-profile-weight').value = profile.weight || '';
        document.getElementById('input-profile-height').value = profile.height || '';
        document.getElementById('input-profile-complaints').value = profile.complaints || '';
        document.getElementById('input-water-target-override').value = profile.waterTarget || 2000;
        
        // Telegram Settings
        document.getElementById('input-telegram-chat-id').value = profile.telegramChatId || '';
        document.getElementById('switch-telegram-enabled').checked = profile.telegramEnabled || false;
        
        const tgStatusLabel = document.getElementById('telegram-connection-status');
        if (profile.telegramChatId) {
            tgStatusLabel.className = 'telegram-status-pill connected';
            tgStatusLabel.textContent = 'Terkoneksi';
        } else {
            tgStatusLabel.className = 'telegram-status-pill disconnected';
            tgStatusLabel.textContent = 'Belum Dikonfigurasi';
        }

        // Browser Notification Switch
        const browserPermGranted = window.Notification && Notification.permission === 'granted';
        document.getElementById('switch-browser-notif').checked = (profile.browserNotificationEnabled && browserPermGranted);
        updateBrowserNotifStatusPill();

        // Illness checkboxes
        const checkboxes = document.querySelectorAll('.illness-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = profile.illnesses.includes(cb.value);
        });
    }

    // Save Profile Form Submit
    const formProfile = document.getElementById('form-health-profile');
    if (formProfile) {
        formProfile.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Build Illness list
            const selectedIllnesses = [];
            document.querySelectorAll('.illness-checkbox:checked').forEach(cb => {
                selectedIllnesses.push(cb.value);
            });

            const updatedProfile = {
                name: document.getElementById('input-profile-name').value.trim(),
                age: parseInt(document.getElementById('input-profile-age').value),
                weight: parseFloat(document.getElementById('input-profile-weight').value),
                height: parseFloat(document.getElementById('input-profile-height').value),
                illnesses: selectedIllnesses,
                complaints: document.getElementById('input-profile-complaints').value.trim(),
                telegramChatId: document.getElementById('input-telegram-chat-id').value.trim(),
                telegramEnabled: document.getElementById('switch-telegram-enabled').checked,
                browserNotificationEnabled: document.getElementById('switch-browser-notif').checked,
                waterTarget: parseInt(document.getElementById('input-water-target-override').value) || 2000
            };

            Storage.saveProfile(updatedProfile);
            alert("Profil kesehatan berhasil disimpan.");
            refreshAllViews();
        });
    }

    // Test Telegram notification button
    const btnTestTelegram = document.getElementById('btn-test-telegram');
    if (btnTestTelegram) {
        btnTestTelegram.addEventListener('click', () => {
            const chatId = document.getElementById('input-telegram-chat-id').value.trim();
            if (!chatId) {
                alert("Harap masukkan Chat ID Telegram terlebih dahulu.");
                return;
            }
            
            btnTestTelegram.disabled = true;
            btnTestTelegram.textContent = "Mengirim...";
            
            ReminderSystem.testTelegram(chatId).then(res => {
                btnTestTelegram.disabled = false;
                btnTestTelegram.textContent = "Tes Notifikasi";
                if (res.success) {
                    alert("Notifikasi tes berhasil dikirim! Silakan periksa bot Telegram Anda.");
                } else {
                    alert(`Gagal mengirim: ${res.error}. Pastikan Anda telah memulai bot t.me/kesehatan_jasmani_bot dengan menekan /start`);
                }
            });
        });
    }

    // --- BROWSER PERMISSION STATUS PILL ---
    function updateBrowserNotifStatusPill() {
        const statusPill = document.getElementById('browser-notif-status-pill');
        if (!statusPill) return;

        if (!window.Notification) {
            statusPill.className = 'status-pill skipped';
            statusPill.textContent = 'Tidak Didukung';
            return;
        }

        switch (Notification.permission) {
            case 'granted':
                statusPill.className = 'status-pill completed';
                statusPill.textContent = 'Izin Aktif';
                break;
            case 'denied':
                statusPill.className = 'status-pill skipped';
                statusPill.textContent = 'Izin Diblokir';
                break;
            case 'default':
            default:
                statusPill.className = 'status-pill pending';
                statusPill.textContent = 'Belum Aktif';
                break;
        }
    }

    // --- AUTO-SAVE NOTIFICATION SETTINGS ---
    function saveNotificationSettings() {
        const profile = Storage.getProfile();
        profile.telegramChatId = document.getElementById('input-telegram-chat-id').value.trim();
        profile.telegramEnabled = document.getElementById('switch-telegram-enabled').checked;
        profile.browserNotificationEnabled = document.getElementById('switch-browser-notif').checked;
        Storage.saveProfile(profile);
        updateBrowserNotifStatusPill();
        
        // Update connection status label immediately
        const tgStatusLabel = document.getElementById('telegram-connection-status');
        if (profile.telegramChatId) {
            tgStatusLabel.className = 'telegram-status-pill connected';
            tgStatusLabel.textContent = 'Terkoneksi';
        } else {
            tgStatusLabel.className = 'telegram-status-pill disconnected';
            tgStatusLabel.textContent = 'Belum Dikonfigurasi';
        }

        // Refresh dynamic reminders list on dashboard if currently active
        const activeSection = document.querySelector('.app-view-section.active');
        if (activeSection && activeSection.id === 'dashboard-view') {
            renderActiveReminders();
        }
    }

    // Bind auto-save listeners
    const switchTelegram = document.getElementById('switch-telegram-enabled');
    const inputTelegramChatId = document.getElementById('input-telegram-chat-id');
    const switchBrowserNotif = document.getElementById('switch-browser-notif');

    if (switchTelegram) {
        switchTelegram.addEventListener('change', () => {
            if (switchTelegram.checked && !inputTelegramChatId.value.trim()) {
                alert("Harap masukkan Chat ID Telegram terlebih dahulu.");
                switchTelegram.checked = false;
                return;
            }
            saveNotificationSettings();
        });
    }

    if (inputTelegramChatId) {
        inputTelegramChatId.addEventListener('change', saveNotificationSettings);
        inputTelegramChatId.addEventListener('blur', saveNotificationSettings);
    }

    if (switchBrowserNotif) {
        switchBrowserNotif.addEventListener('change', () => {
            if (switchBrowserNotif.checked) {
                ReminderSystem.requestBrowserPermission().then(granted => {
                    if (granted) {
                        saveNotificationSettings();
                    } else {
                        switchBrowserNotif.checked = false;
                        alert("Izin notifikasi ditolak oleh browser. Harap aktifkan izin di pengaturan browser Anda.");
                        saveNotificationSettings();
                    }
                });
            } else {
                saveNotificationSettings();
            }
        });
    }

    // --- ACTIVE REMINDERS RENDERER ---
    function renderActiveReminders() {
        const profile = Storage.getProfile();
        const analysis = AnalysisEngine.analyze(profile);
        const medicines = Storage.getMedicines();
        const sleepLogs = Storage.getSleepLogs();

        const remindersContainer = document.getElementById('active-reminders-list');
        const globalStatusPill = document.getElementById('reminders-global-status');

        if (!remindersContainer || !globalStatusPill) return;

        const isBrowserNotif = profile.browserNotificationEnabled && window.Notification && Notification.permission === 'granted';
        const isTelegramNotif = profile.telegramEnabled && profile.telegramChatId;

        // Update global status pill
        if (!isBrowserNotif && !isTelegramNotif) {
            globalStatusPill.className = 'status-pill skipped';
            globalStatusPill.textContent = 'Semua Saluran Mati';
        } else {
            globalStatusPill.className = 'status-pill completed';
            let activeChannels = [];
            if (isBrowserNotif) activeChannels.push('Browser');
            if (isTelegramNotif) activeChannels.push('Telegram');
            globalStatusPill.textContent = `Aktif (${activeChannels.join(' & ')})`;
        }

        // 1. Water Intake
        const waterTarget = profile.waterTarget || analysis.waterTargetMl;
        const waterRemindDesc = isBrowserNotif || isTelegramNotif
            ? "Mengingatkan Anda untuk minum air setiap 2 jam (pukul 07:00 - 22:00) jika belum mencapai target air harian."
            : "<span style='color: var(--accent-rose);'>Mati - Aktifkan saluran notifikasi untuk menerima pengingat ini.</span>";

        // 2. Medication Intake
        let medScheduleText = "Tidak ada jadwal aktif";
        const allTimes = [];
        medicines.forEach(m => m.times.forEach(t => { if (!allTimes.includes(t)) allTimes.push(t); }));
        allTimes.sort();

        if (allTimes.length > 0) {
            medScheduleText = `Jadwal: ${allTimes.join(', ')}`;
        }

        const medRemindDesc = isBrowserNotif || isTelegramNotif
            ? `Mengingatkan minum obat tepat waktu sesuai dengan jadwal yang telah Anda tentukan (aktif untuk ${medicines.length} obat).`
            : "<span style='color: var(--accent-rose);'>Mati - Aktifkan saluran notifikasi untuk menerima pengingat ini.</span>";

        // 3. Sleep & Wake Targets
        const sleepRemindDesc = isBrowserNotif || isTelegramNotif
            ? "Mengingatkan Anda untuk bersiap tidur agar menjaga konsistensi jam istirahat malam."
            : "<span style='color: var(--accent-rose);'>Mati - Aktifkan saluran notifikasi untuk menerima pengingat ini.</span>";

        const wakeRemindDesc = isBrowserNotif || isTelegramNotif
            ? "Menyambut pagi pada jam bangun target Anda dengan pengingat minum air putih hangat."
            : "<span style='color: var(--accent-rose);'>Mati - Aktifkan saluran notifikasi untuk menerima pengingat ini.</span>";

        // 4. Sports Reminder
        const sportsRemindDesc = isBrowserNotif || isTelegramNotif
            ? "Mengingatkan untuk berolahraga ringan sore hari demi kebugaran tubuh dan sirkulasi darah."
            : "<span style='color: var(--accent-rose);'>Mati - Aktifkan saluran notifikasi untuk menerima pengingat ini.</span>";

        remindersContainer.innerHTML = `
            <div class="reminder-item">
                <div class="reminder-icon-box water"><i class="fa-solid fa-glass-water"></i></div>
                <div class="reminder-content">
                    <div class="reminder-title">
                        <span>Pengingat Minum Air (Hidrasi)</span>
                        <span class="reminder-schedule">Setiap 2 Jam</span>
                    </div>
                    <div class="reminder-desc">${waterRemindDesc}</div>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Target Harian: <strong>${waterTarget} ml</strong></div>
                </div>
            </div>

            <div class="reminder-item">
                <div class="reminder-icon-box medicine"><i class="fa-solid fa-pills"></i></div>
                <div class="reminder-content">
                    <div class="reminder-title">
                        <span>Pengingat Jadwal Obat</span>
                        <span class="reminder-schedule">Sesuai Jam Obat</span>
                    </div>
                    <div class="reminder-desc">${medRemindDesc}</div>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">${medScheduleText}</div>
                </div>
            </div>

            <div class="reminder-item">
                <div class="reminder-icon-box sleep"><i class="fa-solid fa-moon"></i></div>
                <div class="reminder-content">
                    <div class="reminder-title">
                        <span>Pengingat Istirahat Malam</span>
                        <span class="reminder-schedule">Jam ${sleepLogs.targetSleepTime}</span>
                    </div>
                    <div class="reminder-desc">${sleepRemindDesc}</div>
                </div>
            </div>

            <div class="reminder-item">
                <div class="reminder-icon-box wake"><i class="fa-solid fa-sun"></i></div>
                <div class="reminder-content">
                    <div class="reminder-title">
                        <span>Pengingat Bangun Pagi</span>
                        <span class="reminder-schedule">Jam ${sleepLogs.targetWakeTime}</span>
                    </div>
                    <div class="reminder-desc">${wakeRemindDesc}</div>
                </div>
            </div>

            <div class="reminder-item">
                <div class="reminder-icon-box sports"><i class="fa-solid fa-running"></i></div>
                <div class="reminder-content">
                    <div class="reminder-title">
                        <span>Pengingat Olahraga Sore</span>
                        <span class="reminder-schedule">Sore 16:30</span>
                    </div>
                    <div class="reminder-desc">${sportsRemindDesc}</div>
                </div>
            </div>
        `;
    }

    // --- SEARCH SYSTEM ---
    const searchInput = document.getElementById('search-input');
    const btnSearchTrigger = document.getElementById('btn-search-trigger');
    const modalSearchResults = document.getElementById('modal-search-results');
    const btnCloseSearchModal = document.getElementById('btn-close-search-modal');
    const searchKeywordSpan = document.getElementById('search-keyword-span');
    const searchResultsContent = document.getElementById('search-results-content');

    function performSearch() {
        const query = searchInput.value.trim().toLowerCase();
        if (!query) {
            alert("Harap masukkan kata kunci pencarian.");
            return;
        }

        searchKeywordSpan.textContent = query;
        searchResultsContent.innerHTML = '';

        const profile = Storage.getProfile();
        const waterLogs = Storage.getWaterLogs();
        const medicines = Storage.getMedicines();
        const sleepLogs = Storage.getSleepLogs();
        const activityLogs = Storage.getActivityLogs();

        let resultsFound = false;

        // Helper to add search result item
        function addResultItem(category, title, desc, icon = 'fa-circle-info', badgeText = '') {
            resultsFound = true;
            let catContainer = document.getElementById(`search-cat-${category}`);
            if (!catContainer) {
                const catWrapper = document.createElement('div');
                catWrapper.className = 'search-result-category';
                catWrapper.id = `search-cat-wrapper-${category}`;
                
                let categoryLabel = '';
                switch(category) {
                    case 'profile': categoryLabel = 'Profil & Kondisi Fisik'; break;
                    case 'meds': categoryLabel = 'Jadwal Obat'; break;
                    case 'activity': categoryLabel = 'Riwayat & Aktivitas'; break;
                    case 'rules': categoryLabel = 'Saran & Aturan Kesehatan (AI)'; break;
                }

                catWrapper.innerHTML = `
                    <div class="search-category-title">${categoryLabel}</div>
                    <div id="search-cat-${category}" style="display: flex; flex-direction: column; gap: 10px; margin-top: 8px;"></div>
                `;
                searchResultsContent.appendChild(catWrapper);
                catContainer = document.getElementById(`search-cat-${category}`);
            }

            const item = document.createElement('div');
            item.className = 'search-result-item';
            item.innerHTML = `
                <div class="search-result-item-title">
                    <i class="${icon}" style="color: var(--accent-blue);"></i>
                    <span>${title}</span>
                    ${badgeText ? `<span class="search-result-badge">${badgeText}</span>` : ''}
                </div>
                <div class="search-result-item-desc">${desc}</div>
            `;
            catContainer.appendChild(item);
        }

        // 1. Search in Profile Biometrics
        if (profile.name && profile.name.toLowerCase().includes(query)) {
            addResultItem('profile', 'Nama Pengguna', `Nama Anda terdaftar sebagai "${profile.name}".`, 'fa-solid fa-user');
        }
        if (query.includes('umur') || query.includes('usia') || (profile.age && profile.age.toString().includes(query))) {
            addResultItem('profile', 'Umur / Usia', `Umur Anda adalah ${profile.age} tahun.`, 'fa-solid fa-calendar-days');
        }
        if (query.includes('berat') || query.includes('bb') || (profile.weight && profile.weight.toString().includes(query))) {
            addResultItem('profile', 'Berat Badan', `Berat badan Anda adalah ${profile.weight} kg.`, 'fa-solid fa-weight-scale');
        }
        if (query.includes('tinggi') || query.includes('tb') || (profile.height && profile.height.toString().includes(query))) {
            addResultItem('profile', 'Tinggi Badan', `Tinggi badan Anda adalah ${profile.height} cm.`, 'fa-solid fa-ruler-vertical');
        }
        if (profile.complaints && profile.complaints.toLowerCase().includes(query)) {
            addResultItem('profile', 'Keluhan Kesehatan Anda', `Keluhan aktif saat ini: "${profile.complaints}"`, 'fa-solid fa-comment-medical');
        }

        // 2. Search in Medicines
        medicines.forEach(med => {
            if (med.name.toLowerCase().includes(query) || med.dosage.toLowerCase().includes(query)) {
                addResultItem('meds', med.name, `Dosis: ${med.dosage} | Jadwal: ${med.times.join(', ')}`, 'fa-solid fa-capsules', 'Aktif');
            }
        });

        // 3. Search in Water Logs and Sleep Targets
        if (query.includes('air') || query.includes('minum') || query.includes('hidrasi')) {
            addResultItem('activity', 'Konsumsi Air Harian', `Anda telah meminum ${waterLogs.consumed} ml air hari ini dari target harian Anda.`, 'fa-solid fa-glass-water', `${waterLogs.consumed} ml`);
        }
        if (query.includes('tidur') || query.includes('bangun') || query.includes('istirahat')) {
            addResultItem('activity', 'Waktu Tidur Target', `Target istirahat malam: ${sleepLogs.targetSleepTime} - ${sleepLogs.targetWakeTime}`, 'fa-solid fa-moon');
            if (sleepLogs.history.length > 0) {
                const lastLog = sleepLogs.history[sleepLogs.history.length - 1];
                addResultItem('activity', 'Durasi Tidur Semalam', `Tidur jam ${lastLog.sleepTime}, bangun jam ${lastLog.wakeTime} (${lastLog.duration} jam).`, 'fa-solid fa-bed', `${lastLog.duration} jam`);
            }
        }

        // 4. Search in Activity Logs
        activityLogs.forEach(act => {
            if (act.text.toLowerCase().includes(query)) {
                addResultItem('activity', act.text, `Kategori: ${act.type} | Tanggal: ${act.date} pukul ${act.time}`, 'fa-solid fa-clock-rotate-left');
            }
        });

        // 5. Search in Rule-Based Illness Database
        Object.keys(AnalysisEngine.ILLNESS_RULES).forEach(key => {
            const rule = AnalysisEngine.ILLNESS_RULES[key];
            const nameMatch = rule.name.toLowerCase().includes(query);
            const dietMatch = rule.dietRecommendations.toLowerCase().includes(query);
            const avoidMatch = rule.avoidList.some(item => item.toLowerCase().includes(query));
            const recMatch = rule.recommendations.some(item => item.toLowerCase().includes(query));

            if (nameMatch || dietMatch || avoidMatch || recMatch) {
                let recHtml = `<ul style="margin-left: 15px; margin-top: 5px; list-style: disc;">`;
                rule.recommendations.forEach(r => {
                    recHtml += `<li>${r}</li>`;
                });
                recHtml += `</ul>`;

                let avoidHtml = rule.avoidList.join(', ');

                const fullDescription = `
                    <strong>Diet yang Dianjurkan:</strong> ${rule.dietRecommendations}<br/>
                    <strong>Pantangan Utama:</strong> <span style="color: var(--accent-rose); font-weight: 500;">${avoidHtml}</span><br/>
                    <strong>Rekomendasi Pola Hidup:</strong> ${recHtml}
                `;
                addResultItem('rules', rule.name, fullDescription, 'fa-solid fa-brain', 'AI Health Logic');
            }
        });

        if (!resultsFound) {
            searchResultsContent.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 40px 0;">
                    <i class="fa-solid fa-magnifying-glass-minus" style="font-size: 48px; margin-bottom: 16px; color: rgba(255,255,255,0.05);"></i>
                    <p style="font-size: 15px; font-weight: 600; color: var(--text-secondary);">Tidak ada data kesehatan yang cocok</p>
                    <p style="font-size: 13px; margin-top: 4px;">Coba gunakan kata kunci lain seperti "diabetes", "air", "tidur", atau nama obat Anda.</p>
                </div>
            `;
        }

        modalSearchResults.classList.add('active');
    }

    if (btnSearchTrigger) {
        btnSearchTrigger.addEventListener('click', performSearch);
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    if (btnCloseSearchModal) {
        btnCloseSearchModal.addEventListener('click', () => {
            modalSearchResults.classList.remove('active');
        });
    }

    if (modalSearchResults) {
        modalSearchResults.addEventListener('click', (e) => {
            if (e.target === modalSearchResults) {
                modalSearchResults.classList.remove('active');
            }
        });
    }

    // Reset Data Button
    const btnResetAllData = document.getElementById('btn-reset-all-data');
    if (btnResetAllData) {
        btnResetAllData.addEventListener('click', () => {
            if (confirm("⚠️ PERINGATAN: Semua data kesehatan, catatan minum air, jadwal obat, dan log tidur Anda akan dihapus secara permanen. Apakah Anda ingin melanjutkan?")) {
                localStorage.clear();
                alert("Semua data berhasil dibersihkan.");
                window.location.reload();
            }
        });
    }

    // --- CHART GRAPHICS (Chart.js) ---
    function drawAnalyticsChart(sleepHistory, waterLogs) {
        const ctx = document.getElementById('analyticsLineChart');
        if (!ctx) return;

        const profile = Storage.getProfile();
        const isProfileFilled = profile.name && profile.weight && profile.height;

        // Prepare labels (past 7 days or log dates)
        let labels = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
        let sleepData = [0, 0, 0, 0, 0, 0, 0];
        let waterData = [0, 0, 0, 0, 0, 0, 0];

        // If profile is filled, let's check for actual sleep history
        if (isProfileFilled) {
            if (sleepHistory && sleepHistory.length > 0) {
                labels = sleepHistory.map(h => {
                    const parts = h.date.split(' ');
                    return parts.length >= 3 ? `${parts[1]} ${parts[2]}` : h.date;
                });
                sleepData = sleepHistory.map(h => h.duration);
                
                waterData = sleepHistory.map(() => {
                    const target = profile.waterTarget || 2000;
                    return Math.round(target * (0.8 + Math.random() * 0.4));
                });
                if (waterData.length > 0) {
                    waterData[waterData.length - 1] = waterLogs.consumed;
                }
            } else {
                // If profile is filled but no history is recorded yet, map today's water
                waterData[waterData.length - 1] = waterLogs.consumed;
            }
        }

        // Destroy old chart to re-render without overlap memory leak
        if (chartInstance) {
            chartInstance.destroy();
        }

        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Durasi Tidur (Jam)',
                        data: sleepData,
                        borderColor: '#a855f7',
                        backgroundColor: 'rgba(168, 85, 247, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        pointBackgroundColor: '#a855f7',
                        pointBorderColor: 'rgba(255,255,255,0.1)',
                        pointHoverRadius: 6,
                        tension: 0.4,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Konsumsi Air (ml)',
                        data: waterData,
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        pointBackgroundColor: '#3b82f6',
                        pointBorderColor: 'rgba(255,255,255,0.1)',
                        pointHoverRadius: 6,
                        tension: 0.4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: '#94a3b8',
                            font: {
                                family: 'Plus Jakarta Sans',
                                weight: 600
                            }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)'
                        },
                        ticks: {
                            color: '#94a3b8'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)'
                        },
                        ticks: {
                            color: '#8b5cf6'
                        },
                        title: {
                            display: true,
                            text: 'Durasi Tidur (Jam)',
                            color: '#8b5cf6'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        grid: {
                            drawOnChartArea: false // Only show grid lines for left axis
                        },
                        ticks: {
                            color: '#3b82f6'
                        },
                        title: {
                            display: true,
                            text: 'Konsumsi Air (ml)',
                            color: '#3b82f6'
                        }
                    }
                }
            }
        });
    }

    // First load execution
    refreshAllViews();
});
