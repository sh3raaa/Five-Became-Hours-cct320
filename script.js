let stage = 1;
let minutes = 0;
let seconds = 0;
let postCount = 0;
let likes = 0;
let notifications = 0;
let soundOn = false;
let clockTimer;
let holdTimer;
let holdProgress = 0;

let titles = ["The promise", "The distraction", "The loop", "Lost time", "Disconnected"];
let descriptions = [
    "It's 10 PM. You tell yourself you'll only spend five minutes on your phone.",
    "You find a few posts you like and keep scrolling.",
    "New posts keep showing up and time starts moving faster.",
    "You've been here longer than you planned. Is it time to stop?",
    "You finally put the phone down. Look at how much time went by."
];

let users = ["mayya", "sara33", "lina_", "Mahmood_NQ", "reemZ", "Mohamad"];
let captions = ["Tims before class", "finally home", "today's sky", "weekend plans", "Matcha ;)", "One more post"];
let colors = ["#edc5ce", "#c9dfd1", "#d9c9ee", "#c7d9eb", "#f3d4ae", "#e4c4dc"];
let messages = ["You have new posts", "Someone just posted", "More posts for you"];

let feed = document.getElementById("feed");
let holdButton = document.getElementById("holdButton");
let ping = document.getElementById("ping");

//it cchanges the stage and its colors
function changeStage(number) {
    stage = number;
    document.body.className = "stage" + stage;
    document.getElementById("stageNumber").textContent = "Stage " + stage + " of 5";
    document.getElementById("stageTitle").textContent = titles[stage - 1];
    document.getElementById("stageText").textContent = descriptions[stage - 1];

    if (stage == 3) {
        newNotification();
    } else if (stage == 4) {
        document.getElementById("stopArea").hidden = false;
        newNotification();
    }
}

//it add more posts to the feed
function addPosts(amount) {
    for (let i = 0; i < amount; i++) {
        let index = postCount % captions.length;
        let post = document.createElement("article");
        post.className = "post";
        post.innerHTML = "<p><b>@" + users[index] + "</b></p>" +
            '<div class="postArt" style="background-color:' + colors[index] + '">' + captions[index] + '</div>';

        let like = document.createElement("button");
        like.className = "likeButton";
        like.textContent = "♡ Like";
        like.setAttribute("aria-pressed", "false");
        like.addEventListener("click", likePost);
        post.appendChild(like);
        feed.appendChild(post);
        postCount++;
    }
}

function likePost(e) {
    if (e.target.className == "likeButton") {
        e.target.className = "likeButton liked";
        e.target.textContent = "♥ Liked";
        e.target.setAttribute("aria-pressed", "true");
        likes++;
    } else {
        e.target.className = "likeButton";
        e.target.textContent = "♡ Like";
        e.target.setAttribute("aria-pressed", "false");
        likes--;
    }
}

function openFeed() {
    document.getElementById("lockScreen").hidden = true;
    document.getElementById("feedScreen").hidden = false;
    changeStage(2);
    addPosts(3);
    clockTimer = setInterval(updateClock, 1000);
    feed.focus();
}

//when you reach the bottom end, two more posts appear 
function scrollFeed() {
    if (stage < 2 || stage > 4) {
        return;
    }
    if (feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 35 && postCount < 15) {
        addPosts(2);
        minutes += 2;
        displayTime();
        if (postCount == 5) {
            changeStage(3);
        } else if (postCount == 9) {
            changeStage(4);
        } else if (postCount == 15) {
            document.getElementById("scrollHint").textContent = "Still scrolling?";
        }
    }
}

//a function that makes the clock gets faster in each stage
function updateClock() {
    seconds++;
    if (stage == 2) {
        minutes += 1;
    } else if (stage == 3) {
        minutes += 3;
    } else if (stage == 4) {
        minutes += 5;
    }
    displayTime();

    if (stage >= 3 && seconds % 3 == 0) {
        newNotification();
    }
}
function displayTime() {
    document.getElementById("timeSpent").textContent = "Time spent: " + minutes + " min";
    let total = 22 * 60 + minutes;
    let hour = Math.floor(total / 60) % 24;
    let minute = total % 60;
    let period = "AM";

    if (hour >= 12) {
        period = "PM";
    }
    hour = hour % 12;
    if (hour == 0) {
        hour = 12;
    }
    if (minute < 10) {
        minute = "0" + minute;
    }
    document.getElementById("clock").textContent = hour + ":" + minute + " " + period;
}

function newNotification() {
    let index = notifications % messages.length;
    notifications++;
    document.getElementById("notificationCount").textContent = notifications;
    document.getElementById("toast").hidden = false;
    document.getElementById("toast").textContent = messages[index];
    if (soundOn) {
        ping.currentTime = 0;
        ping.play().catch(function() {});
    }
}

function toggleSound() {
    soundOn = !soundOn;
    document.getElementById("soundButton").setAttribute("aria-pressed", soundOn);
    if (soundOn) {
        document.getElementById("soundButton").textContent = "Sound on";
        ping.volume = 0.25;
    } else {
        document.getElementById("soundButton").textContent = "Sound off";
        ping.pause();
    }
}

//fill the button while it is being held 
function startHold(e) {
    if (e.button != 0 || stage != 4 || holdTimer) {
        return;
    }
    holdTimer = setInterval(fillHold, 100);
}

function fillHold() {
    holdProgress += 5;
    document.getElementById("holdFill").style.width = holdProgress + "%";
    document.getElementById("holdLabel").textContent = holdProgress + "%";
    if (holdProgress >= 100) {
        endExperience();
    }
}

//it reesets the bar if you stop clicking early
function cancelHold() {
    clearInterval(holdTimer);
    holdTimer = null;
    holdProgress = 0;
    document.getElementById("holdFill").style.width = "0%";
    document.getElementById("holdLabel").textContent = "Hold to disconnect";
}

function endExperience() {
    if (stage < 2 || stage > 4) {
        return;
    }
    clearInterval(clockTimer);
    cancelHold();
    ping.pause();
    document.getElementById("feedScreen").hidden = true;
    document.getElementById("endScreen").hidden = false;
    changeStage(5);
    document.getElementById("finalTime").textContent = minutes + " min";
    document.getElementById("finalPosts").textContent = postCount;
    document.getElementById("finalLikes").textContent = likes;
    document.getElementById("finalNotifications").textContent = notifications;

    if (minutes > 5) {
        document.getElementById("reflection").textContent = "You planned five minutes and spent " + minutes + ". Did you notice the time?";
    } else {
        document.getElementById("reflection").textContent = "You stopped within five minutes.";
    }
    document.getElementById("restartButton").focus();
}

function restart() {
    window.location.reload();
}

document.getElementById("openFeed").addEventListener("click", openFeed);
feed.addEventListener("scroll", scrollFeed);
document.getElementById("soundButton").addEventListener("click", toggleSound);
document.getElementById("exitButton").addEventListener("click", endExperience);
document.getElementById("restartButton").addEventListener("click", restart);
holdButton.addEventListener("pointerdown", startHold);
window.addEventListener("pointerup", cancelHold);
holdButton.addEventListener("pointerleave", cancelHold);
holdButton.addEventListener("pointercancel", cancelHold);
window.addEventListener("blur", cancelHold);
