const API_BASE = 'http://localhost:3000';
let state = {
    isOpen: true,
    students: []
};

const appDiv = document.getElementById('app');

// 데이터 불러오기
async function loadData() {
    try {
        const settingsRes = await fetch(`${API_BASE}/settings`);
        const settings = await settingsRes.json();
        state.isOpen = settings.isOpen;

        const studentsRes = await fetch(`${API_BASE}/students`);
        state.students = await studentsRes.json();
    } catch (e) {
        console.error("데이터베이스 연결 실패:", e);
    }
}

async function renderLogin() {
    await loadData();
    appDiv.innerHTML = `
        <div class="container">
            <div class="header-image" style="text-align: center; margin-bottom: 24px;">
                <img src="cat.png" alt="Cute Cat" style="width: 120px; height: auto;">
            </div>
            <h1>수행평가 점수 조회</h1>
            <p class="subtitle">이름과 번호를 입력하여 점수를 확인하세요.</p>
            
            <div class="form-group">
                <label for="name">이름</label>
                <input type="text" id="name" placeholder="예: 홍길동">
            </div>
            
            <div class="form-group">
                <label for="number">번호</label>
                <input type="number" id="number" placeholder="예: 1">
            </div>
            
            <p id="error-msg" class="error-message">이름 또는 번호를 확인해주세요.</p>
            
            <button onclick="handleLogin()">조회하기</button>
            
            <a href="#" class="admin-link" onclick="renderAdminLogin(); return false;">선생님으로 로그인</a>
        </div>
    `;
}

function handleLogin() {
    const name = document.getElementById('name').value.trim();
    const number = document.getElementById('number').value.trim();
    const errorMsg = document.getElementById('error-msg');
    
    if (!state.isOpen) {
        errorMsg.textContent = "현재 수행평가 점수 조회 기간이 아닙니다.";
        errorMsg.style.display = 'block';
        return;
    }

    const student = state.students.find(s => s.name === name && String(s.number) === String(number));
    
    if (student) {
        renderScores(student);
    } else {
        errorMsg.textContent = "일치하는 학생 정보가 없습니다.";
        errorMsg.style.display = 'block';
    }
}

function getComment(score) {
    if (score >= 90) return "잘했어요. 열심히 했군요.";
    if (score >= 70) return "괜찮아요. 틀린 부분을 복습해봐요.";
    return "아쉬워요. 조금만 더 노력하면 좋을 거 같아요.";
}

function renderScores(student) {
    const scoresHtml = student.scores.map(s => {
        const comment = getComment(s.score);
        return `
            <div class="score-card">
                <div class="score-info">
                    <h3>${s.subject}</h3>
                    <p>수행평가 최종 점수</p>
                    <div class="score-comment" style="margin-top: 8px; font-size: 14px; font-weight: 500; color: #4b5563; background: #f9fafb; padding: 8px; border-radius: 8px;">
                        💬 ${comment}
                    </div>
                </div>
                <div class="score-value">${s.score}점</div>
            </div>
        `;
    }).join('');

    appDiv.innerHTML = `
        <div class="container">
            <div class="header-image" style="text-align: center; margin-bottom: 20px;">
                <img src="cat.png" alt="Cute Cat" style="width: 80px; height: auto;">
            </div>
            <h1>${student.name} 학생의 점수</h1>
            <p class="subtitle">학번: ${student.number}번</p>
            
            ${scoresHtml}
            
            <button class="back-btn" onclick="renderLogin()">돌아가기</button>
        </div>
    `;
}

function renderAdminLogin() {
    appDiv.innerHTML = `
        <div class="container">
            <div class="header-image" style="text-align: center; margin-bottom: 20px;">
                <img src="cat.png" alt="Cute Cat" style="width: 80px; height: auto;">
            </div>
            <h1>선생님 로그인</h1>
            <p class="subtitle">관리자 비밀번호를 입력해주세요.</p>
            
            <div class="form-group">
                <label for="admin-pw">비밀번호</label>
                <input type="password" id="admin-pw" placeholder="비밀번호 입력">
            </div>
            <p id="admin-error" class="error-message">비밀번호가 틀렸습니다.</p>
            
            <button onclick="handleAdminLogin()">로그인</button>
            <a href="#" class="admin-link" onclick="renderLogin(); return false;">학생 페이지로 돌아가기</a>
        </div>
    `;
}

