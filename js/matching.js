// Matching algorithm functions

/**
 * Calculate match percentage between two answer sets
 * @param {Object} answers1 - First user's answers {q1: "A", q2: "B", ...}
 * @param {Object} answers2 - Second user's answers {q1: "A", q2: "B", ...}
 * @returns {number} Match percentage (0-100)
 */
function calculateMatch(answers1, answers2) {
    if (!answers1 || !answers2) return 0;
    
    let matches = 0;
    for (let i = 1; i <= 10; i++) {
        const key = `q${i}`;
        if (answers1[key] && answers2[key] && answers1[key] === answers2[key]) {
            matches++;
        }
    }
    
    return (matches / 10) * 100;
}

/**
 * Calculate matches for current user against all users
 * @param {string} currentUserId - Current user's ID
 * @param {Array} allUsers - Array of all user objects
 * @param {Object} currentUserAnswers - Current user's answers
 * @returns {Array} Array of user objects with match percentage, sorted by match then name
 */
function calculateMatches(currentUserId, allUsers, currentUserAnswers) {
    if (!currentUserAnswers) {
        return [];
    }
    
    const matches = allUsers.map(user => {
        let matchPercentage;
        
        if (user.id === currentUserId) {
            // Current user always has 100% match
            matchPercentage = 100;
        } else {
            // Calculate match with other users
            matchPercentage = calculateMatch(currentUserAnswers, user.qAnswers);
        }
        
        return {
            ...user,
            matchPercentage: matchPercentage
        };
    });
    
    // Sort by match percentage (descending), then by name (ascending)
    matches.sort((a, b) => {
        if (b.matchPercentage !== a.matchPercentage) {
            return b.matchPercentage - a.matchPercentage;
        }
        return a.name.localeCompare(b.name);
    });
    
    return matches;
}



