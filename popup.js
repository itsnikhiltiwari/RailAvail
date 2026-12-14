
const monitorButton = document.getElementById("monitorButton");
const status = document.getElementById("status");
const activeSearch = document.getElementById("activeSearch");
const trainResults = document.getElementById("trainResults");


// ==============================
// PAGE LOAD
// ==============================

document.addEventListener("DOMContentLoaded", loadSearch);


// ==============================
// SEARCH BUTTON
// ==============================

monitorButton.addEventListener("click", saveSearch);


// ==============================
// SEARCH TRAINS
// ==============================

async function saveSearch() {

    const email = document.getElementById("email").value.trim();

    const fromStation = document.getElementById("fromStation").value.trim().toUpperCase();

    const toStation = document.getElementById("toStation").value.trim().toUpperCase();

    const fromDate = document.getElementById("fromDate").value;

    const toDate = document.getElementById("toDate").value;

    const travelClass = document.getElementById("travelClass").value;

    const alternateTrains = document.getElementById("alternateTrains").checked;

    const alternateClasses = document.getElementById("alternateClasses").checked;


    // Validation

    if (!email) {
        showStatus("Please enter your email.", "red");
        return;
    }

    if (!fromStation || !toStation) {
        showStatus("Please enter station codes.", "red");
        return;
    }

    if (!fromDate || !toDate) {
        showStatus("Please select travel dates.", "red");
        return;
    }

    if (fromDate > toDate) {
        showStatus("Invalid travel date range.", "red");
        return;
    }

    if (fromStation === toStation) {
        showStatus("From and To stations cannot be same.", "red");
        return;
    }


    const searchData = {
        email,
        fromStation,
        toStation,
        fromDate,
        toDate,
        travelClass,
        alternateTrains,
        alternateClasses,
        monitoring: false
    };


    // Button loading

    monitorButton.disabled = true;
    monitorButton.textContent = "Searching trains...";

    showStatus("Connecting to RailRadar...", "blue");

    trainResults.replaceChildren();

    const loadingMessage = document.createElement("div");
    loadingMessage.className = "no-trains";
    loadingMessage.textContent = "Please wait, searching real trains...";
    trainResults.appendChild(loadingMessage);


    try {

        // RailRadar API through backend

        const url =
            `https://railavail.onrender.com/api/trains?from=${encodeURIComponent(fromStation)}` +
            `&to=${encodeURIComponent(toStation)}` +
            `&date=${encodeURIComponent(fromDate)}`;


        const response = await fetch(url);

        const result = await response.json();


        console.log("RailRadar response:", result);


        if (!response.ok || !result.success) {

            const errorMessage =
                result.error?.error?.message ||
                result.error?.message ||
                result.message ||
                "Unable to fetch trains.";

            showStatus(errorMessage, "red");

            showEmptyResults(errorMessage);

            return;
        }


        // Save search and train results

        await chrome.storage.local.set({
            trainSearch: searchData,
            availableTrains: result.trains || []
        });


        // Display results

        displaySearch(searchData);

        displayTrains(result.trains || []);


        showStatus(
            `${result.count} trains found successfully!`,
            "green"
        );


    } catch (error) {

        console.error("Train search error:", error);

        showStatus(
            "Backend server is not running.",
            "red"
        );

        showEmptyResults("Unable to connect to backend.");

    } finally {

        monitorButton.disabled = false;
        monitorButton.textContent = "🔍 Search Trains";

    }

}


// ==============================
// LOAD SAVED SEARCH
// ==============================


async function loadSearch() {

    const result = await chrome.storage.local.get([
        "trainSearch",
        "availableTrains",
        "selectedTrain"
    ]);

    const data = result.trainSearch;

    if (data) {

        document.getElementById("email").value =
            data.email || "";

        document.getElementById("fromStation").value =
            data.fromStation || "";

        document.getElementById("toStation").value =
            data.toStation || "";

        document.getElementById("fromDate").value =
            data.fromDate || "";

        document.getElementById("toDate").value =
            data.toDate || "";

        document.getElementById("travelClass").value =
            data.travelClass || "SL";

        document.getElementById("alternateTrains").checked =
            data.alternateTrains || false;

        document.getElementById("alternateClasses").checked =
            data.alternateClasses || false;

        displaySearch(data);
    }

    // Restore previous train results
    if (result.availableTrains) {
        displayTrains(result.availableTrains);
    }

    // Restore selected train
    if (result.selectedTrain) {
        displaySelectedTrain(result.selectedTrain);
    }
}


