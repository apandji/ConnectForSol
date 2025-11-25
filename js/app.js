// Main application logic

// App state
let appState = {
    currentUserId: null,
    allUsers: [],
    currentQuestionIndex: 0,
    currentAnswers: {},
    currentScreen: 'user-selection', // 'user-selection', 'questions', 'playground'
    friendsOnlyMode: false,
    selectedResultIndex: 0 // For D-pad navigation
};

// DOM elements
const screens = {
    userSelection: document.getElementById('user-selection-screen'),
    newConnection: document.getElementById('new-connection-screen'),
    question: document.getElementById('question-screen'),
    playground: document.getElementById('playground-screen')
};

const buttons = {
    btnA: document.getElementById('btn-a'),
    btnB: document.getElementById('btn-b'),
    questionsMode: document.getElementById('questions-mode-btn'),
    playgroundMode: document.getElementById('playground-mode-btn'),
    allUsers: document.getElementById('all-users-btn'),
    friendsOnly: document.getElementById('friends-only-btn')
};

const dpad = {
    up: document.querySelector('.dpad-up'),
    down: document.querySelector('.dpad-down'),
    left: document.querySelector('.dpad-left'),
    right: document.querySelector('.dpad-right')
};

// Initialize app
async function init() {
    try {
        let usersData = null;
        
        // Try to load from embedded data first (works with file://)
        if (typeof USERS_DATA !== 'undefined' && Array.isArray(USERS_DATA)) {
            usersData = USERS_DATA;
            console.log('Loaded users from embedded data');
        } else {
            // Fallback: try to fetch from users.json (works with http://)
            try {
                const response = await fetch('users.json');
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                usersData = await response.json();
                console.log('Loaded users from users.json');
            } catch (fetchError) {
                // If fetch fails and no embedded data, show error
                throw new Error('Could not load user data. Please ensure users.json exists or embedded data is available.');
            }
        }
        
        // Validate data structure
        if (!Array.isArray(usersData) || usersData.length === 0) {
            throw new Error('Invalid users data format: expected non-empty array');
        }
        
        appState.allUsers = usersData;
        
        // Populate user selection screen
        populateUserSelection();
        
        // Check if there's a current user in localStorage
        const savedUserId = getCurrentUserId();
        if (savedUserId && appState.allUsers.find(u => u.id === savedUserId)) {
            // User was previously selected, show playground or questions
            appState.currentUserId = savedUserId;
            const hasCompleted = hasCompletedQuestions(savedUserId);
            if (hasCompleted) {
                showPlayground();
            } else {
                showQuestions();
            }
        } else {
            // Show user selection screen
            showScreen('user-selection');
        }
        
        // Set up event listeners
        setupEventListeners();
        
    } catch (error) {
        console.error('Error loading users:', error);
        console.error('Error details:', {
            message: error.message,
            stack: error.stack,
            url: window.location.href
        });
        
        // Show more helpful error message
        const errorMsg = `Failed to load user data.\n\nError: ${error.message}\n\nPlease ensure:\n1. The server is running\n2. users.json exists in the root directory\n3. You're accessing via http://localhost:8000\n\nRefresh the page to try again.`;
        alert(errorMsg);
        
        // Show error in the UI instead of blank screen
        const userSelectionScreen = document.getElementById('user-selection-screen');
        if (userSelectionScreen) {
            userSelectionScreen.innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 20px; text-align: center;">
                    <h2 class="screen-title" style="color: #e74c3c; margin-bottom: 20px;">Error Loading Data</h2>
                    <p style="color: #0f380f; margin-bottom: 10px;">${error.message}</p>
                    <p style="color: #0f380f; font-size: 12px; margin-top: 20px;">Please check the browser console for more details.</p>
                    <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #8bac0f; border: 3px solid #0f380f; border-radius: 8px; color: #0f380f; font-weight: bold; cursor: pointer; font-family: 'Courier New', monospace;">Reload Page</button>
                </div>
            `;
            showScreen('user-selection');
        }
    }
}

// Populate user selection screen with users from JSON
function populateUserSelection() {
    const userList = document.querySelector('.user-list');
    userList.innerHTML = '';
    
    appState.allUsers.forEach(user => {
        const userItem = document.createElement('div');
        userItem.className = 'user-item';
        userItem.dataset.userId = user.id;
        
        userItem.innerHTML = `
            <img src="${user.avatarGIF}" alt="${user.name}" class="user-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
            <div class="user-avatar-fallback" style="display:none; width:50px; height:50px; background:#90D6FF; border:2px solid #2A3E6E; border-radius:4px; margin-bottom:5px;"></div>
            <span class="user-name">${user.name}</span>
        `;
        
        userItem.addEventListener('click', () => selectUser(user.id));
        userList.appendChild(userItem);
    });
}

// Select a user
function selectUser(userId) {
    appState.currentUserId = userId;
    setCurrentUserId(userId);
    
    // Load existing answers if any
    const existingAnswers = getUserAnswers(userId);
    if (existingAnswers) {
        appState.currentAnswers = existingAnswers;
    } else {
        appState.currentAnswers = {};
    }
    
    // Check if user has completed questions
    const hasCompleted = hasCompletedQuestions(userId);
    
    if (hasCompleted) {
        showPlayground();
    } else {
        showQuestions();
    }
}

// Show a specific screen
function showScreen(screenName) {
    // Hide all screens
    Object.values(screens).forEach(screen => {
        if (screen) {
            screen.classList.remove('active');
        }
    });
    
    // Show selected screen
    if (screenName === 'user-selection') {
        screens.userSelection.classList.add('active');
    } else if (screenName === 'new-connection') {
        screens.newConnection.classList.add('active');
    } else if (screenName === 'questions') {
        screens.question.classList.add('active');
    } else if (screenName === 'playground') {
        screens.playground.classList.add('active');
    }
    
    appState.currentScreen = screenName;
    
    // Update navigation buttons
    updateNavigationButtons();
}

// Update navigation button states
function updateNavigationButtons() {
    if (appState.currentScreen === 'questions') {
        buttons.questionsMode.classList.add('active');
        buttons.playgroundMode.classList.remove('active');
    } else if (appState.currentScreen === 'playground') {
        buttons.playgroundMode.classList.add('active');
        buttons.questionsMode.classList.remove('active');
    }
}

// Show questions screen
function showQuestions() {
    appState.currentQuestionIndex = 0;
    // First show new connection screen, then transition to questions
    showScreen('new-connection');
    
    // After 2 seconds, move to questions
    setTimeout(() => {
        showScreen('questions');
        displayQuestion();
    }, 2000);
}

// Display current question
function displayQuestion() {
    if (appState.currentQuestionIndex >= QUESTIONS.length) {
        // All questions answered, save and go to playground
        saveUserAnswers(appState.currentUserId, appState.currentAnswers);
        showPlayground();
        return;
    }
    
    const question = QUESTIONS[appState.currentQuestionIndex];
    const questionNumber = appState.currentQuestionIndex + 1;
    
    document.getElementById('current-q').textContent = questionNumber;
    document.getElementById('question-text').textContent = question.text;
    document.getElementById('answer-a-text').textContent = question.optionA;
    document.getElementById('answer-b-text').textContent = question.optionB;
    
    // Highlight previously selected answer if exists
    const questionKey = `q${questionNumber}`;
    const selectedAnswer = appState.currentAnswers[questionKey];
    
    document.querySelectorAll('.answer-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    if (selectedAnswer === 'A') {
        document.querySelector('.answer-a').classList.add('selected');
    } else if (selectedAnswer === 'B') {
        document.querySelector('.answer-b').classList.add('selected');
    }
}

// Answer a question
function answerQuestion(answer) {
    const questionNumber = appState.currentQuestionIndex + 1;
    const questionKey = `q${questionNumber}`;
    
    appState.currentAnswers[questionKey] = answer;
    
    // Visual feedback
    document.querySelectorAll('.answer-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    if (answer === 'A') {
        document.querySelector('.answer-a').classList.add('selected');
    } else {
        document.querySelector('.answer-b').classList.add('selected');
    }
    
    // Move to next question after a short delay
    setTimeout(() => {
        appState.currentQuestionIndex++;
        displayQuestion();
    }, 300);
}

// Show playground screen
function showPlayground() {
    showScreen('playground');
    displayResults();
}

// Display results in playground
function displayResults() {
    if (!appState.currentUserId) return;
    
    const currentUserAnswers = getUserAnswers(appState.currentUserId);
    if (!currentUserAnswers) {
        // No answers yet, show empty state
        document.getElementById('results-list').innerHTML = '<p style="text-align:center; color:#0f380f;">Complete questions to see matches!</p>';
        return;
    }
    
    // Calculate matches
    const matches = calculateMatches(
        appState.currentUserId,
        appState.allUsers,
        currentUserAnswers
    );
    
    // Filter to friends only if in friends-only mode
    let displayMatches = matches;
    if (appState.friendsOnlyMode) {
        const friendsList = getFriendsList(appState.currentUserId);
        displayMatches = matches.filter(m => 
            m.id === appState.currentUserId || friendsList.includes(m.id)
        );
    }
    
    // Render results
    const resultsList = document.getElementById('results-list');
    resultsList.innerHTML = '';
    
    if (displayMatches.length === 0) {
        resultsList.innerHTML = '<p style="text-align:center; color:#0f380f;">No matches found!</p>';
        return;
    }
    
    const friendsList = getFriendsList(appState.currentUserId);
    
    displayMatches.forEach((user, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        resultItem.dataset.userId = user.id;
        resultItem.dataset.index = index;
        
        if (user.id === appState.currentUserId) {
            resultItem.classList.add('current-user');
        }
        
        const isFriend = friendsList.includes(user.id);
        if (isFriend) {
            resultItem.classList.add('is-friend');
        }
        
        resultItem.innerHTML = `
            <img src="${user.avatarGIF}" alt="${user.name}" class="result-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
            <div class="result-avatar-fallback" style="display:none; width:40px; height:40px; background:#90D6FF; border:2px solid #2A3E6E; border-radius:4px; flex-shrink:0;"></div>
            <div class="result-info">
                <span class="result-name">${user.name}${user.id === appState.currentUserId ? ' (You)' : ''}</span>
                <span class="result-match">${Math.round(user.matchPercentage)}% Match</span>
            </div>
            <div class="friend-indicator">★</div>
        `;
        
        // Click to toggle friend
        resultItem.addEventListener('click', () => toggleFriendResult(user.id, resultItem));
        
        resultsList.appendChild(resultItem);
    });
    
    // Reset selected index for D-pad navigation
    appState.selectedResultIndex = 0;
    updateSelectedResult();
}

// Toggle friend status for a result
function toggleFriendResult(userId, resultElement) {
    if (userId === appState.currentUserId) return; // Can't friend yourself
    
    const isNowFriend = toggleFriend(appState.currentUserId, userId);
    
    if (isNowFriend) {
        resultElement.classList.add('is-friend');
    } else {
        resultElement.classList.remove('is-friend');
    }
    
    // If in friends-only mode, refresh the list
    if (appState.friendsOnlyMode) {
        displayResults();
    }
}

// Update selected result for D-pad navigation
function updateSelectedResult() {
    const resultItems = document.querySelectorAll('.result-item');
    resultItems.forEach((item, index) => {
        item.classList.remove('selected');
        if (index === appState.selectedResultIndex) {
            item.classList.add('selected');
            // Scroll into view
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });
}

// Navigate results with D-pad
function navigateResults(direction) {
    const resultItems = document.querySelectorAll('.result-item');
    if (resultItems.length === 0) return;
    
    switch (direction) {
        case 'up':
            appState.selectedResultIndex = Math.max(0, appState.selectedResultIndex - 1);
            break;
        case 'down':
            appState.selectedResultIndex = Math.min(resultItems.length - 1, appState.selectedResultIndex + 1);
            break;
    }
    
    updateSelectedResult();
}

// Setup event listeners
function setupEventListeners() {
    // A button - answer A or confirm
    buttons.btnA.addEventListener('click', () => {
        if (appState.currentScreen === 'questions') {
            answerQuestion('A');
        }
    });
    
    // B button - answer B or go back
    buttons.btnB.addEventListener('click', () => {
        if (appState.currentScreen === 'questions') {
            answerQuestion('B');
        } else if (appState.currentScreen === 'playground') {
            // Could go back to questions or user selection
        }
    });
    
    // Mode navigation buttons
    buttons.questionsMode.addEventListener('click', () => {
        if (appState.currentUserId) {
            showQuestions();
        }
    });
    
    buttons.playgroundMode.addEventListener('click', () => {
        if (appState.currentUserId && hasCompletedQuestions(appState.currentUserId)) {
            showPlayground();
        }
    });
    
    // Friends filter toggle
    buttons.allUsers.addEventListener('click', () => {
        appState.friendsOnlyMode = false;
        buttons.allUsers.classList.add('active');
        buttons.friendsOnly.classList.remove('active');
        displayResults();
    });
    
    buttons.friendsOnly.addEventListener('click', () => {
        appState.friendsOnlyMode = true;
        buttons.friendsOnly.classList.add('active');
        buttons.allUsers.classList.remove('active');
        displayResults();
    });
    
    // D-pad navigation
    dpad.up.addEventListener('click', () => {
        if (appState.currentScreen === 'playground') {
            navigateResults('up');
        }
    });
    
    dpad.down.addEventListener('click', () => {
        if (appState.currentScreen === 'playground') {
            navigateResults('down');
        }
    });
    
    // Keyboard support for testing
    document.addEventListener('keydown', (e) => {
        if (appState.currentScreen === 'questions') {
            if (e.key === 'a' || e.key === 'A') {
                answerQuestion('A');
            } else if (e.key === 'b' || e.key === 'B') {
                answerQuestion('B');
            }
        } else if (appState.currentScreen === 'playground') {
            if (e.key === 'ArrowUp') {
                navigateResults('up');
            } else if (e.key === 'ArrowDown') {
                navigateResults('down');
            }
        }
    });
    
    // Reset button - go back to user selection
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetToUserSelection);
    }
}

// Reset to user selection screen
function resetToUserSelection() {
    // Clear current user selection
    appState.currentUserId = null;
    appState.currentAnswers = {};
    appState.currentQuestionIndex = 0;
    appState.selectedResultIndex = 0;
    
    // Clear current user from localStorage (optional - you might want to keep it)
    // localStorage.removeItem('currentUserId');
    
    // Show user selection screen
    showScreen('user-selection');
    
    // Update navigation buttons
    buttons.questionsMode.classList.remove('active');
    buttons.playgroundMode.classList.remove('active');
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

