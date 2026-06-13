import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";
import { getFirestore, collection, getDocs, addDoc, updateDoc, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA1zGws9l1_cwasuevW9nkqq1edyK1uD30",
  authDomain: "todolist-ebd9d.firebaseapp.com",
  projectId: "todolist-ebd9d",
  storageBucket: "todolist-ebd9d.firebasestorage.app",
  messagingSenderId: "195222605705",
  appId: "1:195222605705:web:404f4038096a055734db58",
  measurementId: "G-4B4NPHJXZT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

let state = {
    isOpen: true,
    students: []
};

const appDiv = document.getElementById('app');

// 데이터 불러오기
async function loadData() {
    try {
        const settingsRef = doc(db, "settings", "config");
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
            state.isOpen = settingsSnap.data().isOpen;
        } else {
            await setDoc(settingsRef, { isOpen: true });
            state.isOpen = true;
        }

        const studentsSnap = await getDocs(collection(db, "students"));
        const tempStudents = [];
        studentsSnap.forEach((doc) => {
            tempStudents.push({ id: doc.id, ...doc.data() });
        });
        state.students = tempStudents;
    } catch (e) {
        console.error("Firebase 연결 에러:", e);
    }
}

// Global scope bindings for module mode
window.handleLogin = handleLogin;
window.renderAdminLogin = renderAdminLogin;
window.renderLogin = renderLogin;
window.handleAdminLogin = handleAdminLogin;
window.toggleStatus = toggleStatus;
window.bulkAddStudents = bulkAddStudents;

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
                    <div class="score-comment">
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
                <input type="password" id="admin-pw" placeholder="비밀번호 입력" autocomplete="new-password">
            </div>
            <p id="admin-error" class="error-message">비밀번호가 틀렸습니다.</p>
            
            <button onclick="handleAdminLogin()">로그인</button>
            <a href="#" class="admin-link" onclick="renderLogin(); return false;">학생 페이지로 돌아가기</a>
        </div>
    `;
}

function handleAdminLogin() {
    const pw = document.getElementById('admin-pw').value;
    if (pw === '1023') {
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
                <h3 style="margin-bottom: 12px; font-size: 15px;">일괄 학생 추가 (엑셀 복사/붙여넣기)</h3>
                <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">
                    이름, 번호, 과목명, 점수 순서로 쉼표(,)나 탭(Tab)으로 구분하여 여러 명을 한 번에 입력하세요. 엑셀에서 복사해 바로 붙여넣을 수 있습니다.
                </p>
                <textarea id="bulk-input" rows="5" style="width: 100%; padding: 8px; border-radius: 8px; border: 1px solid var(--border-color); margin-bottom: 12px; font-family: inherit; font-size: 13px;" placeholder="예시:\n홍길동, 1, 수학, 95\n이영희, 3, 과학, 88"></textarea>
                <button onclick="bulkAddStudents()" style="background: var(--text-main); font-size: 14px; padding: 10px;">명단 일괄 추가하기</button>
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
        const settingsRef = doc(db, "settings", "config");
        await setDoc(settingsRef, { isOpen: newStatus });
        state.isOpen = newStatus;
        alert(state.isOpen ? '점수 조회가 활성화되었습니다.' : '점수 조회가 비활성화되었습니다.');
    } catch (e) {
        alert("상태 변경 실패. Firebase 설정 및 규칙을 확인해주세요.");
        checkbox.checked = !newStatus;
        console.error(e);
    }
}

async function bulkAddStudents() {
    const text = document.getElementById('bulk-input').value.trim();
    if (!text) {
        alert("추가할 명단과 점수를 입력해주세요.");
        return;
    }

    const lines = text.split('\n');
    let successCount = 0;
    let failCount = 0;

    for (const line of lines) {
        const parts = line.split(/[,\t]+/).map(p => p.trim()).filter(p => p);
        if (parts.length < 4) {
            failCount++;
            continue;
        }

        const [name, number, subject, scoreStr] = parts;
        const score = parseInt(scoreStr);

        if (isNaN(score)) {
            failCount++;
            continue;
        }

        const existing = state.students.find(s => s.name === name && String(s.number) === String(number));
        
        try {
            if (existing) {
                existing.scores.push({ subject, score });
                const studentRef = doc(db, "students", existing.id);
                await updateDoc(studentRef, { scores: existing.scores });
            } else {
                const newStudent = {
                    name,
                    number,
                    scores: [{ subject, score }]
                };
                const docRef = await addDoc(collection(db, "students"), newStudent);
                newStudent.id = docRef.id;
                state.students.push(newStudent);
            }
            successCount++;
        } catch (e) {
            console.error("학생 추가 오류:", e);
            failCount++;
        }
    }

    alert(`일괄 추가 완료!\n성공: ${successCount}건\n실패(또는 무시): ${failCount}건`);
    document.getElementById('bulk-input').value = '';
    renderAdminDashboard();
}

// 시작
renderLogin();
