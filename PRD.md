# Product Requirements Document: ConnectForSol

## 1. Overview

### 1.1 Product Vision
A mobile-first web application that matches users based on their answers to 10 A/B questions, presented in a nostalgic Game Boy Advance-style interface. Users complete questions, see matched results, and build a friends list in a "Playground" area.

### 1.2 Target Users
Users looking for a fun, gamified way to discover connections based on shared preferences.

### 1.3 Timeline
**1 week** - MVP focused on core functionality with polished 8-bit aesthetic.

---

## 2. Core Features

### 2.1 User Selection
- **On app load**: Display a selection screen with 10 predefined users
- **User data schema**:
  ```json
  {
    "name": "string",
    "avatarGIF": "string (URL or path)",
    "qAnswers": {
      "q1": "A" | "B",
      "q2": "A" | "B",
      ...
      "q10": "A" | "B"
    }
  }
  ```
- **Implementation**: Hardcoded JSON array of 10 users
- **Storage**: Static JSON file loaded on app initialization

### 2.2 Answer Questions Mode

#### 2.2.1 Question Flow
- Display 10 A/B questions sequentially
- Each question shows:
  - Question text (e.g., "What kind of pet do you like?")
  - Option A (e.g., "Dog")
  - Option B (e.g., "Cat")
- User answers by pressing A or B button
- Visual feedback on button press (8-bit animation)
- Progress indicator (e.g., "Question 3/10")

#### 2.2.2 Answer Storage
- Store answers in localStorage with key: `userAnswers_{userId}`
- Format: `{ "q1": "A", "q2": "B", ..., "q10": "A" }`
- **Prerequisite**: User must complete all 10 questions before matching

#### 2.2.3 Retake Questions
- Allow users to retake questions at any time
- Update localStorage with new answers
- Recalculate matches and update results

### 2.3 Matching Algorithm

#### 2.3.1 Calculation
- Compare current user's answers with all other users' answers
- Calculate match percentage: `(matching answers / 10) * 100`
- Include current user in results (they should see themselves with 100% match)

#### 2.3.2 Sorting
1. **Primary**: Match percentage (descending)
2. **Secondary**: Alphabetical by name (for ties)

#### 2.3.3 Results Display
- Show sorted lineup of avatars
- Display match percentage for each user
- Highlight current user (100% match)

### 2.4 Playground Mode

#### 2.4.1 Navigation
- Two modes accessible via navigation:
  - **Answer Questions Mode**: Complete/retake questions
  - **Playground Mode**: View friends and results

#### 2.4.2 Results Display
- Upon completing questions, automatically navigate to Playground
- Display sorted lineup of all users (including current user)
- Show match percentages
- Allow navigation using D-pad to cycle through users

#### 2.4.3 Friends Management
- **Add Friend**: Click/tap on avatar to add to friends list
- **Remove Friend**: Click/tap on friend's avatar again to remove
- Visual indicator for friends (e.g., border, icon, or different styling)
- Friends list stored in localStorage: `friendsList_{userId}`

#### 2.4.4 Friends View
- Filter/toggle to show only friends
- D-pad navigation through friends list
- Display friends' avatars in a grid or list view

---

## 3. User Interface

### 3.1 Design System
- **Aesthetic**: Game Boy Advance-inspired
- **Screen Ratio**: 1:1 (square)
- **Color Palette**: GBA-style colors (limited palette, retro feel)
- **Typography**: Pixelated/8-bit font

### 3.2 Layout Components

#### 3.2.1 Screen Area (1:1 ratio)
- Centered game screen
- Display content (questions, results, friends)
- Responsive sizing for mobile devices

#### 3.2.2 D-Pad
- **Visual**: Classic 4-directional pad
- **Functionality**:
  - Navigate through user lists
  - Cycle through friends
  - Navigate between modes (if applicable)
- **Styling**: GBA-style design with tactile feel

#### 3.2.3 A and B Buttons
- **A Button**: Primary action (select answer A, confirm selection)
- **B Button**: Secondary action (select answer B, go back)
- **Styling**: GBA-style circular buttons
- **Visual Feedback**: Press animation, 8-bit style

### 3.3 Animations & Effects
- **8-bit transitions**: Pixelated fade, slide, or wipe transitions
- **Button presses**: Squash/stretch or pixelated press effect
- **Screen transitions**: Retro game-style screen changes
- **Avatar animations**: GIF avatars should play smoothly

### 4. Technical Requirements

### 4.1 Technology Stack
- **Framework**: React (recommended for component structure) or vanilla JS
- **Styling**: CSS with 8-bit aesthetic
- **Storage**: localStorage for persistence
- **Deployment**: GitHub Pages

### 4.2 Data Storage Strategy

#### 4.2.1 Static Data
- **Initial user data**: `users.json` file (hardcoded, 10 users)
- Loaded on app initialization
- Contains all predefined users with their answers

#### 4.2.2 Local Storage
- **User answers**: `userAnswers_{userId}` → `{q1: "A", q2: "B", ...}`
- **Friends list**: `friendsList_{userId}` → `["userId1", "userId2", ...]`
- **Current user**: `currentUserId` → `"userId"`

