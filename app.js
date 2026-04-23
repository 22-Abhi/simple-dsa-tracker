// Initial Data Structure with Subtopics
const DEFAULT_DATA = [
    {
        id: 'cat-1',
        name: 'Binary Search',
        subtopics: [
            {
                id: 'sub-1-1',
                name: 'Binary Search on Answer',
                questions: [
                    { id: 'q-1-1', title: 'Digits Sequence (Hard Edition)', link: '#', difficulty: 'Hard', completed: false },
                    { id: 'q-1-2', title: 'Aggressive cows', link: '#', difficulty: 'Medium', completed: false },
                    { id: 'q-1-3', title: 'Ugly Number III', link: '#', difficulty: 'Medium', completed: false }
                ]
            },
            {
                id: 'sub-1-2',
                name: 'Binary Search on Every Start',
                questions: [
                    { id: 'q-1-4', title: 'Find First and Last Position', link: '#', difficulty: 'Medium', completed: false }
                ]
            }
        ]
    },
    {
        id: 'cat-2',
        name: 'Two Pointer',
        subtopics: [
            {
                id: 'sub-2-1',
                name: 'Two Pointer Basics',
                questions: [
                    { id: 'q-2-1', title: 'Two Sum II', link: '#', difficulty: 'Medium', completed: true }
                ]
            }
        ]
    }
];

// App State
let state = {
    data: [],
    currentView: 'categories', // 'categories' or 'topic'
    currentCategoryId: null,
    currentSubtopicId: null,
    modalMode: 'category' // 'category', 'subtopic', 'question'
};

// DOM Elements
const els = {
    pageTitle: document.getElementById('page-title'),
    addCategoryBtn: document.getElementById('add-category-btn'),
    topbarActions: document.getElementById('topbar-actions'),
    categoriesList: document.getElementById('categories-list'),
    topicView: document.getElementById('topic-view'),
    subtopicsContainer: document.getElementById('subtopics-container'),
    backBtn: document.getElementById('back-btn'),
    navDashboard: document.getElementById('nav-dashboard'),
    
    // Modal
    modalOverlay: document.getElementById('modal-overlay'),
    closeModalBtn: document.getElementById('close-modal'),
    cancelBtn: document.getElementById('cancel-btn'),
    addForm: document.getElementById('add-form'),
    modalTitle: document.getElementById('modal-title'),
    
    // Input Groups
    catInputGroup: document.getElementById('category-input-group'),
    subInputGroup: document.getElementById('subtopic-input-group'),
    qInputGroup: document.getElementById('question-input-group'),
    
    // Inputs
    catNameInput: document.getElementById('category-name'),
    subNameInput: document.getElementById('subtopic-name'),
    qTitleInput: document.getElementById('question-title'),
    qLinkInput: document.getElementById('question-link'),
    qDiffInput: document.getElementById('question-difficulty')
};

// Initialization
function init() {
    loadData();
    renderCategories();
    setupEventListeners();
}

// Data Management
function loadData() {
    const saved = localStorage.getItem('algoTrackerData2'); // changed key to avoid conflict with old schema
    if (saved) {
        state.data = JSON.parse(saved);
    } else {
        state.data = JSON.parse(JSON.stringify(DEFAULT_DATA));
        saveData();
    }
}

function saveData() {
    localStorage.setItem('algoTrackerData2', JSON.stringify(state.data));
}

function getCategory(id) {
    return state.data.find(c => c.id === id);
}

function getSubtopic(catId, subId) {
    const cat = getCategory(catId);
    if (!cat) return null;
    return cat.subtopics.find(s => s.id === subId);
}