// ==============================
// DISPLAY SEARCH DETAILS
// ==============================

function displaySearch(data) {

    activeSearch.replaceChildren();

    const details = document.createElement("div");

    details.textContent =
        `${data.fromStation} → ${data.toStation}`;

    details.style.fontWeight = "bold";

    activeSearch.appendChild(details);


    const dateDetails = document.createElement("div");

    dateDetails.textContent =
        `Travel dates: ${data.fromDate} → ${data.toDate}`;

    activeSearch.appendChild(dateDetails);


    const classDetails = document.createElement("div");

    classDetails.textContent =
        `Class: ${data.travelClass}`;

    activeSearch.appendChild(classDetails);


    const emailDetails = document.createElement("div");

    emailDetails.textContent =
        `Email: ${data.email}`;

    activeSearch.appendChild(emailDetails);


    const alternateDetails = document.createElement("div");

    alternateDetails.textContent =
        `Alternate trains: ${data.alternateTrains ? "Yes" : "No"}`;

    activeSearch.appendChild(alternateDetails);

}


// ==============================
// DISPLAY REAL TRAINS
// ==============================


function displayTrains(trains) {

    trainResults.replaceChildren();

    if (!trains || trains.length === 0) {
        showEmptyResults("No trains found for this route.");
        return;
    }

    trains.forEach((train) => {

        const card = document.createElement("div");
        card.className = "train-card";

        const name = document.createElement("h3");
        name.textContent = train.trainName || "Unknown Train";
        card.appendChild(name);

        const number = document.createElement("div");
        number.className = "train-number";
        number.textContent = `Train No: ${train.trainNumber || "N/A"}`;
        card.appendChild(number);

        const timing = document.createElement("div");
        timing.className = "train-timing";

        const departure = document.createElement("div");

        const departureTime = document.createElement("strong");
        departureTime.textContent = train.from?.departure || "N/A";

        const departureStation = document.createElement("small");
        departureStation.textContent = train.from?.code || "";

        departure.append(departureTime, departureStation);

        const duration = document.createElement("div");
        duration.className = "train-duration";
        duration.textContent = formatDuration(train.duration);

        const arrival = document.createElement("div");

        const arrivalTime = document.createElement("strong");
        arrivalTime.textContent = train.to?.arrival || "N/A";

        const arrivalStation = document.createElement("small");
        arrivalStation.textContent = train.to?.code || "";

        arrival.append(arrivalTime, arrivalStation);

        timing.append(departure, duration, arrival);
        card.appendChild(timing);

        const type = document.createElement("div");
        type.className = "train-station";
        type.textContent = `Type: ${train.trainType || "N/A"}`;
        card.appendChild(type);

        const distance = document.createElement("div");
        distance.className = "train-station";
        distance.textContent = `Distance: ${train.distance ?? "N/A"} km`;
        card.appendChild(distance);

        // SELECT TRAIN BUTTON

        const selectButton = document.createElement("button");

        selectButton.className = "monitor-train-button";
        selectButton.textContent = "Select Train";

        selectButton.addEventListener("click", async () => {

            const search = await chrome.storage.local.get("trainSearch");

            const selectedTrain = {
                ...train,
                travelClass: search.trainSearch?.travelClass || "SL",
                fromDate: search.trainSearch?.fromDate,
                toDate: search.trainSearch?.toDate,
                fromStation: train.from?.code,
                toStation: train.to?.code,
                selectedAt: new Date().toISOString()
            };

            await chrome.storage.local.set({
                selectedTrain: selectedTrain
            });

            const check = await chrome.storage.local.get("selectedTrain");

console.log("SAVED SELECTED TRAIN:", check.selectedTrain);

console.log(
    "Monitoring element:",
    document.getElementById("monitoringDetails")
);

           showStatus(
    `${train.trainNumber} selected successfully!`,
    "green"
);

displaySelectedTrain(selectedTrain);

// Refresh monitoring settings
await loadMonitoring();

        });

        card.appendChild(selectButton);

        trainResults.appendChild(card);

    });

}



