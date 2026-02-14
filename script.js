 
 let audio;
let playBtn;
let musicTime;

 
 
 
 let currentUser = localStorage.getItem("currentUser");

if(!currentUser){
    window.location.href = "login.html";
}

 
 
 
//  if (!localStorage.getItem("loggedInUser")) {
//     window.location.href = "login.html";
// }

  
  
  
  let users = JSON.parse(localStorage.getItem("users")) || {};

if (!users[currentUser]) {
    users[currentUser] = { subjects: [], history: {} };
}

let subjects = users[currentUser].subjects || [];


function addSubject() {
    let subject = document.getElementById("subject").value;
    let examDate = document.getElementById("examDate").value;

    if (subject === "" || examDate === "") {
        alert("Please fill all fields");
        return;
    }

    let today = new Date();
    let exam = new Date(examDate);
    let daysLeft = Math.ceil((exam - today) / (1000 * 60 * 60 * 24));

    subjects.push({
        subject: subject,
        examDate: examDate,
        daysLeft: daysLeft
    });

    users[currentUser].subjects = subjects;
localStorage.setItem("users", JSON.stringify(users));


    displaySubjects();
}

function displaySubjects() {

    let list = document.getElementById("subjectList");

    // 👇 Ye line add karo
    if (!list) return;

    list.innerHTML = "";

    subjects.sort((a, b) => a.daysLeft - b.daysLeft);

    subjects.forEach((item) => {
        let li = document.createElement("li");
        li.innerHTML = `
            <strong>${item.subject}</strong><br>
            Exam Date: ${item.examDate}<br>
            Days Left: ${item.daysLeft}
        `;
        list.appendChild(li);
    });
}


displaySubjects();

function generateSchedule() {

    let totalHours = parseFloat(document.getElementById("studyHours").value);

    if (subjects.length === 0) {
        alert("Add subjects first!");
        return;
    }

    if (!totalHours || totalHours <= 0) {
        alert("Enter valid study hours");
        return;
    }

    // Remove subjects whose exam is over
    subjects = subjects.filter(sub => sub.daysLeft > 0);

    subjects.sort((a, b) => a.daysLeft - b.daysLeft);

    let totalWeight = 0;

    subjects.forEach(sub => {
        totalWeight += (1 / sub.daysLeft);
    });

    let list = document.getElementById("subjectList");
    list.innerHTML = "<h3>Today's Smart Study Plan</h3>";

    subjects.forEach(sub => {

        let weight = (1 / sub.daysLeft) / totalWeight;
        let allocatedHours = (weight * totalHours).toFixed(2);

        let li = document.createElement("li");

        li.innerHTML = `
            <strong>${sub.subject}</strong><br>
            Study Today: ${allocatedHours} Hours<br>
            Exam in: ${sub.daysLeft} Days
        `;

        list.appendChild(li);
    });

}



let timerInterval;
let seconds = 0;
let timerRunning = false;

function startTimer() {
    if (timerRunning) return;

    timerRunning = true;

    timerInterval = setInterval(() => {
        seconds++;

        let hrs = Math.floor(seconds / 3600);
        let mins = Math.floor((seconds % 3600) / 60);
        let secs = seconds % 60;

        document.getElementById("timer").innerText =
            String(hrs).padStart(2, '0') + ":" +
            String(mins).padStart(2, '0') + ":" +
            String(secs).padStart(2, '0');

        localStorage.setItem("studyTime", seconds);

    }, 1000);
}

function stopTimer() {

    if (!timerRunning) return;

    clearInterval(timerInterval);
    timerRunning = false;

    let selectedSubject = document.getElementById("currentSubject").value;

    // Users data load karo
    let users = JSON.parse(localStorage.getItem("users")) || {};

    // Agar user nahi mila to bana do
    if (!users[currentUser]) {
        users[currentUser] = { subjects: [], history: {} };
    }

    // Agar history nahi hai to create karo
    if (!users[currentUser].history) {
        users[currentUser].history = {};
    }

    let history = users[currentUser].history;

    // Aaj ki date
    let today = new Date().toLocaleDateString();

    // Agar aaj ka record nahi hai to create karo
    if (!history[today]) {
        history[today] = {};
    }

    // Agar subject ka record nahi hai to 0 se start karo
    if (!history[today][selectedSubject]) {
        history[today][selectedSubject] = 0;
    }

    // Seconds add karo
    history[today][selectedSubject] += seconds;

    // Save back to users
    users[currentUser].history = history;
    localStorage.setItem("users", JSON.stringify(users));

    // Reset timer
    seconds = 0;
    localStorage.removeItem("studyTime");
    document.getElementById("timer").innerText = "00:00:00";

    // Music stop (safe way)
    if (audio) {
        audio.pause();
        audio.currentTime = 0;
    }

    // 🔥 Dashboard refresh karo
    showDashboard();
}




