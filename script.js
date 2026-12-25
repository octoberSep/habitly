
/* =====================================
   WEEK 4: DARK MODE
===================================== */

// Get the visitor's saved theme
const savedTheme = localStorage.getItem("habitly-theme");

// Detect the visitor's system preference
const prefersDarkMode = window.matchMedia(
    "(prefers-color-scheme: dark)"
).matches;

// Choose saved theme first, otherwise system preference
const initialTheme = savedTheme ||
    (prefersDarkMode ? "dark" : "light");

// Apply theme
document.documentElement.setAttribute("data-theme", initialTheme);

// Create the theme toggle button
const themeToggle = document.createElement("button");

themeToggle.id = "theme-toggle";
themeToggle.className = "theme-toggle";
themeToggle.type = "button";

function updateThemeButton() {
    const isDark = document.documentElement.getAttribute(
        "data-theme"
    ) === "dark";

    themeToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.setAttribute("title", 
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );
}

// Add button to the existing header
const header = document.querySelector("header");

if (header) {
    header.appendChild(themeToggle);
}

// Set initial button appearance
updateThemeButton();

// Toggle between light and dark themes
themeToggle.addEventListener("click", function() {

    const currentTheme = document.documentElement.getAttribute(
        "data-theme"
    );

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", newTheme);

    localStorage.setItem("habitly-theme", newTheme);

    updateThemeButton();
});
// 1. Default habits
const defaultHabits = [
{
id: 1,
name: "Exercise",
emoji: "🏋️",
completedDates: []
},
{
id: 2,
name: "Running",
emoji: "🏃",
completedDates: []
},
{
id: 3,
name: "Coding",
emoji: "💻",
completedDates: []
},
{
id: 4,
name: "Drinking water",
emoji: "💧",
completedDates: []
},
{
id: 5,
name: "Cycling",
emoji: "🚴",
completedDates: []
}
];

// 2. Load saved habits
let habits = defaultHabits;

// 3. Load habits from localStorage
try {
const savedHabits = localStorage.getItem("habits");

if (savedHabits) {
habits = JSON.parse(savedHabits);
}
} catch (error) {
console.error("Error loading habits:", error);
habits = defaultHabits;
}
// 5. Get HTML elements
const habitsContainer = document.getElementById("habits-container");
const habitInput = document.getElementById("habit-input");
const addHabitBtn = document.getElementById("add-habit-btn");
const doneCount = document.getElementById("done-count");
// WEEK 3: Statistics and chart elements
const bestStreakElement = document.getElementById("best-streak");
const weeklyRateElement = document.getElementById("weekly-rate");
const weeklyChartContainer = document.getElementById("weekly-chart-container");
// WEEK 3: Selected filter
let currentFilter = "all";

// 7. Display all habits
function displayHabits(habitsToDisplay) {
habitsContainer.innerHTML = "";
const today = getDateString(0);

let filteredHabits = habitsToDisplay;

if (currentFilter === "done") {
    filteredHabits = habitsToDisplay.filter(function(habit) {
        return habit.completedDates.includes(today);
    });
}

if (currentFilter === "pending") {
    filteredHabits = habitsToDisplay.filter(function(habit) {
        return !habit.completedDates.includes(today);
    });
}

if (filteredHabits.length === 0) {
habitsContainer.innerHTML = `
<p class="empty-message">
🌱 No habits yet! Add your first habit to get started.
</p>
`;
updateDoneCount();
return;
}

filteredHabits.forEach(function(habit) {
const isCompleted = habit.completedDates.includes(today);
const streak = calculateStreak(habit.completedDates);

const habitCard = document.createElement("div");
habitCard.className = "card habit-card";

habitCard.innerHTML = `
    <span class="emoji">${habit.emoji}</span>
    <h3>${habit.name}</h3>

    <p class="streak-count">
        🔥 ${streak} day${streak !== 1 ? "s" : ""} streak
    </p>

    <button class="complete-btn">
        ${isCompleted ? "Completed ✓" : "Complete"}
    </button>

    <button class="delete-btn">Delete</button>
`;

habitsContainer.appendChild(habitCard);
});

updateDoneCount();
}
// 9. Show messages near the input
function showMessage(message) {
let messageElement = document.getElementById("habit-message");

if (!messageElement) {
messageElement = document.createElement("p");
messageElement.id = "habit-message";
habitInput.parentElement.appendChild(messageElement);
}

messageElement.textContent = message;
}

