
/* =====================================================
   MINDSPACE - MY DIGITAL JOURNAL
   Complete JavaScript Functionality
===================================================== */


/* =====================================================
   1. CONNECT HTML ELEMENTS
===================================================== */

// Navigation
const navButtons = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view");
const goButtons = document.querySelectorAll("[data-go]");

// Dashboard
const todayDate = document.getElementById("todayDate");
const totalEntries = document.getElementById("totalEntries");
const totalGratitude = document.getElementById("totalGratitude");
const daysJournaled = document.getElementById("daysJournaled");
const recentEntries = document.getElementById("recentEntries");

// Journal form
const journalForm = document.getElementById("journalForm");
const entryTitle = document.getElementById("entryTitle");
const entryDate = document.getElementById("entryDate");
const entryContent = document.getElementById("entryContent");
const saveBtn = document.getElementById("saveBtn");
const cancelEdit = document.getElementById("cancelEdit");

// Entries
const allEntries = document.getElementById("allEntries");
const searchInput = document.getElementById("searchInput");
const filterDate = document.getElementById("filterDate");

// Gratitude
const gratitudeForm = document.getElementById("gratitudeForm");
const gratitudeInput = document.getElementById("gratitudeInput");
const gratitudeList = document.getElementById("gratitudeList");

// Theme
const themeToggle = document.getElementById("themeToggle");


/* =====================================================
   2. LOAD DATA FROM LOCAL STORAGE
===================================================== */

function loadData(key) {

    try {

        const savedData = localStorage.getItem(key);

        if (!savedData) {
            return [];
        }

        const parsedData = JSON.parse(savedData);

        return Array.isArray(parsedData) ? parsedData : [];

    } catch (error) {

        console.error("Error loading data:", error);
        return [];

    }

}


let journalEntries = loadData("mindSpaceEntries");

let gratitudeNotes = loadData("mindSpaceGratitude");


/* =====================================================
   3. SAVE DATA TO LOCAL STORAGE
===================================================== */

function saveData(key, data) {

    try {

        localStorage.setItem(key, JSON.stringify(data));

        return true;

    } catch (error) {

        console.error("Error saving data:", error);

        alert("Unable to save data. Please check your browser storage.");

        return false;

    }

}


/* =====================================================
   4. HELPER FUNCTIONS
===================================================== */

// Generate a unique ID
function generateId() {

    if (window.crypto && window.crypto.randomUUID) {
        return window.crypto.randomUUID();
    }

    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);

}


// Format date
function formatDate(dateString) {

    const date = new Date(dateString + "T12:00:00");

    if (isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


// Get current date in YYYY-MM-DD format
function getToday() {

    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// Display today's date
todayDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// Set today's date as the default journal date
entryDate.value = getToday();


/* =====================================================
   5. NAVIGATION BETWEEN PAGES
===================================================== */

function showView(viewName) {

    // Hide all sections
    views.forEach(view => {

        view.classList.remove("active");

    });


    // Show selected section
    const selectedView = document.getElementById(viewName);

    if (!selectedView) {
        console.error("Page not found:", viewName);
        return;
    }

    selectedView.classList.add("active");


    // Update sidebar active button
    navButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.view === viewName
        );

    });


    // Refresh relevant content
    if (viewName === "home") {

        updateDashboard();

    }

    if (viewName === "entries") {

        renderAllEntries();

    }

    if (viewName === "gratitude") {

        renderGratitude();

    }

}


// Sidebar navigation
navButtons.forEach(button => {

    button.addEventListener("click", function() {

        showView(button.dataset.view);

    });

});


// Buttons that navigate using data-go
goButtons.forEach(button => {

    button.addEventListener("click", function() {

        showView(button.dataset.go);

    });

});


/* =====================================================
   6. DASHBOARD STATISTICS
===================================================== */

function updateDashboard() {

    // Total journal entries
    totalEntries.textContent = journalEntries.length;


    // Total gratitude notes
    totalGratitude.textContent = gratitudeNotes.length;


    // Count unique journal dates
    const uniqueDays = new Set(
        journalEntries.map(entry => entry.date)
    );

    daysJournaled.textContent = uniqueDays.size;


    // Show latest three memories
    renderRecentEntries();

}


function renderRecentEntries() {

    recentEntries.replaceChildren();

    if (journalEntries.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "Your memories will appear here. Write your first journal entry! 🌸";

        recentEntries.appendChild(message);

        return;

    }


    const latestEntries = [...journalEntries]
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 3);


    latestEntries.forEach(entry => {

        const card = createEntryCard(entry);

        recentEntries.appendChild(card);

    });

}


