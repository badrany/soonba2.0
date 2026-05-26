  // ========== بيانات المشرف ==========
        const ADMIN_CREDENTIALS = {
            name: 'شيماء سعيد',
            phone: '01010658574',
            email: 'shams@by.com',
            password: '111000'
        };

        let isAdmin = false;

        // ========== قاعدة البيانات ==========
        const TOTAL_IDS = 100;
        const BASE_PREFIX = '20240524';

        function generateAllIds() {
            const ids = [];
            for (let i = 0; i < TOTAL_IDS; i++) {
                const seq = String(i + 1).padStart(6, '0');
                const check = String((i * 7 + 13) % 100).padStart(2, '0');
                ids.push(BASE_PREFIX + seq + check);
            }
            return ids;
        }

        const ALL_IDS = generateAllIds();

        function generateSinglePassword(id) {
            let hash = 0;
            const str = id + '-MAIN-KEY-2024';
            for (let i = 0; i < str.length; i++) {
                const char = str.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash |= 0;
            }
            let result = Math.abs(hash).toString(36).toUpperCase();
            while (result.length < 8) result += 'X';
            return result.substring(0, 8);
        }

        const ID_PASSWORD_MAP = {};
        ALL_IDS.forEach(id => {
            ID_PASSWORD_MAP[id] = generateSinglePassword(id);
        });

        // أسماء معرفة للمعرفات
        let ID_NAMES = JSON.parse(localStorage.getItem('idNames') || '{}');

        // كلمات السر المستخدمة
        let USED_PASSWORDS = JSON.parse(localStorage.getItem('usedPasswordsData') || '{}');

        function saveUsedPasswords() {
            localStorage.setItem('usedPasswordsData', JSON.stringify(USED_PASSWORDS));
        }

        function saveIdNames() {
            localStorage.setItem('idNames', JSON.stringify(ID_NAMES));
        }

        // ========== البيانات القابلة للتعديل ==========
        let EPISODES = JSON.parse(localStorage.getItem('episodesData') || JSON.stringify([
            { id: 1, date: '2024-06-15', title: 'أساسيات اللغة العربية', teacher: 'أ. سارة أحمد', type: 'free', zoomLink: 'https://zoom.us/j/12345678901' },
            { id: 2, date: '2024-06-18', title: 'الرياضيات المتقدمة', teacher: 'أ. محمد علي', type: 'paid', zoomLink: 'https://zoom.us/j/12345678902' },
        ]));

        let FREE_COURSES = JSON.parse(localStorage.getItem('freeCoursesData') || JSON.stringify([
            { id: 1, title: 'أساسيات البرمجة', description: 'تعلم البرمجة من الصفر', youtubeLink: 'https://youtube.com/playlist?list=example1' },
        ]));

        let PAID_COURSES = JSON.parse(localStorage.getItem('paidCoursesData') || JSON.stringify([
            { id: 1, title: 'بايثون المتقدمة', description: 'برمجة بايثون بمستوى احترافي' },
        ]));

        let TELEGRAM_LINK = localStorage.getItem('telegramLink') || 'https://t.me/yourchannel';

        let SOCIAL_LINKS = JSON.parse(localStorage.getItem('socialLinks') || JSON.stringify({
            facebook: 'https://facebook.com/yourpage',
            whatsapp: 'https://wa.me/201000000000',
            customerService: 'https://wa.me/201000000001',
            telegram: 'https://t.me/yourchannel',
            youtube: 'https://youtube.com/yourchannel',
            instagram: 'https://instagram.com/yourpage',
        }));

        // ========== متغيرات ==========
        let currentLiveId = null;
        let currentZoomEpisode = null;
        let currentAccountId = null;

        // ========== دوال مساعدة ==========
        function showToast(message, type = '') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = 'toast ' + type;
            toast.textContent = message;
            container.appendChild(toast);
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(-50%) translateY(40px)';
                toast.style.transition = 'all 0.4s ease';
                setTimeout(() => toast.remove(), 400);
            }, 3000);
        }

        function showSection(name) {
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            const target = document.getElementById('section-' + name);
            if (target) target.classList.add('active');
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            const navItem = document.querySelector(`[data-section="${name}"]`);
            if (navItem) navItem.classList.add('active');
            if (name === 'courses') renderCourses();
            if (name === 'account') checkAdminAccess();
            if (name === 'admin') renderAdminPanel();
            if (name === 'contact') renderSocialLinks();
        }

        // ========== التنقل ==========
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', function() {
                showSection(this.getAttribute('data-section'));
            });
        });

        // ========== التحقق من المشرف ==========
        function checkAdminAccess() {
            const name = document.getElementById('accName').value.trim();
            const phone = document.getElementById('accPhone').value.trim();
            const email = document.getElementById('accEmail').value.trim();
            const password = document.getElementById('accCurrentPassword').value.trim();

            if (name === ADMIN_CREDENTIALS.name && 
                phone === ADMIN_CREDENTIALS.phone && 
                email === ADMIN_CREDENTIALS.email && 
                password === ADMIN_CREDENTIALS.password) {
                isAdmin = true;
                document.getElementById('adminSettingsBtn').style.display = 'inline-flex';
                document.getElementById('adminNavBtn').style.display = 'flex';
                showToast('✅ مرحباً بك يا مشرف! تم تفعيل صلاحيات المشرف', 'success');
            } else if (!name && !phone && !email) {
                // لم يسجل بعد
                isAdmin = false;
                document.getElementById('adminSettingsBtn').style.display = 'none';
                document.getElementById('adminNavBtn').style.display = 'none';
            } else {
                isAdmin = false;
                document.getElementById('adminSettingsBtn').style.display = 'none';
                document.getElementById('adminNavBtn').style.display = 'none';
            }
        }

        // ========== البث المباشر ==========
        function validateLiveId() {
            const input = document.getElementById('liveIdInput').value.trim();
            const errorEl = document.getElementById('liveIdError');

            if (input.length !== 16 || isNaN(input)) {
                errorEl.textContent = '❌ يجب إدخال 16 رقم';
                errorEl.style.display = 'block';
                return;
            }
            if (!ALL_IDS.includes(input)) {
                errorEl.textContent = '❌ المعرف غير موجود';
                errorEl.style.display = 'block';
                return;
            }

            errorEl.style.display = 'none';
            currentLiveId = input;
            document.getElementById('liveIdInputArea').style.display = 'none';
            document.getElementById('episodesArea').style.display = 'block';
            document.getElementById('displayedLiveId').textContent = input;
            renderEpisodes();
            showToast('✅ تم التحقق من المعرف', 'success');
        }

        function resetLiveId() {
            currentLiveId = null;
            document.getElementById('liveIdInputArea').style.display = 'block';
            document.getElementById('episodesArea').style.display = 'none';
            document.getElementById('liveIdInput').value = '';
        }

        function renderEpisodes() {
            const container = document.getElementById('episodesList');
            container.innerHTML = EPISODES.map(ep => `
                <div class="card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
                    <div>
                        <span style="background:var(--bg-secondary);padding:6px 12px;border-radius:20px;font-size:13px;">📅 ${ep.date}</span>
                        <h4 style="margin:4px 0;">${ep.title}</h4>
                        <span style="color:var(--text-muted);">${ep.teacher}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:10px;">
                        <span class="badge ${ep.type === 'free' ? 'badge-free' : 'badge-paid'}">
                            ${ep.type === 'free' ? '🆓 مجانية' : '💎 مدفوعة'}
                        </span>
                        <button class="btn ${ep.type === 'free' ? 'btn-green' : 'btn-gold'} btn-sm" onclick="openEpisode(${ep.id})">
                            ادخل الحلقة
                        </button>
                    </div>
                </div>
            `).join('');
        }

        function openEpisode(id) {
            const ep = EPISODES.find(e => e.id == id);
            if (!ep) return;
            currentZoomEpisode = ep;
            document.getElementById('zoomModalEpisodeTitle').textContent = ep.title + ' - ' + ep.teacher;
            document.getElementById('zoomModal').style.display = 'flex';
            document.getElementById('zoomPasswordArea').style.display = ep.type === 'paid' ? 'block' : 'none';
            document.getElementById('zoomPasswordInput').value = '';
            document.getElementById('zoomPasswordError').style.display = 'none';
        }

        function closeZoomModal() {
            document.getElementById('zoomModal').style.display = 'none';
            currentZoomEpisode = null;
        }

        function enterZoomRoom() {
            if (!currentZoomEpisode) return;
            if (currentZoomEpisode.type === 'paid') {
                const password = document.getElementById('zoomPasswordInput').value.trim();
                if (!password) {
                    document.getElementById('zoomPasswordError').textContent = '❌ أدخل كلمة السر';
                    document.getElementById('zoomPasswordError').style.display = 'block';
                    return;
                }
                if (!currentLiveId) return;

                const correctPassword = ID_PASSWORD_MAP[currentLiveId];
                if (password.toUpperCase() !== correctPassword) {
                    document.getElementById('zoomPasswordError').textContent = '❌ كلمة سر غير صحيحة';
                    document.getElementById('zoomPasswordError').style.display = 'block';
                    return;
                }
                if (USED_PASSWORDS[currentLiveId]) {
                    document.getElementById('zoomPasswordError').textContent = '❌ كلمة السر مستخدمة مسبقاً';
                    document.getElementById('zoomPasswordError').style.display = 'block';
                    return;
                }
                USED_PASSWORDS[currentLiveId] = true;
                saveUsedPasswords();
                showToast('✅ تم استهلاك كلمة السر', 'warning');
            }
            document.getElementById('zoomPasswordError').style.display = 'none';
            setTimeout(() => {
                window.open(currentZoomEpisode.zoomLink, '_blank');
                closeZoomModal();
            }, 600);
        }

        document.getElementById('zoomModal').addEventListener('click', function(e) {
            if (e.target === this) closeZoomModal();
        });

        // ========== الحساب ==========
        function loadAccountInfo() {
            const saved = JSON.parse(localStorage.getItem('accountData') || '{}');
            currentAccountId = saved.id || '';
            document.getElementById('accountIdDisplay').textContent = currentAccountId || '----';
            document.getElementById('accName').value = saved.name || '';
            document.getElementById('accPhone').value = saved.phone || '';
            document.getElementById('accEmail').value = saved.email || '';
            if (saved.avatar) document.getElementById('profileAvatar').src = saved.avatar;
            document.getElementById('accCurrentPassword').value = '';
            document.getElementById('accNewPassword').value = '';
            checkAdminAccess();
        }

        function saveAccountInfo() {
            const name = document.getElementById('accName').value.trim();
            const phone = document.getElementById('accPhone').value.trim();
            const email = document.getElementById('accEmail').value.trim();
            const avatar = document.getElementById('profileAvatar').src;

            if (!currentAccountId) {
                const idInput = prompt('🔑 أدخل المعرف الخاص بك (16 رقم):');
                if (!idInput || idInput.length !== 16 || !ALL_IDS.includes(idInput)) {
                    showToast('❌ معرف غير صالح', 'error');
                    return;
                }
                currentAccountId = idInput;
            }

            localStorage.setItem('accountData', JSON.stringify({
                id: currentAccountId,
                name,
                phone,
                email,
                avatar
            }));
            document.getElementById('accountIdDisplay').textContent = currentAccountId;
            showToast('✅ تم الحفظ', 'success');
            checkAdminAccess();
        }

        function changePassword() {
            const currentPass = document.getElementById('accCurrentPassword').value.trim();
            const newPass = document.getElementById('accNewPassword').value.trim();
            const msgEl = document.getElementById('accountMsg');

            if (!currentAccountId) {
                msgEl.textContent = '❌ احفظ المعلومات أولاً';
                msgEl.style.color = '#f87171';
                msgEl.style.display = 'block';
                return;
            }
            if (!newPass || newPass.length < 4) {
                msgEl.textContent = '❌ كلمة السر الجديدة قصيرة';
                msgEl.style.color = '#f87171';
                msgEl.style.display = 'block';
                return;
            }
            if (currentPass !== ID_PASSWORD_MAP[currentAccountId]) {
                msgEl.textContent = '❌ كلمة السر الحالية غير صحيحة';
                msgEl.style.color = '#f87171';
                msgEl.style.display = 'block';
                return;
            }
            ID_PASSWORD_MAP[currentAccountId] = newPass;
            msgEl.textContent = '✅ تم تغيير كلمة السر';
            msgEl.style.color = '#34d399';
            msgEl.style.display = 'block';
            document.getElementById('accCurrentPassword').value = '';
            document.getElementById('accNewPassword').value = '';
        }

        function handleAvatarUpload(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('profileAvatar').src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        document.getElementById('profileAvatar').addEventListener('click', function() {
            document.getElementById('avatarUpload').click();
        });

        function showAdminPanel() {
            showSection('admin');
            renderAdminPanel();
        }

        // ========== لوحة الإعدادات ==========
        function renderAdminPanel() {
            if (!isAdmin) return;
            renderIdsTable();
            renderEpisodesAdmin();
            renderCoursesAdmin();
            renderSocialLinksAdmin();
        }

        function renderIdsTable() {
            const tbody = document.getElementById('idsTableBody');
            tbody.innerHTML = ALL_IDS.map((id, i) => `
                <tr>
                    <td>${i + 1}</td>
                    <td style="font-family:'Courier New',monospace;">${id}</td>
                    <td style="font-family:'Courier New',monospace;color:var(--gold-light);">${ID_PASSWORD_MAP[id]}</td>
                    <td>${ID_NAMES[id] || '-'}</td>
                    <td>
                        <input type="text" class="input-field" id="nameInput_${id}" 
                               value="${ID_NAMES[id] || ''}" placeholder="أدخل اسم"
                               style="width:150px;display:inline-block;">
                        <button class="btn btn-sm btn-accent" onclick="saveIdName('${id}')">حفظ</button>
                    </td>
                </tr>
            `).join('');
        }

        function saveIdName(id) {
            const nameInput = document.getElementById('nameInput_' + id);
            if (nameInput) {
                ID_NAMES[id] = nameInput.value.trim();
                saveIdNames();
                showToast('✅ تم حفظ الاسم للمعرف ' + id, 'success');
                renderIdsTable();
            }
        }

        function renderEpisodesAdmin() {
            const container = document.getElementById('episodesAdminList');
            container.innerHTML = EPISODES.map((ep, i) => `
                <div class="card" style="margin-bottom:8px;">
                    <input type="text" class="input-field" value="${ep.title}" onchange="updateEpisode(${i},'title',this.value)" style="margin:4px;">
                    <input type="text" class="input-field" value="${ep.teacher}" onchange="updateEpisode(${i},'teacher',this.value)" style="margin:4px;">
                    <input type="text" class="input-field" value="${ep.zoomLink}" onchange="updateEpisode(${i},'zoomLink',this.value)" style="margin:4px;">
                    <select onchange="updateEpisode(${i},'type',this.value)" class="input-field" style="margin:4px;">
                        <option value="free" ${ep.type==='free'?'selected':''}>مجانية</option>
                        <option value="paid" ${ep.type==='paid'?'selected':''}>مدفوعة</option>
                    </select>
                    <button class="btn btn-sm" style="background:#ef4444;color:#fff;" onclick="deleteEpisode(${i})">حذف</button>
                </div>
            `).join('');
        }

        function updateEpisode(index, key, value) {
            EPISODES[index][key] = value;
            localStorage.setItem('episodesData', JSON.stringify(EPISODES));
            renderEpisodes();
        }

        function deleteEpisode(index) {
            EPISODES.splice(index, 1);
            localStorage.setItem('episodesData', JSON.stringify(EPISODES));
            renderEpisodesAdmin();
            renderEpisodes();
            showToast('✅ تم حذف الحلقة', 'success');
        }

        function addNewEpisode() {
            const newEp = {
                id: Date.now(),
                date: new Date().toISOString().split('T')[0],
                title: 'حلقة جديدة',
                teacher: 'اسم المعلم',
                type: 'free',
                zoomLink: 'https://zoom.us/j/'
            };
            EPISODES.push(newEp);
            localStorage.setItem('episodesData', JSON.stringify(EPISODES));
            renderEpisodesAdmin();
            showToast('✅ تمت إضافة حلقة جديدة', 'success');
        }

        function renderCoursesAdmin() {
            const freeContainer = document.getElementById('freeCoursesAdminList');
            freeContainer.innerHTML = FREE_COURSES.map((c, i) => `
                <div class="card" style="margin-bottom:8px;">
                    <input type="text" class="input-field" value="${c.title}" onchange="updateFreeCourse(${i},'title',this.value)">
                    <input type="text" class="input-field" value="${c.youtubeLink}" onchange="updateFreeCourse(${i},'youtubeLink',this.value)">
                    <button class="btn btn-sm" style="background:#ef4444;color:#fff;" onclick="deleteFreeCourse(${i})">حذف</button>
                </div>
            `).join('');

            const paidContainer = document.getElementById('paidCoursesAdminList');
            paidContainer.innerHTML = PAID_COURSES.map((c, i) => `
                <div class="card" style="margin-bottom:8px;">
                    <input type="text" class="input-field" value="${c.title}" onchange="updatePaidCourse(${i},'title',this.value)">
                    <button class="btn btn-sm" style="background:#ef4444;color:#fff;" onclick="deletePaidCourse(${i})">حذف</button>
                </div>
            `).join('');

            // رابط التلجرام
            paidContainer.innerHTML += `
                <div style="margin-top:8px;">
                    <label>رابط قناة التلجرام:</label>
                    <input type="text" class="input-field" value="${TELEGRAM_LINK}" onchange="updateTelegramLink(this.value)">
                </div>
            `;
        }

        function updateFreeCourse(i, key, val) { FREE_COURSES[i][key] = val; saveCoursesData(); }
        function updatePaidCourse(i, key, val) { PAID_COURSES[i][key] = val; saveCoursesData(); }
        function deleteFreeCourse(i) { FREE_COURSES.splice(i, 1); saveCoursesData(); renderCoursesAdmin(); }
        function deletePaidCourse(i) { PAID_COURSES.splice(i, 1); saveCoursesData(); renderCoursesAdmin(); }
        function addFreeCourse() {
            FREE_COURSES.push({ id: Date.now(), title: 'كورس جديد', description: '', youtubeLink: '' });
            saveCoursesData(); renderCoursesAdmin();
        }
        function addPaidCourse() {
            PAID_COURSES.push({ id: Date.now(), title: 'كورس مدفوع جديد', description: '' });
            saveCoursesData(); renderCoursesAdmin();
        }
        function updateTelegramLink(val) { TELEGRAM_LINK = val; localStorage.setItem('telegramLink', val); }
        function saveCoursesData() {
            localStorage.setItem('freeCoursesData', JSON.stringify(FREE_COURSES));
            localStorage.setItem('paidCoursesData', JSON.stringify(PAID_COURSES));
            renderCourses();
        }

        function renderSocialLinksAdmin() {
            const container = document.getElementById('socialLinksAdmin');
            container.innerHTML = Object.entries(SOCIAL_LINKS).map(([key, val]) => `
                <div style="margin-bottom:8px;">
                    <label style="font-weight:600;">${key}:</label>
                    <input type="text" class="input-field" value="${val}" onchange="updateSocialLink('${key}', this.value)">
                </div>
            `).join('');
        }

        function updateSocialLink(key, val) {
            SOCIAL_LINKS[key] = val;
            localStorage.setItem('socialLinks', JSON.stringify(SOCIAL_LINKS));
            renderSocialLinks();
        }

        function renderSocialLinks() {
            const container = document.getElementById('socialLinksContainer');
            const icons = {
                facebook: 'fab fa-facebook',
                whatsapp: 'fab fa-whatsapp',
                customerService: 'fas fa-headset',
                telegram: 'fab fa-telegram',
                youtube: 'fab fa-youtube',
                instagram: 'fab fa-instagram'
            };
            container.innerHTML = Object.entries(SOCIAL_LINKS).map(([key, val]) => `
                <a href="${val}" target="_blank" class="card" style="text-align:center;text-decoration:none;color:var(--text-primary);">
                    <i class="${icons[key] || 'fas fa-link'}" style="font-size:36px;"></i>
                    <span style="display:block;font-weight:700;">${key}</span>
                </a>
            `).join('');
        }

        function renderCourses() {
            const freeContainer = document.getElementById('freeCoursesList');
            freeContainer.innerHTML = FREE_COURSES.map(c => `
                <div class="card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
                    <div><h4>🆓 ${c.title}</h4><p style="color:var(--text-muted);">${c.description}</p></div>
                    <a href="${c.youtubeLink}" target="_blank" class="btn btn-green btn-sm">شاهد على يوتيوب</a>
                </div>
            `).join('');

            const paidContainer = document.getElementById('paidCoursesList');
            paidContainer.innerHTML = PAID_COURSES.map(c => `
                <div class="card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;border-right:3px solid var(--gold);">
                    <div><h4>💎 ${c.title}</h4><p style="color:var(--text-muted);">${c.description}</p></div>
                    <a href="${TELEGRAM_LINK}" target="_blank" class="btn btn-gold btn-sm">انضم للقناة</a>
                </div>
            `).join('');
        }

        function toggleTheme() {
            document.body.classList.toggle('light-mode');
            localStorage.setItem('theme', document.body.classList.contains('light-mode') ? 'light' : 'dark');
            showToast('✅ تم تغيير الوضع', 'success');
        }

        function updatePrimaryColor(color) {
            document.documentElement.style.setProperty('--gold', color);
            document.documentElement.style.setProperty('--gold-light', color);
            localStorage.setItem('primaryColor', color);
        }

        function changePrimaryColor() {
            const newColor = prompt('أدخل اللون الجديد (مثال: #d4a853 أو #ff6b6b):', '#d4a853');
            if (newColor) {
                document.getElementById('primaryColorPicker').value = newColor;
                updatePrimaryColor(newColor);
            }
        }

        // ========== تهيئة ==========
        function init() {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'light') document.body.classList.add('light-mode');
            
            const savedColor = localStorage.getItem('primaryColor');
            if (savedColor) updatePrimaryColor(savedColor);

            const savedAccount = JSON.parse(localStorage.getItem('accountData') || '{}');
            if (savedAccount.name === ADMIN_CREDENTIALS.name && 
                savedAccount.phone === ADMIN_CREDENTIALS.phone && 
                savedAccount.email === ADMIN_CREDENTIALS.email) {
                isAdmin = true;
                document.getElementById('adminNavBtn').style.display = 'flex';
                if (document.getElementById('section-account').classList.contains('active')) {
                    document.getElementById('adminSettingsBtn').style.display = 'inline-flex';
                }
            }

            loadAccountInfo();
            renderCourses();
            renderSocialLinks();
            renderEpisodes();
        }

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeZoomModal();
        });

        // أوامر الكونسول
        window.showAllIds = () => {
            console.table(ALL_IDS.map((id, i) => ({
                رقم: i + 1,
                المعرف: id,
                كلمة_السر: ID_PASSWORD_MAP[id],
                الاسم: ID_NAMES[id] || '-',
                مستخدمة: USED_PASSWORDS[id] ? 'نعم' : 'لا'
            })));
        };

        window.resetAllPasswords = () => {
            USED_PASSWORDS = {};
            saveUsedPasswords();
            console.log('✅ تم إعادة تعيين جميع كلمات السر');
        };

        init();
        console.log('✅ النظام جاهز | 100 معرف | كلمة سر واحدة لكل معرف | صلاحيات المشرف متاحة');
        console.log('👩‍🏫 المشرف: شيماء سعيد | للدخول للإعدادات: سجل بيانات المشرف في الحساب');
   