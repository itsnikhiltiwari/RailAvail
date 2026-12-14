console.log("Train Seat Alert started");


// Popup se message receive
chrome.runtime.onMessage.addListener((message) => {

    if (message.type === "START_MONITORING") {

        console.log("Monitoring:", message.data);

        // Abhi testing ke liye
        checkTrainAvailability(message.data);
    }

});


// --------------------------------------------------
// Train availability checker
// --------------------------------------------------

async function checkTrainAvailability(search) {

    /*
        Abhi dummy data hai.

        Baad me isi function ke andar:
        
        Backend API
              ↓
        Railway availability
              ↓
        trains array
    */

    const trains = [

        {
            trainNumber: "12310",
            trainName: "Rajdhani Express",
            from: search.fromStation,
            to: search.toStation,
            journeyDate: search.fromDate,
            travelClass: search.travelClass,
            availability: "AVAILABLE",
            seats: 2
        },

        {
            trainNumber: "12392",
            trainName: "Shramjeevi Express",
            from: search.fromStation,
            to: search.toStation,
            journeyDate: search.toDate,
            travelClass: search.travelClass,
            availability: "AVAILABLE",
            seats: 4
        },

        {
            trainNumber: "12424",
            trainName: "Dibrugarh Rajdhani",
            from: search.fromStation,
            to: search.toStation,
            journeyDate: search.fromDate,
            travelClass: search.travelClass,
            availability: "WAITLIST",
            seats: 0
        }

    ];


    // Sirf AVAILABLE trains
    const availableTrains = trains.filter(
        train => train.availability === "AVAILABLE"
    );


    console.log(
        "Available trains:",
        availableTrains
    );


    // Har available train ki notification
    for (const train of availableTrains) {

        await sendAvailabilityNotification(train);

    }

}


// --------------------------------------------------
// Notification
// --------------------------------------------------

async function sendAvailabilityNotification(train) {

    const notificationId =
        `train-${train.trainNumber}-${train.journeyDate}-${train.travelClass}`;


    chrome.notifications.create(
        notificationId,

        {
            type: "basic",

            iconUrl: "icon.png",

            title: "🚆 Seat Available!",

            message:
                `${train.trainNumber} - ${train.trainName}\n` +
                `${train.from} → ${train.to}\n` +
                `${train.journeyDate} | ${train.travelClass}\n` +
                `${train.seats} seats available`,

            priority: 2
        },

        () => {

            console.log(
                "Notification sent:",
                train.trainNumber,
                train.trainName
            );

        }
    );

}