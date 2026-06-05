// Rule-Based Health Analysis Engine for Health Reminder AI Logic

const AnalysisEngine = {
    // Standard Rule Tables
    ILLNESS_RULES: {
        diabetes: {
            name: "Diabetes",
            recommendations: [
                "Kurangi konsumsi karbohidrat olahan dan gula tambahan.",
                "Perbanyak konsumsi sayuran hijau, serat, dan protein tanpa lemak.",
                "Minum air putih yang cukup (minimal 2-3 liter per hari).",
                "Lakukan olahraga kardio rutin (jalan cepat, bersepeda) minimal 30 menit sehari.",
                "Pantau kadar gula darah secara berkala dan catat perkembangannya."
            ],
            dietRecommendations: "Fokus pada makanan rendah indeks glikemik seperti nasi merah, gandum, oatmeal, sayuran hijau, buah berkulit tipis (seperti apel), ikan, dan tahu/tempe.",
            avoidList: ["Minuman manis/kemasan", "Nasi putih berlebih", "Tepung terigu", "Gorengan", "Kue manis"]
        },
        hipertensi: {
            name: "Hipertensi (Tekanan Darah Tinggi)",
            recommendations: [
                "Kurangi konsumsi natrium/garam dapur (maksimal 1 sendok teh per hari).",
                "Hindari stres berlebihan dengan latihan pernapasan, meditasi, atau yoga.",
                "Istirahat dan tidur yang cukup (7-8 jam per malam).",
                "Rutin berolahraga intensitas sedang secara konsisten.",
                "Batasi konsumsi kafein dan hindari asap rokok."
            ],
            dietRecommendations: "Pola makan DASH (Dietary Approaches to Stop Hypertension) - kaya buah-buahan, sayuran, susu rendah lemak, biji-bijian, ikan, dan kacang-kacangan.",
            avoidList: ["Makanan kaleng/instan", "Daging olahan (sosis, ham)", "Makanan asin/kripik asin", "Margarin", "Junk food"]
        },
        'asam lambung': {
            name: "Asam Lambung (GERD)",
            recommendations: [
                "Hindari makanan pedas, terlalu asam, dan sangat berminyak.",
                "Jangan terlambat makan! Terapkan prinsip makan dengan porsi kecil tapi sering (5-6 kali sehari).",
                "Kurangi minuman berkafein (kopi, teh pekat), soda, dan minuman cokelat.",
                "Tidur dengan posisi kepala lebih tinggi (15-20 cm) dan jangan langsung berbaring dalam 2-3 jam setelah makan.",
                "Kelola stres psikis karena stres dapat merangsang sekresi asam lambung."
            ],
            dietRecommendations: "Konsumsi bubur oatmeal, pisang, melon, brokoli, kembang kol, jahe hangat, kentang rebus, dan dada ayam tanpa kulit.",
            avoidList: ["Cabai & sambal", "Buah sitrus (jeruk nipis, lemon)", "Kopi & teh pekat", "Cokelat", "Makanan digoreng deep-fry"]
        },
        anemia: {
            name: "Anemia",
            recommendations: [
                "Perbanyak konsumsi makanan kaya zat besi untuk meningkatkan produksi hemoglobin.",
                "Konsumsi vitamin C bersamaan dengan makanan kaya zat besi untuk memaksimalkan penyerapan.",
                "Hindari minum teh atau kopi langsung setelah makan karena mengandung zat penghambat zat besi (tanin/kafein).",
                "Jaga pola istirahat agar tubuh memiliki waktu memproduksi sel darah merah baru.",
                "Konsumsi suplemen penambah darah jika dianjurkan oleh dokter."
            ],
            dietRecommendations: "Makanan kaya zat besi heme (daging merah, hati sapi, kerang, kuning telur) dan zat besi non-heme (bayam, brokoli, kacang merah, tempe), serta buah kaya vitamin C (jeruk, jambu biji, stroberi).",
            avoidList: ["Minum teh pekat setelah makan", "Minum kopi setelah makan", "Konsumsi kalsium berlebihan bersamaan dengan zat besi"]
        }
    },

    COMPLAINT_RULES: [
        {
            keywords: ["pusing", "sakit kepala", "nyeri kepala"],
            advice: "Pusing dapat disebabkan dehidrasi, kurang tidur, atau fluktuasi tekanan darah. Cobalah minum segelas air hangat, istirahat di ruangan gelap, dan hindari layar gadget sementara waktu."
        },
        {
            keywords: ["lemas", "lesu", "letih", "capek", "lelah"],
            advice: "Badan terasa lemas bisa menjadi tanda kekurangan energi, kurang tidur, atau anemia. Pastikan Anda makan teratur dengan gizi seimbang, cukupi kebutuhan cairan, dan tidur berkualitas selama 7-8 jam."
        },
        {
            keywords: ["mual", "muntah", "kembung", "begah"],
            advice: "Gangguan pencernaan ini bisa diredakan dengan minum air jahe hangat, makan biskuit cracker tawar kering, dan makan dengan porsi kecil tapi sering. Hindari makanan berminyak dan bersantan."
        },
        {
            keywords: ["pegal", "nyeri otot", "linu"],
            advice: "Pegal-pegal biasanya disebabkan oleh ketegangan otot atau kurangnya peregangan. Lakukan peregangan ringan secara berkala, mandi air hangat untuk relaksasi otot, dan pastikan tidur di kasur yang ergonomis."
        },
        {
            keywords: ["sesak", "dada sesak", "napas pendek"],
            advice: "Sesak napas ringan bisa dipicu oleh kecemasan, asam lambung naik, atau kelelahan. Duduklah dengan posisi tegak, longgarkan pakaian, dan lakukan teknik pernapasan lambat. Hubungi medis jika memburuk."
        }
    ],

    // Simple Decision Tree Analysis based on Weight, Height, Age, and Illnesses
    analyze(profile) {
        const result = {
            bmi: null,
            bmiCategory: 'Belum dihitung',
            bmiStatusColor: 'text-gray-400',
            healthScore: 100,
            healthStatus: 'Baik',
            healthStatusColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
            recommendations: [],
            dietRecommendations: [],
            avoidList: [],
            dailyAdvice: '',
            waterTargetMl: 2000
        };

        if (!profile.weight || !profile.height) {
            result.dailyAdvice = "Silakan lengkapi data berat badan dan tinggi badan Anda di tab Profil untuk mendapatkan analisis kesehatan lengkap.";
            return result;
        }

        // 1. Calculate BMI
        const weightKg = parseFloat(profile.weight);
        const heightM = parseFloat(profile.height) / 100;
        const bmi = parseFloat((weightKg / (heightM * heightM)).toFixed(1));
        result.bmi = bmi;

        // BMI Decision Node
        if (bmi < 18.5) {
            result.bmiCategory = 'Berat Badan Kurang (Underweight)';
            result.bmiStatusColor = 'text-sky-400';
            result.healthScore -= 10;
            result.recommendations.push("Tingkatkan asupan kalori sehat dari karbohidrat kompleks, protein, dan lemak sehat.");
            result.recommendations.push("Lakukan olahraga ketahanan (strength training) untuk meningkatkan massa otot, hindari kardio berlebih.");
            result.dietRecommendations.push("Konsumsi makanan padat nutrisi seperti alpukat, kacang-kacangan, telur, susu, keju, dan olahan daging rendah lemak.");
        } else if (bmi >= 18.5 && bmi < 25) {
            result.bmiCategory = 'Normal (Ideal)';
            result.bmiStatusColor = 'text-emerald-400';
            result.recommendations.push("Pertahankan pola makan bergizi seimbang dan rutinitas aktivitas fisik harian Anda.");
            result.recommendations.push("Cukupi hidrasi harian dan pastikan tidur berkualitas.");
        } else if (bmi >= 25 && bmi < 30) {
            result.bmiCategory = 'Berat Badan Berlebih (Overweight)';
            result.bmiStatusColor = 'text-amber-400';
            result.healthScore -= 15;
            result.recommendations.push("Kurangi asupan kalori harian sekitar 300-500 kalori dengan mengurangi porsi karbohidrat dan lemak jenuh.");
            result.recommendations.push("Tingkatkan aktivitas fisik hingga minimal 150 menit per minggu (misal: jalan cepat 30 menit sehari).");
            result.dietRecommendations.push("Perbanyak makan sayur, buah, protein nabati, ikan panggang, dan batasi penggunaan minyak goreng.");
        } else {
            result.bmiCategory = 'Obesitas (Obese)';
            result.bmiStatusColor = 'text-rose-400';
            result.healthScore -= 30;
            result.recommendations.push("Sangat disarankan berkonsultasi dengan ahli gizi/dokter untuk program penurunan berat badan terarah.");
            result.recommendations.push("Kurangi konsumsi gula pasir secara drastis dan kurangi porsi karbohidrat sederhana.");
            result.recommendations.push("Lakukan aktivitas fisik intensitas rendah-sedang (seperti berenang atau jalan santai) untuk menjaga sendi.");
            result.dietRecommendations.push("Fokus utama pada sayuran tinggi serat, buah rendah gula, putih telur, dada ayam tanpa kulit, dan air putih.");
        }

        // 2. Water Target Rule based on Body Weight (35ml water per 1kg body weight as general rule)
        const calculatedWaterTarget = Math.round(weightKg * 35);
        // Cap water target between 1500ml and 3500ml
        result.waterTargetMl = Math.max(1500, Math.min(3500, calculatedWaterTarget));

        // 3. Process Illnesses
        if (profile.illnesses && profile.illnesses.length > 0) {
            profile.illnesses.forEach(illness => {
                const lowerIllness = illness.toLowerCase().trim();
                const rule = this.ILLNESS_RULES[lowerIllness];
                if (rule) {
                    result.healthScore -= 20; // Each major illness decreases initial score for caution indicators
                    
                    // Add recommendations
                    rule.recommendations.forEach(rec => {
                        if (!result.recommendations.includes(rec)) {
                            result.recommendations.push(rec);
                        }
                    });

                    // Add diet tips
                    if (rule.dietRecommendations && !result.dietRecommendations.includes(rule.dietRecommendations)) {
                        result.dietRecommendations.push(rule.dietRecommendations);
                    }

                    // Add items to avoid
                    rule.avoidList.forEach(item => {
                        if (!result.avoidList.includes(item)) {
                            result.avoidList.push(item);
                        }
                    });
                }
            });
        }

        // 4. Process Complaints
        let complaintAdviceList = [];
        if (profile.complaints) {
            const complaintsLower = profile.complaints.toLowerCase();
            this.COMPLAINT_RULES.forEach(rule => {
                const matches = rule.keywords.some(keyword => complaintsLower.includes(keyword));
                if (matches) {
                    complaintAdviceList.push(rule.advice);
                    result.healthScore -= 5; // Complaints deduct minor score to trigger attention state
                }
            });
        }

        // 5. Final Health Status Evaluation based on Score
        result.healthScore = Math.max(10, Math.min(100, result.healthScore));
        if (result.healthScore >= 90) {
            result.healthStatus = 'Sangat Sehat';
            result.healthStatusColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
        } else if (result.healthScore >= 70) {
            result.healthStatus = 'Kondisi Cukup Baik';
            result.healthStatusColor = 'bg-sky-500/20 text-sky-400 border-sky-500/30';
        } else if (result.healthScore >= 50) {
            result.healthStatus = 'Butuh Perhatian';
            result.healthStatusColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
        } else {
            result.healthStatus = 'Risiko Tinggi';
            result.healthStatusColor = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
        }

        // 6. Generate Daily Summary Advice
        let dailyAdvice = `Halo ${profile.name || 'Pengguna'}! Berdasarkan umur ${profile.age || '-'} tahun dan analisis kami: `;
        if (result.bmiCategory.includes('Ideal')) {
            dailyAdvice += "Berat badan Anda berada dalam rentang ideal. Pertahankan dengan konsumsi air harian sekitar " + result.waterTargetMl + " ml.";
        } else {
            dailyAdvice += `Indeks Massa Tubuh Anda masuk kategori ${result.bmiCategory}. `;
        }

        if (profile.illnesses && profile.illnesses.length > 0) {
            dailyAdvice += ` Mengingat riwayat penyakit (${profile.illnesses.join(', ')}), harap batasi makanan pemicu seperti: ${result.avoidList.slice(0, 4).join(', ')}.`;
        }

        if (complaintAdviceList.length > 0) {
            dailyAdvice += ` Mengenai keluhan Anda: ${complaintAdviceList[0]}`;
        } else if (result.healthScore >= 90) {
            dailyAdvice += " Tubuh Anda dalam keadaan prima hari ini! Tetap beraktivitas fisik dan jaga pola tidur.";
        }

        result.dailyAdvice = dailyAdvice;

        return result;
    }
};

window.AnalysisEngine = AnalysisEngine;
