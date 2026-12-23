
const today = new Date();

document.getElementById("today-date").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });


const navLinks = document.querySelectorAll(".nav-link");
const views = document.querySelectorAll(".view");

const pageHeading = document.getElementById("page-heading");
const currentPage = document.getElementById("current-page");

function showView(viewName) {

    navLinks.forEach(link => {
        link.classList.remove("active");
    });


    views.forEach(view => {
        view.classList.remove("active");
    });

    const selectedLink = document.querySelector(
        `.nav-link[data-view="${viewName}"]`
    );

    const selectedView = document.getElementById(viewName);

    if (!selectedLink || !selectedView) return;

    selectedLink.classList.add("active");
    selectedView.classList.add("active");

    const heading = selectedLink.textContent.trim();

    pageHeading.textContent = heading;
    currentPage.textContent = heading;
}



navLinks.forEach(link => {

    link.addEventListener("click", () => {

        const viewName = link.dataset.view;

        showView(viewName);

    });

});


document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", () => {

        showView(button.dataset.go);

    });

});


const petForm = document.getElementById("pet-form");
const petFormCard = document.getElementById("pet-form-card");
const petGrid = document.getElementById("pet-grid");

const addPetBtn = document.getElementById("add-pet-btn");
const closePetForm = document.getElementById("close-pet-form");
const cancelPetForm = document.getElementById("cancel-pet-form");

const savePetBtn = document.getElementById("save-pet-btn");
const formTitle = document.getElementById("form-title");

let editingPetId = null;


let pets = JSON.parse(localStorage.getItem("pawpalPets")) || [];


function savePets() {

    localStorage.setItem("pawpalPets", JSON.stringify(pets));

}


function openPetForm() {

    petFormCard.classList.add("show");

    formTitle.textContent = editingPetId
        ? "Edit Pet Details"
        : "Add a New Pet";

    petFormCard.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

function closeForm() {

    petFormCard.classList.remove("show");

    petForm.reset();

    editingPetId = null;

    formTitle.textContent = "Add a New Pet";

    savePetBtn.textContent = "Save Pet";

}

addPetBtn.addEventListener("click", () => {

    editingPetId = null;

    petForm.reset();

    openPetForm();

});

closePetForm.addEventListener("click", closeForm);

cancelPetForm.addEventListener("click", closeForm);


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}

function getPetEmoji(type) {

    const emojis = {
        Dog: "🐶",
        Cat: "🐱",
        Bird: "🐦",
        Rabbit: "🐰",
        Other: "🐾"
    };

    return emojis[type] || "🐾";

}


petForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("pet-name").value.trim();
    const type = document.getElementById("pet-type").value;
    const breed = document.getElementById("pet-breed").value.trim();
    const age = document.getElementById("pet-age").value;
    const gender = document.getElementById("pet-gender").value;
    const weight = document.getElementById("pet-weight").value;

    const photoInput = document.getElementById("pet-photo");
    const photoFile = photoInput.files[0];


    if (photoFile && photoFile.size > 2 * 1024 * 1024) {

        alert("Please upload an image smaller than 2 MB.");

        return;

    }

    let photo = editingPetId
        ? pets.find(pet => pet.id === editingPetId)?.photo || ""
        : "";


    if (photoFile) {

        photo = await new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => reject(
                new Error("Could not read the selected image.")
            );

            reader.readAsDataURL(photoFile);

        }).catch(error => {

            alert(error.message);

            return null;

        });

        if (photo === null) return;

    }



    const petData = {

        name,
        type,
        breed,
        age: Number(age),
        gender,
        weight: weight === "" ? null : Number(weight),
        photo

    };


    try {

        if (editingPetId) {

            const index = pets.findIndex(
                pet => pet.id === editingPetId
            );

            if (index !== -1) {

                pets[index] = {
                    ...pets[index],
                    ...petData
                };

            }

        } else {


            pets.push({

                id: crypto.randomUUID(),

                ...petData,

                createdAt: new Date().toISOString()

            });

        }

        savePets();

        renderPets();

        closeForm();

    } catch (error) {

        alert("Unable to save. Your browser storage may be full.");

        console.error(error);

    }

});