/* =====================================================
   7. CREATE JOURNAL ENTRY CARD
===================================================== */

function createEntryCard(entry) {

    const card = document.createElement("div");

    card.className = "entry-card";


    // Date
    const dateElement = document.createElement("p");

    dateElement.className = "entry-date";

    dateElement.textContent = "📅 " + formatDate(entry.date);


    // Title
    const titleElement = document.createElement("h3");

    titleElement.className = "entry-title";

    titleElement.textContent = entry.title;


    // Mood
    const moodElement = document.createElement("span");

    moodElement.className = "entry-mood";

    moodElement.textContent = getMoodEmoji(entry.mood) +
        " " + entry.mood;


    // Content
    const contentElement = document.createElement("p");

    contentElement.className = "entry-content";

    contentElement.textContent = entry.content;


    // Buttons container
    const actions = document.createElement("div");

    actions.className = "entry-actions";


    // Edit button
    const editButton = document.createElement("button");

    editButton.type = "button";

    editButton.textContent = "✏️ Edit";

    editButton.addEventListener("click", function() {

        editEntry(entry.id);

    });


    // Delete button
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.textContent = "🗑️ Delete";

    deleteButton.addEventListener("click", function() {

        deleteEntry(entry.id);

    });


    actions.append(editButton, deleteButton);


    card.append(
        dateElement,
        titleElement,
        moodElement,
        contentElement,
        actions
    );


    return card;

}


// Mood emojis
function getMoodEmoji(mood) {

    const moods = {

        Happy: "😊",
        Calm: "😌",
        Sad: "😔",
        Anxious: "😟",
        Excited: "🤩"

    };

    return moods[mood] || "💗";

}


/* =====================================================
   8. SAVE NEW JOURNAL ENTRY
===================================================== */

journalForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const title = entryTitle.value.trim();

    const date = entryDate.value;

    const content = entryContent.value.trim();


    const selectedMood = document.querySelector(
        'input[name="mood"]:checked'
    );


    // Validate form
    if (!title || !date || !content || !selectedMood) {

        alert("Please fill in all the journal details.");

        return;

    }


    const mood = selectedMood.value;

    const editingId = journalForm.dataset.editingId;


    // EDIT EXISTING ENTRY
    if (editingId) {

        const previousEntries = journalEntries;

        journalEntries = journalEntries.map(entry => {

            if (entry.id === editingId) {

                return {

                    ...entry,

                    title: title,

                    date: date,

                    mood: mood,

                    content: content

                };

            }

            return entry;

        });


        if (!saveData("mindSpaceEntries", journalEntries)) {

            journalEntries = previousEntries;

            return;

        }


        alert("Your journal has been updated successfully! 💗");

    }


    // CREATE NEW ENTRY
    else {

        const newEntry = {

            id: generateId(),

            title: title,

            date: date,

            mood: mood,

            content: content,

            createdAt: Date.now()

        };


        journalEntries.unshift(newEntry);


        if (!saveData("mindSpaceEntries", journalEntries)) {

            journalEntries.shift();

            return;

        }


        alert("Your beautiful memory has been saved! 🌸");

    }


    // Reset form
    resetJournalForm();


    // Refresh dashboard
    updateDashboard();


    // Open My Entries
    showView("entries");

});


/* =====================================================
   9. RESET JOURNAL FORM
===================================================== */

function resetJournalForm() {

    journalForm.reset();

    delete journalForm.dataset.editingId;

    entryDate.value = getToday();

    saveBtn.textContent = "💾 Save Journal";

    cancelEdit.hidden = true;

}


/* =====================================================
   10. EDIT JOURNAL ENTRY
===================================================== */

function editEntry(id) {

    const entry = journalEntries.find(item => item.id === id);

    if (!entry) {

        alert("Journal entry not found.");

        return;

    }


    // Fill form with existing details
    entryTitle.value = entry.title;

    entryDate.value = entry.date;

    entryContent.value = entry.content;


    const moodRadio = document.querySelector(
        `input[name="mood"][value="${entry.mood}"]`
    );


    if (moodRadio) {

        moodRadio.checked = true;

    }


    // Store editing ID
    journalForm.dataset.editingId = id;


    saveBtn.textContent = "💾 Update Journal";

    cancelEdit.hidden = false;


    // Open writing page
    showView("write");


    // Scroll to top
    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


/* =====================================================
   11. CANCEL EDITING
===================================================== */

cancelEdit.addEventListener("click", function() {

    resetJournalForm();

    showView("entries");

});


/* =====================================================
   12. DELETE JOURNAL ENTRY
===================================================== */

function deleteEntry(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this journal entry?"
    );


    if (!confirmation) return;


    const previousEntries = journalEntries;


    journalEntries = journalEntries.filter(
        entry => entry.id !== id
    );


    if (!saveData("mindSpaceEntries", journalEntries)) {

        journalEntries = previousEntries;

        return;

    }


    alert("Journal entry deleted successfully.");


    updateDashboard();

    renderAllEntries();

}


