// localStorage utility functions

/**
 * Get user answers from localStorage
 * @param {string} userId - User ID
 * @returns {Object|null} User answers object or null if not found
 */
function getUserAnswers(userId) {
    const key = `userAnswers_${userId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

/**
 * Save user answers to localStorage
 * @param {string} userId - User ID
 * @param {Object} answers - Answers object {q1: "A", q2: "B", ...}
 */
function saveUserAnswers(userId, answers) {
    const key = `userAnswers_${userId}`;
    localStorage.setItem(key, JSON.stringify(answers));
}

/**
 * Get friends list from localStorage
 * @param {string} userId - User ID
 * @returns {Array} Array of friend user IDs
 */
function getFriendsList(userId) {
    const key = `friendsList_${userId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

/**
 * Save friends list to localStorage
 * @param {string} userId - User ID
 * @param {Array} friendsList - Array of friend user IDs
 */
function saveFriendsList(userId, friendsList) {
    const key = `friendsList_${userId}`;
    localStorage.setItem(key, JSON.stringify(friendsList));
}

/**
 * Add a friend to the friends list
 * @param {string} userId - Current user ID
 * @param {string} friendId - Friend user ID to add
 */
function addFriend(userId, friendId) {
    const friendsList = getFriendsList(userId);
    if (!friendsList.includes(friendId)) {
        friendsList.push(friendId);
        saveFriendsList(userId, friendsList);
    }
}

/**
 * Remove a friend from the friends list
 * @param {string} userId - Current user ID
 * @param {string} friendId - Friend user ID to remove
 */
function removeFriend(userId, friendId) {
    const friendsList = getFriendsList(userId);
    const index = friendsList.indexOf(friendId);
    if (index > -1) {
        friendsList.splice(index, 1);
        saveFriendsList(userId, friendsList);
    }
}

/**
 * Check if a user is a friend
 * @param {string} userId - Current user ID
 * @param {string} friendId - Friend user ID to check
 * @returns {boolean} True if friend, false otherwise
 */
function isFriend(userId, friendId) {
    const friendsList = getFriendsList(userId);
    return friendsList.includes(friendId);
}

/**
 * Toggle friend status (add if not friend, remove if friend)
 * @param {string} userId - Current user ID
 * @param {string} friendId - Friend user ID to toggle
 * @returns {boolean} True if added, false if removed
 */
function toggleFriend(userId, friendId) {
    const isCurrentlyFriend = isFriend(userId, friendId);
    if (isCurrentlyFriend) {
        removeFriend(userId, friendId);
        return false;
    } else {
        addFriend(userId, friendId);
        return true;
    }
}

/**
 * Get current user ID from localStorage
 * @returns {string|null} Current user ID or null
 */
function getCurrentUserId() {
    return localStorage.getItem('currentUserId');
}

/**
 * Save current user ID to localStorage
 * @param {string} userId - User ID
 */
function setCurrentUserId(userId) {
    localStorage.setItem('currentUserId', userId);
}

/**
 * Check if user has completed all questions
 * @param {string} userId - User ID
 * @returns {boolean} True if all 10 questions answered
 */
function hasCompletedQuestions(userId) {
    const answers = getUserAnswers(userId);
    if (!answers) return false;
    
    for (let i = 1; i <= 10; i++) {
        if (!answers[`q${i}`]) {
            return false;
        }
    }
    return true;
}