// Rendering
function renderCategories() {
    els.categoriesList.innerHTML = '';
    els.pageTitle.textContent = 'Classical Sheets';
    els.addCategoryBtn.style.display = 'inline-flex';
    
    // Hide 'Add Subtopic' if it exists in topbar (will recreate below)
    const addSubBtn = document.getElementById('add-subtopic-btn');
    if(addSubBtn) addSubBtn.remove();
    
    if (state.data.length === 0) {
        els.categoriesList.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-folder-open"></i>
                <h3>No Sheets Yet</h3>
                <p>Click "Add Sheet" to create your first sheet.</p>
            </div>
        `;
        return;
    }

    state.data.forEach(category => {
        // Calculate totals across subtopics
        let totalCount = 0;
        let completedCount = 0;
        
        category.subtopics.forEach(sub => {
            totalCount += sub.questions.length;
            completedCount += sub.questions.filter(q => q.completed).length;
        });
        
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-info">
                <h3>${category.name}</h3>
                <p>Total No. Of Questions: <strong>${totalCount}</strong></p>
                ${totalCount > 0 ? `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-secondary)">Completed: ${completedCount}/${totalCount}</p>` : ''}
            </div>
            <div class="card-actions">
                <button class="start-btn">Start Solving</button>
            </div>
        `;
        
        card.addEventListener('click', () => {
            openCategory(category.id);
        });
        
        els.categoriesList.appendChild(card);
    });
}

function renderTopicView(categoryId) {
    const category = getCategory(categoryId);
    if (!category) return;
    
    els.subtopicsContainer.innerHTML = '';
    els.pageTitle.textContent = category.name;
    els.addCategoryBtn.style.display = 'none'; // hide add category
    
    // Create Add Subtopic Button
    const addSubBtn = document.getElementById('add-subtopic-btn') || document.createElement('button');
    addSubBtn.id = 'add-subtopic-btn';
    addSubBtn.className = 'btn-primary';
    addSubBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Subtopic';
    addSubBtn.onclick = () => openModal('subtopic', categoryId);
    if(!document.getElementById('add-subtopic-btn')) {
        els.topbarActions.appendChild(addSubBtn);
    }
    
    if (category.subtopics.length === 0) {
        els.subtopicsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-folder"></i>
                <h3>No Subtopics</h3>
                <p>Add a subtopic to start organizing your questions.</p>
            </div>
        `;
        return;
    }

    category.subtopics.forEach(sub => {
        const total = sub.questions.length;
        const completed = sub.questions.filter(q => q.completed).length;
        
        const subSection = document.createElement('div');
        subSection.className = 'subtopic-section';
        
        // Header
        const header = document.createElement('div');
        header.className = 'subtopic-header';
        header.innerHTML = `
            <div class="subtopic-title-area">
                <div class="subtopic-title">${sub.name}</div>
                <i class="fa-solid fa-chevron-down subtopic-chevron"></i>
            </div>
            <div class="subtopic-actions">
                <div class="subtopic-progress">${completed}/${total}</div>
                <button class="btn-secondary" style="padding: 0.25rem 0.75rem; font-size: 0.8rem;" onclick="event.stopPropagation(); openModal('question', '${category.id}', '${sub.id}')">
                    <i class="fa-solid fa-plus"></i> Add Question
                </button>
            </div>
        `;
        
        // Questions Container
        const qContainer = document.createElement('div');
        qContainer.className = 'subtopic-questions';
        
        if (total > 0) {
            const table = document.createElement('table');
            table.className = 'questions-table';
            table.innerHTML = `
                <thead>
                    <tr>
                        <th width="50">#</th>
                        <th>Problem Name</th>
                        <th width="120">Difficulty</th>
                        <th width="80">Status</th>
                        <th width="60"></th>
                    </tr>
                </thead>
                <tbody></tbody>
            `;
            
            const tbody = table.querySelector('tbody');
            
            sub.questions.forEach((q, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>
                        <a href="${q.link}" target="_blank" class="q-title">
                            ${q.title} <i class="fa-solid fa-arrow-up-right-from-square"></i>
                        </a>
                    </td>
                    <td><span class="badge ${q.difficulty.toLowerCase()}">${q.difficulty}</span></td>
                    <td>
                        <div class="q-status ${q.completed ? 'completed' : ''}" data-cat="${category.id}" data-sub="${sub.id}" data-q="${q.id}">
                            <i class="fa-solid fa-check"></i>
                        </div>
                    </td>
                    <td>
                        <button class="action-icon delete-q" data-cat="${category.id}" data-sub="${sub.id}" data-q="${q.id}">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            
            qContainer.appendChild(table);
        } else {
            qContainer.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-secondary); font-size: 0.9rem;">No questions yet.</div>`;
        }
        
        // Toggle Accordion
        header.addEventListener('click', (e) => {
            // Prevent toggle if clicking inside the actions area (Add Question button)
            if(e.target.closest('.subtopic-actions')) return;
            subSection.classList.toggle('collapsed');
        });
        
        subSection.appendChild(header);
        subSection.appendChild(qContainer);
        els.subtopicsContainer.appendChild(subSection);
    });
    
    // Bind Events for newly created elements
    document.querySelectorAll('.q-status').forEach(el => {
        el.addEventListener('click', (e) => {
            const btn = e.currentTarget;
            toggleQuestionStatus(btn.dataset.cat, btn.dataset.sub, btn.dataset.q);
        });
    });
    
    document.querySelectorAll('.delete-q').forEach(el => {
        el.addEventListener('click', (e) => {
            const btn = e.currentTarget;
            deleteQuestion(btn.dataset.cat, btn.dataset.sub, btn.dataset.q);
        });
    });
}