function handleAdminLogin() {
    const pw = document.getElementById('admin-pw').value;
    if (pw === '1234') {
        renderAdminDashboard();
    } else {
        document.getElementById('admin-error').style.display = 'block';
    }
}

async function renderAdminDashboard() {
    await loadData();
    appDiv.innerHTML = `
        <div class="container" style="max-width: 500px;">
            <div class="header-image" style="text-align: center; margin-bottom: 16px;">
                <img src="cat.png" alt="Cute Cat" style="width: 80px; height: auto;">
            </div>
            <h1>관리자 대시보드</h1>
            
            <div class="toggle-container" style="margin-bottom: 16px;">
                <div>
                    <h3 style="font-size: 15px; margin-bottom: 4px;">조회 기능 활성화</h3>
                    <p style="font-size: 13px; color: var(--text-muted);">학생들이 점수를 조회할 수 있게 합니다.</p>
                </div>
                <label class="switch">
                    <input type="checkbox" id="toggle-open" ${state.isOpen ? 'checked' : ''} onchange="toggleStatus(this)">
                    <span class="slider"></span>
                </label>
            </div>

            <div class="admin-section" style="background: #fff; padding: 16px; border-radius: 12px; border: 1px solid var(--border-color); margin-bottom: 16px;">
                <h3 style="margin-bottom: 12px; font-size: 15px;">학생 명단 추가</h3>
                <div class="add-student-form">
                    <input type="text" id="new-name" placeholder="이름" style="margin-bottom: 8px;">
                    <input type="number" id="new-number" placeholder="번호" style="margin-bottom: 8px;">
                    <input type="text" id="new-subject" placeholder="과목명 (예: 수학)" style="margin-bottom: 8px;">
                    <input type="number" id="new-score" placeholder="점수" style="margin-bottom: 12px;">
                    <button onclick="addStudent()" style="background: var(--text-main); font-size: 14px; padding: 10px;">학생 추가하기</button>
                </div>
            </div>
            
            <div class="admin-section" style="margin-bottom: 24px;">
                <h3 style="font-size: 15px; margin-bottom: 8px;">등록된 학생 수: ${state.students.length}명</h3>
                <div class="student-list" style="max-height: 150px; overflow-y: auto; font-size: 13px; background: #f9fafb; padding: 12px; border-radius: 8px;">
                    ${state.students.map(s => `
                        <div style="padding: 4px 0; border-bottom: 1px solid #e5e7eb;">
                            <strong>${s.number}번 ${s.name}</strong> - ${s.scores.map(sc => `${sc.subject}(${sc.score}점)`).join(', ')}
                        </div>
                    `).join('')}
                </div>
            </div>

            <button class="back-btn" onclick="renderLogin()" style="margin-top:0;">로그아웃</button>
        </div>
    `;
}

async function toggleStatus(checkbox) {
    const newStatus = checkbox.checked;
    try {
        await fetch(`${API_BASE}/settings`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isOpen: newStatus })
        });
        state.isOpen = newStatus;
        alert(state.isOpen ? '점수 조회가 활성화되었습니다.' : '점수 조회가 비활성화되었습니다.');
    } catch (e) {
        alert("상태 변경 실패. 서버를 확인해주세요.");
        checkbox.checked = !newStatus;
    }
}

async function addStudent() {
    const name = document.getElementById('new-name').value.trim();
    const number = document.getElementById('new-number').value.trim();
    const subject = document.getElementById('new-subject').value.trim();
    const score = parseInt(document.getElementById('new-score').value.trim());

    if (!name || !number || !subject || isNaN(score)) {
        alert("모든 필드를 올바르게 입력해주세요.");
        return;
    }

    // 이름과 학번이 같은 학생이 이미 있는지 확인 (점수 추가)
    const existing = state.students.find(s => s.name === name && String(s.number) === String(number));
    
    try {
        if (existing) {
            existing.scores.push({ subject, score });
            await fetch(`${API_BASE}/students/${existing.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(existing)
            });
        } else {
            const newStudent = {
                name,
                number,
                scores: [{ subject, score }]
            };
            await fetch(`${API_BASE}/students`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newStudent)
            });
        }
        alert('학생 성적이 성공적으로 추가되었습니다!');
        renderAdminDashboard(); // 새로고침
    } catch (e) {
        alert("학생 추가 실패. 서버를 확인해주세요.");
    }
}

// 시작
renderLogin();
