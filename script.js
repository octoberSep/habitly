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
// 7. Display all habits
function displayHabits(habitsToDisplay) {
habitsContainer.innerHTML = "";

if (habitsToDisplay.length === 0) {
habitsContainer.innerHTML = `
<p class="empty-message">
🌱 No habits yet! Add your first habit to get started.
</p>
`;
updateDoneCount();
return;
}

const today = new Date().toLocaleDateString("en-CA");

habitsToDisplay.forEach(function(habit) {
const isCompleted = habit.completedDates.includes(today);

const habitCard = document.createElement("div");
habitCard.className = "card";

habitCard.innerHTML = `
<span class="emoji">${habit.emoji}</span>
<h3>${habit.name}</h3>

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

// Add button click
addHabitBtn.addEventListener("click", function() {
    addHabit();
});
habitInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
    event.preventDefault();
    addHabit();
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
// 6. Update daily completion count
function updateDoneCount() {
const today = new Date().toLocaleDateString("en-CA");

const completedCount = habits.filter(function(habit) {
return habit.completedDates.includes(today);
}).length;

doneCount.textContent = completedCount + "/" + habits.length;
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
if (event.target.classList.contains("complete-btn")) {
const dateIndex = habit.completedDates.indexOf(today);

if (dateIndex === -1) {
habit.completedDates.push(today);
} else {
habit.completedDates.splice(dateIndex, 1);
}

saveHabits();
displayHabits(habits);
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