// Actions
function openCategory(id) {
    state.currentView = 'topic';
    state.currentCategoryId = id;
    
    els.categoriesList.style.display = 'none';
    els.topicView.style.display = 'block';
    
    renderTopicView(id);
}

function closeCategory() {
    state.currentView = 'categories';
    state.currentCategoryId = null;
    state.currentSubtopicId = null;
    
    els.topicView.style.display = 'none';
    els.categoriesList.style.display = 'grid';
    
    renderCategories();
}

function toggleQuestionStatus(catId, subId, qId) {
    const sub = getSubtopic(catId, subId);
    if (!sub) return;
    const q = sub.questions.find(x => x.id === qId);
    if (q) {
        q.completed = !q.completed;
        saveData();
        renderTopicView(catId);
    }
}

function deleteQuestion(catId, subId, qId) {
    if(confirm('Are you sure you want to delete this question?')) {
        const sub = getSubtopic(catId, subId);
        if (!sub) return;
        sub.questions = sub.questions.filter(x => x.id !== qId);
        saveData();
        renderTopicView(catId);
    }
}

// Modal Management
// mode can be: 'category', 'subtopic', 'question'
window.openModal = function(mode, catId = null, subId = null) {
    state.modalMode = mode;
    
    if (mode === 'category') {
        els.modalTitle.textContent = 'Add Sheet';
        els.catInputGroup.style.display = 'flex';
        els.subInputGroup.style.display = 'none';
        els.qInputGroup.style.display = 'none';
        
        els.catNameInput.required = true;
        els.subNameInput.required = false;
        els.qTitleInput.required = false;
    } 
    else if (mode === 'subtopic') {
        state.currentCategoryId = catId;
        els.modalTitle.textContent = 'Add Subtopic';
        els.catInputGroup.style.display = 'none';
        els.subInputGroup.style.display = 'flex';
        els.qInputGroup.style.display = 'none';
        
        els.catNameInput.required = false;
        els.subNameInput.required = true;
        els.qTitleInput.required = false;
    }
    else if (mode === 'question') {
        state.currentCategoryId = catId;
        state.currentSubtopicId = subId;
        els.modalTitle.textContent = 'Add Question';
        els.catInputGroup.style.display = 'none';
        els.subInputGroup.style.display = 'none';
        els.qInputGroup.style.display = 'flex';
        
        els.catNameInput.required = false;
        els.subNameInput.required = false;
        els.qTitleInput.required = true;
    }
    
    els.addForm.reset();
    els.modalOverlay.classList.add('active');
}

function closeModal() {
    els.modalOverlay.classList.remove('active');
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    if (state.modalMode === 'category') {
        const name = els.catNameInput.value.trim();
        if (name) {
            state.data.push({
                id: 'cat-' + Date.now(),
                name: name,
                subtopics: []
            });
            saveData();
            renderCategories();
        }
    } 
    else if (state.modalMode === 'subtopic') {
        const name = els.subNameInput.value.trim();
        if (name) {
            const cat = getCategory(state.currentCategoryId);
            cat.subtopics.push({
                id: 'sub-' + Date.now(),
                name: name,
                questions: []
            });
            saveData();
            renderTopicView(state.currentCategoryId);
        }
    }
    else if (state.modalMode === 'question') {
        const title = els.qTitleInput.value.trim();
        const link = els.qLinkInput.value.trim() || '#';
        const difficulty = els.qDiffInput.value;
        
        if (title) {
            const sub = getSubtopic(state.currentCategoryId, state.currentSubtopicId);
            sub.questions.push({
                id: 'q-' + Date.now(),
                title: title,
                link: link,
                difficulty: difficulty,
                completed: false
            });
            saveData();
            renderTopicView(state.currentCategoryId);
        }
    }
    
    closeModal();
}

// Event Listeners Setup
function setupEventListeners() {
    els.addCategoryBtn.addEventListener('click', () => openModal('category'));
    els.backBtn.addEventListener('click', closeCategory);
    els.navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        closeCategory();
    });
    els.closeModalBtn.addEventListener('click', closeModal);
    els.cancelBtn.addEventListener('click', closeModal);
    els.addForm.addEventListener('submit', handleFormSubmit);
    
    // Close modal on outside click
    els.modalOverlay.addEventListener('click', (e) => {
        if (e.target === els.modalOverlay) {
            closeModal();
        }
    });
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
