
// API URL
const API_URL = "/notes";

// HTML Elements
const notesContainer = document.getElementById("notesContainer");
const noteCount = document.getElementById("noteCount");
const emptyState = document.getElementById("emptyState");
const noteModal = document.getElementById("noteModal");
const noteForm = document.getElementById("noteForm");
const modalTitle = document.getElementById("modalTitle");
const saveBtn = document.getElementById("saveBtn");
const searchInput = document.getElementById("searchInput");
const toast = document.getElementById("toast");

let allNotes = [];

// Show notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Open modal
function openModal() {
    noteForm.reset();
    document.getElementById("noteId").value = "";
    modalTitle.textContent = "Create a Note";
    saveBtn.textContent = "Save Note";
    noteModal.classList.add("show");
}

// Close modal
function closeModal() {
    noteModal.classList.remove("show");
    noteForm.reset();
}

// Get all notes from backend
async function getNotes() {
    notesContainer.innerHTML = "<p>Loading your notes...</p>";
    emptyState.hidden = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load notes");
        }

        allNotes = await response.json();

        renderNotes(allNotes);

    } catch (error) {
        notesContainer.innerHTML = "";
        emptyState.hidden = false;
        emptyState.querySelector("h3").textContent = "Unable to load notes";
        emptyState.querySelector("p").textContent =
            "Please check that your backend server is running.";
        showToast(error.message);
    }
}

// Display notes on frontend
function renderNotes(notes) {
    notesContainer.innerHTML = "";

    noteCount.textContent = allNotes.length;

    if (notes.length === 0) {
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    notes.forEach((note) => {
        const card = document.createElement("article");
        card.className = "note-card";

        const heading = document.createElement("h3");
        heading.textContent = note.title;

        const description = document.createElement("p");
        description.className = "note-description";
        description.textContent = note.description;

        const date = document.createElement("p");
        date.className = "note-date";

        date.textContent = note.createdAt
            ? new Date(note.createdAt).toLocaleDateString()
            : "Recently created";

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editNote(note);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            deleteNote(note._id);
        });

        actions.append(editButton, deleteButton);
        card.append(heading, description, date, actions);

        notesContainer.appendChild(card);
    });
}

// Add or update note
noteForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = document.getElementById("noteId").value;

    const noteData = {
        title: document.getElementById("title").value.trim(),
        description: document.getElementById("description").value.trim()
    };

    if (!noteData.title || !noteData.description) {
        showToast("Please fill in all fields");
        return;
    }

    const method = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/${id}` : API_URL;

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(noteData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Something went wrong");
        }

        closeModal();
        showToast(id ? "Note updated successfully!" : "Note created successfully!");

        await getNotes();

    } catch (error) {
        showToast(error.message);
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Note";
    }
});

// Edit note
function editNote(note) {
    document.getElementById("noteId").value = note._id;
    document.getElementById("title").value = note.title;
    document.getElementById("description").value = note.description;

    modalTitle.textContent = "Edit Note";
    saveBtn.textContent = "Update Note";

    noteModal.classList.add("show");
}

// Delete note
async function deleteNote(id) {
    const confirmDelete = confirm("Are you sure you want to delete this note?");

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete note");
        }

        showToast("Note deleted successfully!");
        await getNotes();

    } catch (error) {
        showToast(error.message);
    }
}

// Search notes
searchInput.addEventListener("input", () => {
    const searchValue = searchInput.value.toLowerCase().trim();

    const filteredNotes = allNotes.filter((note) => {
        return (
            note.title.toLowerCase().includes(searchValue) ||
            note.description.toLowerCase().includes(searchValue)
        );
    });

    renderNotes(filteredNotes);
});

// Button events
document.getElementById("openModalBtn")
    .addEventListener("click", openModal);

document.getElementById("emptyAddBtn")
    .addEventListener("click", openModal);

document.getElementById("closeModalBtn")
    .addEventListener("click", closeModal);

document.getElementById("cancelBtn")
    .addEventListener("click", closeModal);

document.getElementById("allNotesBtn")
    .addEventListener("click", getNotes);

// Close modal when clicking outside
noteModal.addEventListener("click", (event) => {
    if (event.target === noteModal) {
        closeModal();
    }
});

// Load notes when page opens
getNotes();