// ==============================
// FORMAT DURATION
// ==============================

function formatDuration(minutes) {

    if (minutes === undefined || minutes === null) {
        return "Duration N/A";
    }

    const hours = Math.floor(minutes / 60);

    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;

}


// ==============================
// EMPTY RESULTS
// ==============================

function showEmptyResults(message) {

    trainResults.replaceChildren();

    const empty = document.createElement("div");

    empty.className = "no-trains";

    empty.textContent = message;

    trainResults.appendChild(empty);

}


// ==============================
// STATUS
// ==============================

function showStatus(message, color) {

    status.textContent = message;

    status.style.color = color;

}


// ==============================
// TEST NOTIFICATION
// ==============================

const testButton = document.getElementById("testButton");

if (testButton) {

    testButton.addEventListener("click", function () {

        chrome.runtime.sendMessage({
            type: "TEST_NOTIFICATION"
        });

        showStatus("Test notification requested!", "green");

    });

}


async function displaySelectedTrain(train) {

    const existing = document.getElementById("selectedTrain");

    if (existing) {
        existing.remove();
    }

    const section = document.createElement("div");
    section.id = "selectedTrain";
    section.className = "train-card";

    const heading = document.createElement("h3");
    heading.textContent = "✅ Selected Train";

    const details = document.createElement("p");

    details.textContent =
        `${train.trainNumber} - ${train.trainName}`;

    const route = document.createElement("p");

    route.textContent =
        `${train.fromStation} → ${train.toStation}`;

    const dates = document.createElement("p");

    dates.textContent =
        `Travel dates: ${train.fromDate} → ${train.toDate}`;

    const travelClass = document.createElement("p");

    travelClass.textContent =
        `Class: ${train.travelClass}`;

    section.append(
        heading,
        details,
        route,
        dates,
        travelClass
    );

    trainResults.prepend(section);
}

const startMonitoringButton =
    document.getElementById("startMonitoringButton");

const stopMonitoringButton =
    document.getElementById("stopMonitoringButton");

const monitoringDetails =
    document.getElementById("monitoringDetails");

const monitoringStatus =
    document.getElementById("monitoringStatus");


// Load monitoring status
async function loadMonitoring() {

    const result = await chrome.storage.local.get([
        "selectedTrain",
        "monitoringConfig"
    ]);

    const train = result.selectedTrain;
    const config = result.monitoringConfig;

    if (!train) {
        monitoringDetails.textContent = "Please select a train first.";
        return;
    }

    monitoringDetails.textContent =
        `${train.trainNumber} - ${train.trainName} | ` +
        `${train.travelClass} | ${train.fromDate} to ${train.toDate}`;

    if (config?.active) {
        monitoringStatus.textContent =
            "🟢 Monitoring configuration is active.";
        monitoringStatus.style.color = "green";
    } else {
        monitoringStatus.textContent =
            "⚪ Monitoring is stopped.";
        monitoringStatus.style.color = "gray";
    }
}


// Start monitoring configuration
startMonitoringButton.addEventListener("click", async () => {

    const result = await chrome.storage.local.get("selectedTrain");

    const train = result.selectedTrain;

    if (!train) {
        monitoringStatus.textContent =
            "Please select a train first.";
        monitoringStatus.style.color = "red";
        return;
    }

    const config = {
        active: true,
        trainNumber: train.trainNumber,
        trainName: train.trainName,
        fromStation: train.fromStation,
        toStation: train.toStation,
        travelClass: train.travelClass,
        fromDate: train.fromDate,
        toDate: train.toDate,
        startedAt: new Date().toISOString()
    };

    await chrome.storage.local.set({
        monitoringConfig: config
    });

    await loadMonitoring();

});


// Stop monitoring configuration
stopMonitoringButton.addEventListener("click", async () => {

    await chrome.storage.local.set({
        monitoringConfig: {
            active: false,
            stoppedAt: new Date().toISOString()
        }
    });

    await loadMonitoring();

});


// Restore monitoring status when popup opens
loadMonitoring();

