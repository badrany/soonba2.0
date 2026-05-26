// ========== بيانات المشرف ==========
        const ADMIN_CREDENTIALS = { name: 'شيماء سعيد', phone: '01010658574', email: 'shams@by.com', password: '111000' };
        let isAdmin = false;

        // ========== قاعدة البيانات ==========
        const TOTAL_IDS = 100;
        const BASE_PREFIX = '20240524';
        function generateAllIds() { const ids = []; for (let i = 0; i < TOTAL_IDS; i++) { const seq = String(i + 1).padStart(6, '0'); const check = String((i * 7 + 13) % 100).padStart(2, '0'); ids.push(BASE_PREFIX + seq + check); } return ids; }
        const ALL_IDS = generateAllIds();
        function generateSinglePassword(id) { let hash = 0; const str = id + '-MAIN-KEY-2024'; for (let i = 0; i < str.length; i++) { const char = str.charCodeAt(i); hash = ((hash << 5) - hash) + char; hash |= 0; } let result = Math.abs(hash).toString(36).toUpperCase(); while (result.length < 8) result += 'X'; return result.substring(0, 8); }
        const ID_PASSWORD_MAP = {}; ALL_IDS.forEach(id => { ID_PASSWORD_MAP[id] = generateSinglePassword(id); });
        let ID_NAMES = JSON.parse(localStorage.getItem('idNames') || '{}');
        let USED_PASSWORDS = JSON.parse(localStorage.getItem('usedPasswordsData') || '{}');
        function saveUsedPasswords() { localStorage.setItem('usedPasswordsData', JSON.stringify(USED_PASSWORDS)); }
        function saveIdNames() { localStorage.setItem('idNames', JSON.stringify(ID_NAMES)); }

        // ========== جميع المحادثات ==========
        let ALL_CHATS = JSON.parse(localStorage.getItem('allChatsData') || '{}');
        function saveAllChats() { localStorage.setItem('allChatsData', JSON.stringify(ALL_CHATS)); }

        let EPISODES = JSON.parse(localStorage.getItem('episodesData') || JSON.stringify([{ id: 1, date: '2024-06-15', title: 'أساسيات اللغة العربية', teacher: 'أ. سارة أحمد', type: 'free', zoomLink: 'https://zoom.us/j/12345678901' },{ id: 2, date: '2024-06-18', title: 'الرياضيات المتقدمة', teacher: 'أ. محمد علي', type: 'paid', zoomLink: 'https://zoom.us/j/12345678902' },{ id: 3, date: '2024-06-22', title: 'الفيزياء الحديثة', teacher: 'أ. خالد إبراهيم', type: 'free', zoomLink: 'https://zoom.us/j/12345678903' },{ id: 4, date: '2024-06-25', title: 'برمجة بايثون', teacher: 'أ. نورة حسن', type: 'paid', zoomLink: 'https://zoom.us/j/12345678904' }]));
        let FREE_COURSES = JSON.parse(localStorage.getItem('freeCoursesData') || JSON.stringify([{ id: 1, title: 'أساسيات البرمجة', description: 'تعلم البرمجة من الصفر', youtubeLink: 'https://youtube.com/playlist?list=example1' },{ id: 2, title: 'اللغة العربية', description: 'تحسين مهارات اللغة العربية', youtubeLink: 'https://youtube.com/playlist?list=example2' }]));
        let PAID_COURSES = JSON.parse(localStorage.getItem('paidCoursesData') || JSON.stringify([{ id: 1, title: 'بايثون المتقدمة', description: 'برمجة بايثون بمستوى احترافي' },{ id: 2, title: 'الذكاء الاصطناعي', description: 'تعلم أساسيات الذكاء الاصطناعي' }]));
        let TELEGRAM_LINK = localStorage.getItem('telegramLink') || 'https://t.me/yourchannel';
        let SOCIAL_LINKS = JSON.parse(localStorage.getItem('socialLinks') || JSON.stringify({ facebook: 'https://facebook.com/yourpage', whatsapp: 'https://wa.me/201000000000', customerService: 'https://wa.me/201000000001', telegram: 'https://t.me/yourchannel', youtube: 'https://youtube.com/yourchannel', instagram: 'https://instagram.com/yourpage' }));

        let currentLiveId = null, currentZoomEpisode = null, currentAccountId = null, adminSelectedUser = null;

        function showToast(message, type = '') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div'); toast.className = 'toast ' + type; toast.textContent = message;
            container.appendChild(toast);
            setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(-50%) translateY(40px)'; toast.style.transition = 'all 0.4s ease'; setTimeout(() => toast.remove(), 400); }, 3000);
        }

        function showSection(name) {
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            const target = document.getElementById('section-' + name); if (target) target.classList.add('active');
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            const navItem = document.querySelector(`[data-section="${name}"]`); if (navItem) navItem.classList.add('active');
            if (name === 'courses') renderCourses();
            if (name === 'account') loadAccountInfo();
            if (name === 'admin' && isAdmin) { renderAdminPanel(); renderAdminChatUsers(); }
            if (name === 'contact') renderSocialLinks();
            if (window.innerWidth <= 900) document.getElementById('sidebar').style.display = 'none';
            if (isAdmin) { document.getElementById('chatWidget').style.display = 'none'; } else { document.getElementById('chatWidget').style.display = 'block'; }
        }

        function toggleSidebar() { const sidebar = document.getElementById('sidebar'); sidebar.style.display = (sidebar.style.display === 'none' || sidebar.style.display === '') ? 'flex' : 'none'; }
        document.querySelectorAll('.nav-item').forEach(item => { item.addEventListener('click', function() { showSection(this.getAttribute('data-section')); }); });

        function checkAdminAccess() {
            const name = document.getElementById('accName').value.trim(), phone = document.getElementById('accPhone').value.trim(), email = document.getElementById('accEmail').value.trim(), password = document.getElementById('accCurrentPassword').value.trim();
            if (name === ADMIN_CREDENTIALS.name && phone === ADMIN_CREDENTIALS.phone && email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
                isAdmin = true; document.getElementById('adminSettingsBtn').style.display = 'inline-flex'; document.getElementById('adminNavBtn').style.display = 'flex'; document.getElementById('chatWidget').style.display = 'none';
                showToast('✅ مرحباً بك يا مشرف! تم تفعيل صلاحيات المشرف', 'success');
            } else if (name || phone || email) { isAdmin = false; document.getElementById('adminSettingsBtn').style.display = 'none'; document.getElementById('adminNavBtn').style.display = 'none'; document.getElementById('chatWidget').style.display = 'block'; }
        }

        // ========== البث المباشر ==========
        function validateLiveId() {
            const input = document.getElementById('liveIdInput').value.trim(), errorEl = document.getElementById('liveIdError');
            if (input.length !== 16 || isNaN(input)) { errorEl.textContent = '❌ يجب إدخال 16 رقم بالضبط'; errorEl.style.display = 'block'; return; }
            if (!ALL_IDS.includes(input)) { errorEl.textContent = '❌ هذا المعرف غير موجود في النظام'; errorEl.style.display = 'block'; return; }
            errorEl.style.display = 'none'; currentLiveId = input;
            document.getElementById('liveIdInputArea').style.display = 'none'; document.getElementById('episodesArea').style.display = 'block';
            document.getElementById('displayedLiveId').textContent = input; renderEpisodes(); showToast('✅ تم التحقق من المعرف بنجاح', 'success');
        }
        function resetLiveId() { currentLiveId = null; currentZoomEpisode = null; document.getElementById('liveIdInputArea').style.display = 'block'; document.getElementById('episodesArea').style.display = 'none'; document.getElementById('liveIdInput').value = ''; document.getElementById('liveIdError').style.display = 'none'; }
        function renderEpisodes() {
            document.getElementById('episodesList').innerHTML = EPISODES.map(ep => `
                <div class="course-card"><div><span style="background:var(--bg-secondary);padding:6px 12px;border-radius:20px;font-size:12px;color:var(--text-secondary);">📅 ${ep.date}</span><h4 style="margin:6px 0;color:var(--text-primary);">${ep.title}</h4><span style="color:var(--text-muted);font-size:13px;"><i class="fas fa-chalkboard-teacher"></i> ${ep.teacher}</span></div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><span class="badge ${ep.type==='free'?'badge-free':'badge-paid'}">${ep.type==='free'?'🆓 مجانية':'💎 مدفوعة'}</span><button class="btn ${ep.type==='free'?'btn-green':'btn-gold'} btn-sm" onclick="openEpisode(${ep.id})"><i class="fas fa-door-open"></i> ادخل الحلقة</button></div></div>`).join('');
        }
        function openEpisode(id) { const ep = EPISODES.find(e => e.id == id); if (!ep) return; currentZoomEpisode = ep; document.getElementById('zoomModalEpisodeTitle').textContent = ep.title + ' - ' + ep.teacher; document.getElementById('zoomModal').style.display = 'flex'; document.getElementById('zoomPasswordArea').style.display = ep.type === 'paid' ? 'block' : 'none'; document.getElementById('zoomPasswordInput').value = ''; document.getElementById('zoomPasswordError').style.display = 'none'; }
        function closeZoomModal() { document.getElementById('zoomModal').style.display = 'none'; currentZoomEpisode = null; }
        function enterZoomRoom() {
            if (!currentZoomEpisode) return;
            if (currentZoomEpisode.type === 'paid') {
                const password = document.getElementById('zoomPasswordInput').value.trim();
                if (!password) { document.getElementById('zoomPasswordError').textContent = '❌ يرجى إدخال كلمة السر'; document.getElementById('zoomPasswordError').style.display = 'block'; return; }
                if (!currentLiveId) return;
                if (password.toUpperCase() !== ID_PASSWORD_MAP[currentLiveId]) { document.getElementById('zoomPasswordError').textContent = '❌ كلمة السر غير صحيحة'; document.getElementById('zoomPasswordError').style.display = 'block'; return; }
                if (USED_PASSWORDS[currentLiveId]) { document.getElementById('zoomPasswordError').textContent = '❌ تم استخدام كلمة السر هذه مسبقاً!'; document.getElementById('zoomPasswordError').style.display = 'block'; showToast('🚫 كلمة السر مستهلكة!', 'error'); return; }
                USED_PASSWORDS[currentLiveId] = true; saveUsedPasswords(); showToast('✅ تم استهلاك كلمة السر - لن تعمل مرة أخرى', 'warning');
            }
            document.getElementById('zoomPasswordError').style.display = 'none'; showToast('✅ جاري فتح الحلقة...', 'success');
            setTimeout(() => { window.open(currentZoomEpisode.zoomLink, '_blank'); closeZoomModal(); }, 600);
        }
        document.getElementById('zoomModal').addEventListener('click', function(e) { if (e.target === this) closeZoomModal(); });

        // ========== الحساب ==========
        function loadAccountInfo() {
            const saved = JSON.parse(localStorage.getItem('accountData') || '{}'); currentAccountId = saved.id || '';
            document.getElementById('accountIdDisplay').textContent = currentAccountId || '----';
            document.getElementById('accName').value = saved.name || ''; document.getElementById('accPhone').value = saved.phone || '';
            document.getElementById('accEmail').value = saved.email || ''; if (saved.avatar) document.getElementById('profileAvatar').src = saved.avatar;
            document.getElementById('accCurrentPassword').value = ''; document.getElementById('accNewPassword').value = ''; checkAdminAccess();
        }
        function addIdToAccount() {
            const idInput = prompt('🔑 أدخل المعرف المكون من 16 رقم:\n\n(يمكنك الحصول على المعرف من الإدارة)', '');
            if (!idInput || idInput.trim().length !== 16 || isNaN(idInput.trim())) { showToast('❌ يرجى إدخال معرف صحيح مكون من 16 رقم', 'error'); return; }
            if (!ALL_IDS.includes(idInput.trim())) { showToast('❌ هذا المعرف غير موجود في النظام', 'error'); return; }
            currentAccountId = idInput.trim(); document.getElementById('accountIdDisplay').textContent = currentAccountId;
            const saved = JSON.parse(localStorage.getItem('accountData') || '{}'); saved.id = currentAccountId; localStorage.setItem('accountData', JSON.stringify(saved));
            showToast('✅ تم إضافة المعرف بنجاح!', 'success');
        }
        function saveAccountInfo() {
            const name = document.getElementById('accName').value.trim(), phone = document.getElementById('accPhone').value.trim(), email = document.getElementById('accEmail').value.trim(), avatar = document.getElementById('profileAvatar').src;
            if (!currentAccountId) { showToast('⚠️ يرجى إضافة المعرف أولاً', 'warning'); return; }
            localStorage.setItem('accountData', JSON.stringify({ id: currentAccountId, name, phone, email, avatar }));
            document.getElementById('accountIdDisplay').textContent = currentAccountId; showToast('✅ تم حفظ المعلومات بنجاح', 'success'); checkAdminAccess();
        }
        function changePassword() {
            const currentPass = document.getElementById('accCurrentPassword').value.trim(), newPass = document.getElementById('accNewPassword').value.trim(), msgEl = document.getElementById('accountMsg');
            if (!currentAccountId) { msgEl.textContent = '❌ يرجى إضافة المعرف أولاً'; msgEl.style.color = '#f87171'; msgEl.style.display = 'block'; return; }
            if (!newPass || newPass.length < 4) { msgEl.textContent = '❌ كلمة السر الجديدة يجب أن تكون 4 أحرف على الأقل'; msgEl.style.color = '#f87171'; msgEl.style.display = 'block'; return; }
            if (currentPass !== ID_PASSWORD_MAP[currentAccountId]) { msgEl.textContent = '❌ كلمة السر الحالية غير صحيحة'; msgEl.style.color = '#f87171'; msgEl.style.display = 'block'; return; }
            ID_PASSWORD_MAP[currentAccountId] = newPass; msgEl.textContent = '✅ تم تغيير كلمة السر بنجاح'; msgEl.style.color = '#34d399'; msgEl.style.display = 'block';
            document.getElementById('accCurrentPassword').value = ''; document.getElementById('accNewPassword').value = ''; showToast('✅ تم تغيير كلمة السر', 'success');
        }
        function handleAvatarUpload(event) { const file = event.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = function(e) { document.getElementById('profileAvatar').src = e.target.result; }; reader.readAsDataURL(file); }
        document.getElementById('profileAvatar').addEventListener('click', function() { document.getElementById('avatarUpload').click(); });
        function showAdminPanel() { showSection('admin'); renderAdminPanel(); renderAdminChatUsers(); }

        // ========== نظام المراسلة للمستخدم العادي ==========
        function getUserChatKey() {
            if (currentAccountId) return currentAccountId;
            const saved = JSON.parse(localStorage.getItem('accountData') || '{}');
            if (saved.id) { currentAccountId = saved.id; return saved.id; }
            let guestId = localStorage.getItem('guestChatId');
            if (!guestId) { guestId = 'GUEST-' + Date.now().toString(36).toUpperCase(); localStorage.setItem('guestChatId', guestId); }
            return guestId;
        }
        function getUserDisplayName() {
            const saved = JSON.parse(localStorage.getItem('accountData') || '{}');
            if (saved.name) return saved.name;
            if (saved.id) return ID_NAMES[saved.id] || 'مستخدم ' + saved.id.substring(12);
            return 'زائر';
        }
        function toggleChat() { const w = document.getElementById('chatWindow'), b = document.getElementById('chatToggleBtn'); if (w.style.display === 'none' || !w.style.display) { w.style.display = 'flex'; b.style.display = 'none'; loadUserChatHistory(); } else { w.style.display = 'none'; b.style.display = 'flex'; } }
        function sendMessage() {
            const input = document.getElementById('chatInput'), message = input.value.trim(); if (!message) return;
            const userKey = getUserChatKey(), displayName = getUserDisplayName(), messagesContainer = document.getElementById('chatMessages');
            const now = new Date(), timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
            if (!ALL_CHATS[userKey]) ALL_CHATS[userKey] = { name: displayName, messages: [] };
            ALL_CHATS[userKey].name = displayName;
            ALL_CHATS[userKey].messages.push({ from: 'user', text: message, time: timeStr, timestamp: Date.now() });
            saveAllChats();
            const sentMsg = document.createElement('div'); sentMsg.className = 'chat-message sent'; sentMsg.innerHTML = `<div>${message}</div><div class="chat-time">${timeStr}</div>`; messagesContainer.appendChild(sentMsg);
            setTimeout(() => { const replyMsg = document.createElement('div'); replyMsg.className = 'chat-message received'; replyMsg.innerHTML = `<div>شكراً لتواصلك معنا! سنرد عليك في أقرب وقت. للدعم الفوري تواصل معنا عبر واتساب.</div><div class="chat-time">${timeStr}</div>`; messagesContainer.appendChild(replyMsg); messagesContainer.scrollTop = messagesContainer.scrollHeight; }, 1000);
            input.value = ''; messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
        function loadUserChatHistory() {
            const userKey = getUserChatKey(), container = document.getElementById('chatMessages');
            container.innerHTML = '<div class="chat-message received"><div>مرحباً بك! كيف يمكننا مساعدتك؟</div><div class="chat-time">الآن</div></div>';
            if (ALL_CHATS[userKey] && ALL_CHATS[userKey].messages) {
                ALL_CHATS[userKey].messages.forEach(m => { const div = document.createElement('div'); div.className = 'chat-message ' + (m.from === 'user' ? 'sent' : 'received'); div.innerHTML = `<div>${m.text}</div><div class="chat-time">${m.time}</div>`; container.appendChild(div); });
            }
            container.scrollTop = container.scrollHeight;
        }

        // ========== نظام مراسلة المشرف ==========
        function renderAdminChatUsers() {
            const container = document.getElementById('adminChatUsers'), users = Object.keys(ALL_CHATS);
            if (users.length === 0) { container.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:20px;">لا توجد محادثات بعد</p>'; return; }
            container.innerHTML = users.map(u => `<div class="admin-chat-user-item ${adminSelectedUser===u?'active':''}" onclick="selectAdminUser('${u}')">${ALL_CHATS[u].name || u}</div>`).join('');
        }
        function selectAdminUser(userKey) {
            adminSelectedUser = userKey; document.getElementById('adminChatInputArea').style.display = 'flex';
            const container = document.getElementById('adminChatMessages'), chat = ALL_CHATS[userKey];
            container.innerHTML = '';
            if (chat && chat.messages) {
                chat.messages.forEach(m => { const div = document.createElement('div'); div.className = 'admin-message-item ' + (m.from === 'admin' ? 'from-admin' : 'from-user'); div.innerHTML = `<div class="admin-message-bubble">${m.text}</div><div class="admin-message-info">${m.from === 'admin' ? 'أنت' : chat.name} - ${m.time}</div>`; container.appendChild(div); });
            }
            container.scrollTop = container.scrollHeight; renderAdminChatUsers();
        }
        function sendAdminMessage() {
            if (!adminSelectedUser) return;
            const input = document.getElementById('adminChatInput'), message = input.value.trim(); if (!message) return;
            const now = new Date(), timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
            if (!ALL_CHATS[adminSelectedUser]) ALL_CHATS[adminSelectedUser] = { name: 'مستخدم', messages: [] };
            ALL_CHATS[adminSelectedUser].messages.push({ from: 'admin', text: message, time: timeStr, timestamp: Date.now() });
            saveAllChats(); input.value = ''; selectAdminUser(adminSelectedUser);
        }

        // ========== لوحة الإعدادات ==========
        function renderAdminPanel() { if (!isAdmin) return; renderIdsTable(); renderEpisodesAdmin(); renderCoursesAdmin(); renderSocialLinksAdmin(); }
        function renderIdsTable() { document.getElementById('idsTableBody').innerHTML = ALL_IDS.map((id, i) => `<tr><td>${i+1}</td><td style="font-family:'Courier New',monospace;font-size:12px;">${id}</td><td style="font-family:'Courier New',monospace;color:var(--gold-light);">${ID_PASSWORD_MAP[id]}</td><td>${ID_NAMES[id] || '-'}</td><td><input type="text" class="input-field" id="nameInput_${id}" value="${ID_NAMES[id] || ''}" placeholder="اسم" style="width:120px;display:inline-block;padding:8px;"><button class="btn btn-accent btn-sm" onclick="saveIdName('${id}')" style="margin-right:4px;">حفظ</button></td></tr>`).join(''); }
        function saveIdName(id) { const ni = document.getElementById('nameInput_' + id); if (ni) { ID_NAMES[id] = ni.value.trim(); saveIdNames(); showToast('✅ تم حفظ الاسم', 'success'); renderIdsTable(); } }
        function renderEpisodesAdmin() { document.getElementById('episodesAdminList').innerHTML = EPISODES.map((ep, i) => `<div class="card" style="margin-bottom:10px;padding:16px;"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;"><input type="text" class="input-field" value="${ep.title}" onchange="updateEpisode(${i},'title',this.value)" style="flex:1;min-width:150px;" placeholder="العنوان"><input type="text" class="input-field" value="${ep.teacher}" onchange="updateEpisode(${i},'teacher',this.value)" style="flex:1;min-width:120px;" placeholder="المعلم"><input type="text" class="input-field" value="${ep.zoomLink}" onchange="updateEpisode(${i},'zoomLink',this.value)" style="flex:1;min-width:150px;" placeholder="رابط الزوم"><select onchange="updateEpisode(${i},'type',this.value)" class="input-field" style="width:100px;"><option value="free" ${ep.type==='free'?'selected':''}>مجانية</option><option value="paid" ${ep.type==='paid'?'selected':''}>مدفوعة</option></select><button class="btn btn-sm" style="background:#ef4444;color:#fff;" onclick="deleteEpisode(${i})"><i class="fas fa-trash"></i></button></div></div>`).join(''); }
        function updateEpisode(i, k, v) { EPISODES[i][k] = v; localStorage.setItem('episodesData', JSON.stringify(EPISODES)); if (document.getElementById('section-live').classList.contains('active')) renderEpisodes(); }
        function deleteEpisode(i) { EPISODES.splice(i, 1); localStorage.setItem('episodesData', JSON.stringify(EPISODES)); renderEpisodesAdmin(); if (document.getElementById('section-live').classList.contains('active')) renderEpisodes(); showToast('✅ تم حذف الحلقة', 'success'); }
        function addNewEpisode() { EPISODES.push({ id: Date.now(), date: new Date().toISOString().split('T')[0], title: 'حلقة جديدة', teacher: 'اسم المعلم', type: 'free', zoomLink: 'https://zoom.us/j/' }); localStorage.setItem('episodesData', JSON.stringify(EPISODES)); renderEpisodesAdmin(); showToast('✅ تمت إضافة حلقة جديدة', 'success'); }
        function renderCoursesAdmin() {
            document.getElementById('freeCoursesAdminList').innerHTML = FREE_COURSES.map((c, i) => `<div class="card" style="margin-bottom:8px;padding:16px;"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;"><input type="text" class="input-field" value="${c.title}" onchange="updateFreeCourse(${i},'title',this.value)" placeholder="العنوان" style="flex:1;"><input type="text" class="input-field" value="${c.youtubeLink}" onchange="updateFreeCourse(${i},'youtubeLink',this.value)" placeholder="رابط اليوتيوب" style="flex:2;"><button class="btn btn-sm" style="background:#ef4444;color:#fff;" onclick="deleteFreeCourse(${i})"><i class="fas fa-trash"></i></button></div></div>`).join('');
            document.getElementById('paidCoursesAdminList').innerHTML = PAID_COURSES.map((c, i) => `<div class="card" style="margin-bottom:8px;padding:16px;"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;"><input type="text" class="input-field" value="${c.title}" onchange="updatePaidCourse(${i},'title',this.value)" placeholder="العنوان" style="flex:1;"><input type="text" class="input-field" value="${c.description || ''}" onchange="updatePaidCourse(${i},'description',this.value)" placeholder="الوصف" style="flex:2;"><button class="btn btn-sm" style="background:#ef4444;color:#fff;" onclick="deletePaidCourse(${i})"><i class="fas fa-trash"></i></button></div></div>`).join('') + `<div style="margin-top:12px;"><label style="font-weight:600;color:var(--text-secondary);">🔗 رابط قناة التلجرام للمدفوعين:</label><input type="text" class="input-field" value="${TELEGRAM_LINK}" onchange="updateTelegramLink(this.value)" placeholder="رابط قناة التلجرام"></div>`;
        }
        function updateFreeCourse(i, k, v) { FREE_COURSES[i][k] = v; saveCoursesData(); }
        function updatePaidCourse(i, k, v) { PAID_COURSES[i][k] = v; saveCoursesData(); }
        function deleteFreeCourse(i) { FREE_COURSES.splice(i, 1); saveCoursesData(); renderCoursesAdmin(); }
        function deletePaidCourse(i) { PAID_COURSES.splice(i, 1); saveCoursesData(); renderCoursesAdmin(); }
        function addFreeCourse() { FREE_COURSES.push({ id: Date.now(), title: 'كورس جديد', description: '', youtubeLink: '' }); saveCoursesData(); renderCoursesAdmin(); }
        function addPaidCourse() { PAID_COURSES.push({ id: Date.now(), title: 'كورس مدفوع جديد', description: '' }); saveCoursesData(); renderCoursesAdmin(); }
        function updateTelegramLink(v) { TELEGRAM_LINK = v; localStorage.setItem('telegramLink', v); }
        function saveCoursesData() { localStorage.setItem('freeCoursesData', JSON.stringify(FREE_COURSES)); localStorage.setItem('paidCoursesData', JSON.stringify(PAID_COURSES)); if (document.getElementById('section-courses').classList.contains('active')) renderCourses(); }
        function renderSocialLinksAdmin() { document.getElementById('socialLinksAdmin').innerHTML = Object.entries(SOCIAL_LINKS).map(([k, v]) => `<div style="margin-bottom:10px;display:flex;gap:8px;align-items:center;"><label style="font-weight:600;min-width:120px;color:var(--text-secondary);">${k}:</label><input type="text" class="input-field" value="${v}" onchange="updateSocialLink('${k}', this.value)" placeholder="الرابط"></div>`).join(''); }
        function updateSocialLink(k, v) { SOCIAL_LINKS[k] = v; localStorage.setItem('socialLinks', JSON.stringify(SOCIAL_LINKS)); if (document.getElementById('section-contact').classList.contains('active')) renderSocialLinks(); }
        function renderSocialLinks() {
            const icons = { facebook: 'fab fa-facebook fb', whatsapp: 'fab fa-whatsapp wa', customerService: 'fas fa-headset cs', telegram: 'fab fa-telegram tg', youtube: 'fab fa-youtube yt', instagram: 'fab fa-instagram ig' };
            const names = { facebook: 'فيسبوك', whatsapp: 'واتساب', customerService: 'خدمة العملاء', telegram: 'تلجرام', youtube: 'يوتيوب', instagram: 'إنستغرام' };
            document.getElementById('socialLinksContainer').innerHTML = Object.entries(SOCIAL_LINKS).map(([k, v]) => `<a href="${v}" target="_blank" class="social-card ${k==='customerService'?'cs':k}"><i class="${icons[k] || 'fas fa-link'}"></i><span style="font-weight:700;">${names[k] || k}</span><small style="color:var(--text-muted);font-size:11px;">اضغط للمتابعة</small></a>`).join('');
        }
        function renderCourses() {
            document.getElementById('freeCoursesList').innerHTML = FREE_COURSES.map(c => `<div class="course-card"><div><h4 style="color:#34d399;">🆓 ${c.title}</h4><p style="color:var(--text-muted);font-size:13px;">${c.description || ''}</p></div><a href="${c.youtubeLink}" target="_blank" class="btn btn-green btn-sm"><i class="fab fa-youtube"></i> شاهد على يوتيوب</a></div>`).join('');
            document.getElementById('paidCoursesList').innerHTML = PAID_COURSES.map(c => `<div class="course-card" style="border-right:3px solid var(--gold);"><div><h4 style="color:var(--gold-light);">💎 ${c.title}</h4><p style="color:var(--text-muted);font-size:13px;">${c.description || ''}</p></div><a href="${TELEGRAM_LINK}" target="_blank" class="btn btn-gold btn-sm"><i class="fab fa-telegram"></i> انضم للقناة</a></div>`).join('');
        }

        // ========== إعدادات المظهر ==========
        function toggleTheme() { document.body.classList.toggle('light-mode'); localStorage.setItem('theme', document.body.classList.contains('light-mode') ? 'light' : 'dark'); showToast('✅ تم تغيير الوضع', 'success'); }
        function updatePrimaryColor(c) { document.documentElement.style.setProperty('--gold', c); document.documentElement.style.setProperty('--gold-light', c); localStorage.setItem('primaryColor', c); }
        function changePrimaryColor() { const nc = prompt('أدخل اللون الجديد (مثال: #d4a853 أو #ff6b6b):', '#d4a853'); if (nc) { document.getElementById('primaryColorPicker').value = nc; updatePrimaryColor(nc); showToast('✅ تم تغيير اللون', 'success'); } }

        // ========== تهيئة ==========
        function init() {
            if (localStorage.getItem('theme') === 'light') document.body.classList.add('light-mode');
            const sc = localStorage.getItem('primaryColor'); if (sc) updatePrimaryColor(sc);
            const saved = JSON.parse(localStorage.getItem('accountData') || '{}');
            if (saved.name === ADMIN_CREDENTIALS.name && saved.phone === ADMIN_CREDENTIALS.phone && saved.email === ADMIN_CREDENTIALS.email) { isAdmin = true; document.getElementById('adminNavBtn').style.display = 'flex'; document.getElementById('chatWidget').style.display = 'none'; }
            loadAccountInfo(); renderCourses(); renderSocialLinks(); renderEpisodes();
            if (window.innerWidth <= 900) document.getElementById('sidebar').style.display = 'none';
        }

        document.addEventListener('keydown', function(e) { if (e.key === 'Escape') { closeZoomModal(); if (document.getElementById('chatWindow').style.display === 'flex') toggleChat(); } });
        window.addEventListener('resize', function() { if (window.innerWidth > 900) document.getElementById('sidebar').style.display = 'flex'; });

        window.showAllIds = () => { console.table(ALL_IDS.map((id, i) => ({ رقم: i+1, المعرف: id, كلمة_السر: ID_PASSWORD_MAP[id], الاسم: ID_NAMES[id] || '-', مستخدمة: USED_PASSWORDS[id] ? 'نعم' : 'لا' }))); };
        window.resetAllPasswords = () => { USED_PASSWORDS = {}; saveUsedPasswords(); console.log('✅ تم إعادة تعيين جميع كلمات السر'); };

        init();
        console.log('✅ النظام النهائي جاهز | مراسلة متكاملة | 100 معرف | إعدادات كاملة');
        console.log('👩‍🏫 المشرف: شيماء سعيد | للمراسلة: المستخدم يرى "خدمة العملاء" والمشرف يرى أسماء المستخدمين');
  