function renderPets() {

    const petCount = document.getElementById("pet-count");

    petCount.textContent =
        `${pets.length} ${pets.length === 1 ? "pet" : "pets"} registered`;

    document.getElementById("total-pets").textContent = pets.length;


    if (pets.length === 0) {

        petGrid.innerHTML = `
            <div class="content-card pet-empty">
                <span>🐾</span>
                <h3>No pets added yet!</h3>
                <p>Add your first furry friend to get started.</p>
            </div>
        `;

    } else {

        petGrid.innerHTML = pets.map(pet => `

            <article class="pet-card">

                <div class="pet-card-image">

                    ${
                        pet.photo
                        ? `<img src="${escapeHTML(pet.photo)}" alt="${escapeHTML(pet.name)}">`
                        : `<span class="pet-card-emoji">${getPetEmoji(pet.type)}</span>`
                    }

                </div>

                <div class="pet-card-content">

                    <div class="pet-card-top">

                        <h3>${escapeHTML(pet.name)}</h3>

                        <span class="pet-type-label">
                            ${escapeHTML(pet.type)}
                        </span>

                    </div>

                    <p class="pet-breed">
                        ${escapeHTML(pet.breed || "Breed not specified")}
                    </p>

                    <div class="pet-details">

                        <div class="pet-detail">
                            <span>Age</span>
                            <strong>${pet.age} years</strong>
                        </div>

                        <div class="pet-detail">
                            <span>Gender</span>
                            <strong>${escapeHTML(pet.gender || "Not specified")}</strong>
                        </div>

                        <div class="pet-detail">
                            <span>Weight</span>
                            <strong>${pet.weight === null ? "Not specified" : `${pet.weight} kg`}</strong>
                        </div>

                        <div class="pet-detail">
                            <span>Pet Type</span>
                            <strong>${escapeHTML(pet.type)}</strong>
                        </div>

                    </div>

                    <div class="pet-card-actions">

                        <button class="edit-pet"
                            data-action="edit"
                            data-id="${escapeHTML(pet.id)}">
                            ✎ Edit
                        </button>

                        <button class="delete-pet"
                            data-action="delete"
                            data-id="${escapeHTML(pet.id)}">
                            🗑 Delete
                        </button>

                    </div>

                </div>

            </article>

        `).join("");

    }

    renderDashboardPets();

}

function renderDashboardPets() {

    const dashboardPets = document.getElementById("dashboard-pets");

    if (pets.length === 0) {

        dashboardPets.innerHTML = `
            <div class="empty-state">
                <span>🐾</span>
                <p>No pets registered yet.</p>
            </div>
        `;

        return;

    }

    dashboardPets.innerHTML = pets.map(pet => `

        <div class="pet-preview">

            <div class="pet-avatar">
                ${
                    pet.photo
                    ? `<img src="${escapeHTML(pet.photo)}" alt=""
                        style="width:100%;height:100%;object-fit:cover;border-radius:12px;">`
                    : getPetEmoji(pet.type)
                }
            </div>

            <div>
                <h4>${escapeHTML(pet.name)}</h4>
                <p>${escapeHTML(pet.breed || pet.type)}</p>
            </div>

            <span class="pet-status">Active</span>

        </div>

    `).join("");

}


petGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const petId = button.dataset.id;

    const action = button.dataset.action;

    const pet = pets.find(item => item.id === petId);

    if (!pet) return;


    if (action === "edit") {

        editingPetId = petId;

        document.getElementById("pet-name").value = pet.name;
        document.getElementById("pet-type").value = pet.type;
        document.getElementById("pet-breed").value = pet.breed;
        document.getElementById("pet-age").value = pet.age;
        document.getElementById("pet-gender").value = pet.gender;
        document.getElementById("pet-weight").value = pet.weight ?? "";

        document.getElementById("pet-photo").value = "";

        savePetBtn.textContent = "Update Pet";

        openPetForm();

    }


    if (action === "delete") {

        const confirmed = confirm(
            `Are you sure you want to delete ${pet.name}'s profile?`
        );

        if (!confirmed) return;

        pets = pets.filter(item => item.id !== petId);

        savePets();

        renderPets();

    }

});


renderPets();
document.getElementById("backup-btn").addEventListener("click", function() {

    const backup = {
        pets,
        careTasks,
        healthRecords,
        vaccines,
        journalEntries,
        exportedAt: new Date().toISOString()
    };

    const file = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = "PawPal-Backup.json";

    link.click();

    URL.revokeObjectURL(url);

});