window.onload = function () {
    let savedTime = localStorage.getItem("studyTime");
    if (savedTime) {
        seconds = parseInt(savedTime);
    }
};


window.addEventListener("beforeunload", function (e) {
    if (timerRunning) {
        e.preventDefault();
        e.returnValue = "Timer is running! Are you sure you want to leave?";
    }
});


document.addEventListener("visibilitychange", function () {
    if (document.hidden && timerRunning) {
        stopTimer();
        alert("Timer stopped because you left the page.");
    }
});

function updateSubjectDropdown() {

    let dropdown = document.getElementById("currentSubject");

    // 👇 THIS LINE FIXES EVERYTHING
    if (!dropdown) return;

    dropdown.innerHTML = "";

    let users = JSON.parse(localStorage.getItem("users")) || {};
    let currentUser = localStorage.getItem("currentUser");

    let subjects = users[currentUser]?.subjects || [];

    if (subjects.length === 0) {
        let option = document.createElement("option");
        option.textContent = "No Subjects Added";
        dropdown.appendChild(option);
        return;
    }

    subjects.forEach(sub => {
        let option = document.createElement("option");
        option.value = sub.subject;
        option.textContent = sub.subject;
        dropdown.appendChild(option);
    });
}



updateSubjectDropdown();


function showDashboard() {

    let dashboard = document.getElementById("dashboard");

    // 👇 THIS LINE FIXES EVERYTHING
    if (!dashboard) return;

    let users = JSON.parse(localStorage.getItem("users")) || {};
    let currentUser = localStorage.getItem("currentUser");

    if (!users[currentUser] || !users[currentUser].history) {
        dashboard.innerHTML = "<p>No study history yet</p>";
        return;
    }

    let history = users[currentUser].history;

    dashboard.innerHTML = "<h3>Study History</h3>";

    for (let date in history) {

        dashboard.innerHTML += `<h4>${date}</h4>`;

        for (let subject in history[date]) {

            let totalSeconds = history[date][subject];

            let hours = Math.floor(totalSeconds / 3600);
            let minutes = Math.floor((totalSeconds % 3600) / 60);
            let seconds = totalSeconds % 60;

            dashboard.innerHTML += 
                `<p>${subject} : ${hours}h ${minutes}m ${seconds}s</p>`;
        }

        dashboard.innerHTML += "<hr>";
    }
}



showDashboard();




function goToStudyTime() {
    window.location.href = "studytime.html";
}
  

function goBack() {
    window.location.href = "index.html";
}





function logout(){
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", function () {

    audio = document.getElementById("audioPlayer");
    playBtn = document.getElementById("playBtn");
    musicTime = document.getElementById("musicTime");

    playBtn.addEventListener("click", function () {

    let selectedMusic = document.getElementById("musicSelect").value;

    if (selectedMusic === "") {
        alert("Select music first");
        return;
    }

    // Only set src if different
    if (audio.getAttribute("data-current") !== selectedMusic) {
        audio.src = selectedMusic;
        audio.setAttribute("data-current", selectedMusic);
    }

    if (audio.paused) {
        audio.play();
        playBtn.innerHTML = "⏸";
    } else {
        audio.pause();
        playBtn.innerHTML = "▶";
    }

});


    audio.addEventListener("timeupdate", function () {

        if (!isNaN(audio.duration)) {

            let current = formatTime(Math.floor(audio.currentTime));
            let total = formatTime(Math.floor(audio.duration));

            musicTime.innerText = current + " / " + total;
        }

    });

});


function formatTime(seconds) {

    if (isNaN(seconds)) return "00:00";

    let mins = Math.floor(seconds / 60);
    let secs = Math.floor(seconds % 60);

    return String(mins).padStart(2, '0') + ":" +
           String(secs).padStart(2, '0');
}


function updateDateTime() {

    let box = document.getElementById("dateTimeBox");
    if (!box) return;

    let now = new Date();

    let days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    let day = days[now.getDay()];

    let date = now.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    let time = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
});


   box.innerHTML = `📅 ${day}, ${date} ⏰ ${time}`;

}

updateDateTime();
setInterval(updateDateTime, 1000);




    