// 10. Add a new habit
function addHabit() {
const habitName = habitInput.value.trim();

if (habitName === "") {
showMessage("Please enter a habit name!");
return;
}

const alreadyExists = habits.some(function(habit) {
return habit.name.toLowerCase() === habitName.toLowerCase();
});

if (alreadyExists) {
showMessage("This habit already exists!");
return;
}

const newHabit = {
id: Date.now(),
name: habitName,
emoji: selectedEmoji,
completedDates: []
};

habits.push(newHabit);

saveHabits();
displayHabits(habits);

habitInput.value = "";
showMessage("");
}
// WEEK 3: FILTER BUTTONS
const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        // Update active button styling
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        // Display filtered habits
        displayHabits(habits);
    });
});
// Add button click
addHabitBtn.addEventListener("click", function() {
    addHabit();
});
document.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();

        if (habitInput.value.trim() !== "") {
            addHabit();
            habitInput.focus();
        }
    }
});
// Convert old saved habits to the new format
if (!Array.isArray(habits)) {
habits = defaultHabits;
}

const today = new Date().toLocaleDateString("en-CA");

habits = habits.map(function(habit, index) {
return {
id: habit.id || Date.now() + index,
name: habit.name || "New habit",
emoji: habit.emoji || "🌱",
completedDates: Array.isArray(habit.completedDates)
? habit.completedDates
: (habit.completed ? [today] : [])
};
});
// WEEK 3: DATE HELPER
function getDateString(daysAgo = 0) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);

    return d.toLocaleDateString("en-CA");
}

// WEEK 3: CALCULATE HABIT STREAK
function calculateStreak(completedDates) {

    if (!Array.isArray(completedDates) || completedDates.length === 0) {
        return 0;
    }

    // If completed today, start from today.
    // Otherwise, start from yesterday.
    let daysAgo = completedDates.includes(getDateString(0)) ? 0 : 1;

    let streak = 0;

    while (completedDates.includes(getDateString(daysAgo))) {
        streak++;
        daysAgo++;
    }

    return streak;
}
// 4. Save habits to localStorage
function saveHabits() {
try {
localStorage.setItem("habits", JSON.stringify(habits));
} catch (error) {
console.error("Error saving habits:", error);
}
}
// WEEK 3: UPDATE BEST STREAK
function updateBestStreak() {
    const bestStreak = habits.reduce(function(best, habit) {
        const streak = calculateStreak(habit.completedDates);
        return Math.max(best, streak);
    }, 0);

    bestStreakElement.textContent = bestStreak + " days";
}

// WEEK 3: CALCULATE WEEKLY PROGRESS
function getWeeklyProgress() {
    const lastSevenDays = [];

    for (let i = 6; i >= 0; i--) {
        lastSevenDays.push(getDateString(i));
    }

    return lastSevenDays.map(function(date) {
        const completedCount = habits.filter(function(habit) {
            return habit.completedDates.includes(date);
        }).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        return {
            date: date,
            percentage: percentage
        };
    });
}