/* =====================================================
   13. DISPLAY ALL JOURNAL ENTRIES
===================================================== */

function renderAllEntries() {

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedDate = filterDate.value;


    allEntries.replaceChildren();


    // Search and filter entries
    const filteredEntries = journalEntries.filter(entry => {

        const matchesSearch =

            entry.title.toLowerCase().includes(searchText) ||

            entry.content.toLowerCase().includes(searchText) ||

            entry.mood.toLowerCase().includes(searchText);


        const matchesDate =

            !selectedDate || entry.date === selectedDate;


        return matchesSearch && matchesDate;

    });


    // No entries found
    if (filteredEntries.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "No memories found. Try another search or write something new! 🌷";

        allEntries.appendChild(message);

        return;

    }


    // Sort newest first
    const sortedEntries = [...filteredEntries].sort(
        (a, b) => b.createdAt - a.createdAt
    );


    sortedEntries.forEach(entry => {

        allEntries.appendChild(createEntryCard(entry));

    });

}


// Search functionality
searchInput.addEventListener("input", renderAllEntries);


// Date filter functionality
filterDate.addEventListener("change", renderAllEntries);


/* =====================================================
   14. GRATITUDE NOTES
===================================================== */

gratitudeForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const note = gratitudeInput.value.trim();


    if (!note) {

        alert("Please write something you're grateful for.");

        return;

    }


    const newNote = {

        id: generateId(),

        text: note,

        date: getToday(),

        createdAt: Date.now()

    };


    gratitudeNotes.unshift(newNote);


    if (!saveData("mindSpaceGratitude", gratitudeNotes)) {

        gratitudeNotes.shift();

        return;

    }


    gratitudeForm.reset();


    renderGratitude();

    updateDashboard();


    alert("Your gratitude note has been saved! 💗");

});


/* =====================================================
   15. DISPLAY GRATITUDE NOTES
===================================================== */

function renderGratitude() {

    gratitudeList.replaceChildren();


    if (gratitudeNotes.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "Your gratitude list is waiting for its first little note. 💗";

        gratitudeList.appendChild(message);

        return;

    }


    gratitudeNotes.forEach(note => {

        const card = document.createElement("div");

        card.className = "gratitude-note";


        const text = document.createElement("p");

        text.textContent = "💗 " + note.text;


        const date = document.createElement("small");

        date.textContent = formatDate(note.date);


        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent = "✕ Delete";


        deleteButton.addEventListener("click", function() {

            deleteGratitude(note.id);

        });


        card.append(text, date, deleteButton);


        gratitudeList.appendChild(card);

    });

}


/* =====================================================
   16. DELETE GRATITUDE NOTE
===================================================== */

function deleteGratitude(id) {

    const confirmation = confirm(
        "Do you want to delete this gratitude note?"
    );


    if (!confirmation) return;


    const previousNotes = gratitudeNotes;


    gratitudeNotes = gratitudeNotes.filter(
        note => note.id !== id
    );


    if (!saveData("mindSpaceGratitude", gratitudeNotes)) {

        gratitudeNotes = previousNotes;

        return;

    }


    renderGratitude();

    updateDashboard();

}


/* =====================================================
   17. DARK MODE
===================================================== */

function applyTheme(theme) {

    document.body.classList.toggle(
        "dark-mode",
        theme === "dark"
    );


    themeToggle.textContent =
        theme === "dark" ? "☀️" : "🌙";

}


let currentTheme = localStorage.getItem("mindSpaceTheme") || "light";

applyTheme(currentTheme);


themeToggle.addEventListener("click", function() {

    currentTheme =
        currentTheme === "light" ? "dark" : "light";


    try {

        localStorage.setItem("mindSpaceTheme", currentTheme);

    } catch (error) {

        console.error("Could not save theme:", error);

    }


    applyTheme(currentTheme);

});


/* =====================================================
   18. INITIALIZE APPLICATION
===================================================== */

// Load dashboard statistics
updateDashboard();

// Load journal entries
renderAllEntries();

// Load gratitude notes
renderGratitude();

// Show Dashboard when website opens
showView("home");

console.log("MindSpace application loaded successfully! 🌸");