#### 4.2.3 Data Flow
1. Load `users.json` on app start
2. User selects their ID
3. Check localStorage for existing answers
4. If answers exist, pre-populate or allow retake
5. Save answers to localStorage after completion
6. Calculate matches from `users.json` + current user's localStorage answers
7. Load/save friends list from localStorage

### 4.3 File Structure
```
/
├── index.html
├── users.json
├── css/
│   └── styles.css
├── js/
│   ├── app.js (or components if React)
│   ├── matching.js
│   └── storage.js
├── assets/
│   ├── avatars/ (GIF files)
│   └── sounds/ (optional)
└── README.md
```

### 4.4 Performance Considerations
- Optimize GIF avatars (size/quality balance)
- Minimize localStorage reads/writes
- Efficient matching algorithm (O(n) where n = number of users)

---

## 5. User Flows

### 5.1 First-Time User Flow
1. App loads → User selection screen
2. User selects their ID
3. Navigate to Answer Questions Mode
4. Complete 10 questions (A/B button presses)
5. Automatically navigate to Playground
6. View sorted results with match percentages
7. Add friends by clicking avatars
8. Navigate using D-pad

### 5.2 Returning User Flow
1. App loads → User selection screen
2. User selects their ID
3. Check localStorage for existing answers
4. Option to retake questions or go to Playground
5. If retaking: Update answers → Recalculate → Return to Playground
6. View/manage friends in Playground

### 5.3 Question Flow
1. Display question text
2. Show option A and option B
3. User presses A or B button
4. Visual feedback (button animation)
5. Advance to next question
6. After question 10: Calculate matches → Navigate to Playground

---

## 6. Edge Cases & Error Handling

### 6.1 Data Validation
- Ensure all 10 questions are answered before matching
- Handle missing localStorage data gracefully
- Validate user selection exists in users.json

### 6.2 Missing Data
- If localStorage is cleared, allow user to retake questions
- If users.json fails to load, show error message
- Handle missing avatar GIFs (fallback image)

### 6.3 User Experience
- Prevent duplicate friend additions (toggle behavior)
- Clear visual feedback for all actions
- Loading states for data operations

---

## 7. Future Enhancements (Post-MVP)

### 7.1 Backend Integration
- Move from localStorage to database
- Share friends lists across devices
- Real-time updates

### 7.2 Additional Features
- Sound effects (8-bit style)
- Haptic feedback on button presses
- More question types
- Social sharing

---

## 8. Success Metrics

### 8.1 MVP Completion Criteria
- [ ] User can select their ID from 10 predefined users
- [ ] User can complete 10 A/B questions
- [ ] Matching algorithm correctly calculates and sorts results
- [ ] User can add/remove friends
- [ ] Friends list persists across sessions
- [ ] D-pad navigation works
- [ ] 8-bit aesthetic is consistent throughout
- [ ] App works on mobile devices
- [ ] Deployed to GitHub Pages

### 8.2 Quality Checklist
- [ ] No console errors
- [ ] Responsive on mobile devices
- [ ] Smooth animations (60fps target)
- [ ] Accessible button interactions
- [ ] Clear visual feedback

---

## 9. Questions & Assumptions

### 9.1 Clarifications Needed
- **Question text source**: Will questions be hardcoded or configurable?
- **Avatar GIFs**: Where will these be hosted? (GitHub Pages supports assets)
- **User IDs**: How should users be identified? (name, index, UUID?)

### 9.2 Assumptions
- Users will access via mobile browsers
- localStorage is available (modern browsers)
- No authentication required (local-only for MVP)
- 10 questions are sufficient for matching

---

## 10. Development Phases (1 Week)

### Day 1-2: Setup & Core Structure
- Project setup (HTML, CSS, JS structure)
- Load users.json
- User selection screen
- Basic GBA-style UI components

### Day 3-4: Question Flow & Matching
- Answer Questions Mode
- Question display and A/B button functionality
- localStorage integration
- Matching algorithm implementation

### Day 5-6: Playground & Friends
- Playground Mode
- Results display with sorting
- Friends add/remove functionality
- D-pad navigation

### Day 7: Polish & Deploy
- 8-bit animations and transitions
- Mobile optimization
- Testing
- GitHub Pages deployment

---

## Appendix A: Sample users.json Structure

```json
[
  {
    "id": "user1",
    "name": "Alex",
    "avatarGIF": "assets/avatars/alex.gif",
    "qAnswers": {
      "q1": "A",
      "q2": "B",
      "q3": "A",
      "q4": "A",
      "q5": "B",
      "q6": "A",
      "q7": "B",
      "q8": "A",
      "q9": "B",
      "q10": "A"
    }
  },
  ...
]
```

## Appendix B: Sample Questions

1. What kind of pet do you like? (A: Dog, B: Cat)
2. Preferred weather? (A: Sunny, B: Rainy)
3. Favorite season? (A: Summer, B: Winter)
4. Coffee or tea? (A: Coffee, B: Tea)
5. Beach or mountains? (A: Beach, B: Mountains)
6. Morning person or night owl? (A: Morning, B: Night)
7. Books or movies? (A: Books, B: Movies)
8. Sweet or savory? (A: Sweet, B: Savory)
9. City or country? (A: City, B: Country)
10. Introvert or extrovert? (A: Introvert, B: Extrovert)

---

**Document Version**: 1.0  
**Last Updated**: [Current Date]  
**Status**: Ready for Development