// WEEK 3: UPDATE WEEKLY RATE
function updateWeeklyRate() {
    const weeklyProgress = getWeeklyProgress();

    const totalPercentage = weeklyProgress.reduce(function(total, day) {
        return total + day.percentage;
    }, 0);

    const weeklyRate = Math.round(totalPercentage / 7);

    weeklyRateElement.textContent = weeklyRate + "%";
}
// WEEK 3: DISPLAY WEEKLY CHART
function displayWeeklyChart() {

    const weeklyProgress = getWeeklyProgress();

    weeklyChartContainer.innerHTML = "";

    weeklyProgress.forEach(function(day) {

        const date = new Date(day.date + "T12:00:00");

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const isToday = day.date === getDateString(0);

        const dayElement = document.createElement("div");

        dayElement.className = isToday
            ? "chart-day today"
            : "chart-day";

        dayElement.innerHTML = `
            <div class="chart-bar-wrapper">
                <div class="chart-bar"
    style="--bar-height: ${day.percentage}%; height: ${day.percentage}%;">
</div>
            </div>

            <span>${dayName}</span>
            <small>${day.percentage}%</small>
        `;

        weeklyChartContainer.appendChild(dayElement);
    });
}
// 6. Update daily completion count
function updateDoneCount() {
const today = new Date().toLocaleDateString("en-CA");

const completedCount = habits.filter(function(habit) {
return habit.completedDates.includes(today);
}).length;

doneCount.textContent = completedCount + "/" + habits.length;
updateBestStreak();
updateWeeklyRate();
displayWeeklyChart();
}
// 8. Handle Complete and Delete buttons
function handleHabitActions() {
const today = new Date().toLocaleDateString("en-CA");

habitsContainer.addEventListener("click", function(event) {
const habitCard = event.target.closest(".card");

if (!habitCard) return;

const habitName = habitCard.querySelector("h3").textContent;

const habit = habits.find(function(item) {
return item.name === habitName;
});

if (!habit) return;

// Complete button

// Complete button
if (event.target.classList.contains("complete-btn")) {

const dateIndex = habit.completedDates.indexOf(today);

if (dateIndex === -1) {
    habit.completedDates.push(today);
} else {
    habit.completedDates.splice(dateIndex, 1);
}

saveHabits();
displayHabits(habits);

// Streak number bump animation
const updatedCard = Array.from(
    habitsContainer.querySelectorAll(".card")
).find(card =>
    card.querySelector("h3").textContent === habit.name
);

if (updatedCard) {
    const streakElement = updatedCard.querySelector(".streak-count");

    if (streakElement) {
        streakElement.classList.remove("bump");
        void streakElement.offsetWidth;
        streakElement.classList.add("bump");
    }
}

}


// Delete button
if (event.target.classList.contains("delete-btn")) {
const confirmDelete = confirm(
"Are you sure you want to delete this habit?"
);

if (confirmDelete) {
habits = habits.filter(function(item) {
return item.id !== habit.id;
});

saveHabits();
displayHabits(habits);
}
}
});
}
// 11. Emoji picker
let selectedEmoji = "🌱";

const emojiOptions = document.querySelectorAll(".emoji-option");

emojiOptions.forEach(function(button) {
button.addEventListener("click", function() {
selectedEmoji = button.textContent;

emojiOptions.forEach(function(option) {
option.classList.remove("selected");
});

button.classList.add("selected");
});
});
// 12. Daily quote
async function getDailyQuote() {
const quoteText = document.getElementById("quote-text");
const quoteAuthor = document.getElementById("quote-author");

const fallbackQuotes = [
{
quote: "Great things are done by a series of small things brought together.",
author: "Vincent van Gogh"
},
{
quote: "It always seems impossible until it's done.",
author: "Nelson Mandela"
},
{
quote: "Believe you can and you're halfway there.",
author: "Theodore Roosevelt"
}
];

quoteText.textContent = "Loading...";
quoteAuthor.textContent = "";

try {
const response = await fetch(
"https://dummyjson.com/quotes/random"
);

if (!response.ok) {
throw new Error("Unable to fetch quote");
}

const data = await response.json();

quoteText.textContent = `"${data.quote}"`;
quoteAuthor.textContent = `— ${data.author}`;

} catch (error) {
const randomQuote = fallbackQuotes[
Math.floor(Math.random() * fallbackQuotes.length)
];

quoteText.textContent = `"${randomQuote.quote}"`;
quoteAuthor.textContent = `— ${randomQuote.author}`;

console.error("Quote error:", error);
}
}
// Display today's date
const dateElement = document.getElementById("current-date");

const currentDate = new Date().toLocaleDateString("en-IN", {
weekday: "long",
day: "numeric",
month: "long",
year: "numeric"
});

dateElement.textContent = currentDate;
// 13. Start Habitly
displayHabits(habits);
handleHabitActions();
getDailyQuote();