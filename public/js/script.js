// Nav burger
let burgerAnim = false;
function burger(anim) {
    if (burgerAnim == false) {
        const burgerNav = document.getElementById("burger-nav");
        burgerNav.removeAttribute("class");
        burgerNav.setAttribute("class", "burger-nav-anim-down display-column-center"); 
        burgerAnim = true;
    }else {
        const burgerNav = document.getElementById("burger-nav");
        burgerNav.removeAttribute("class");
        burgerNav.setAttribute("class", "burger-nav-anim-up display-column-center"); 
        burgerAnim = false;
    }
}

const drop = document.getElementById("dropDown");
let dropDownDisplay = false
function indexDropDown() {
    if (dropDownDisplay == false) {
        drop.removeAttribute("class")
        drop.setAttribute("class", "drop-down-left-2"); 
        dropDownDisplay = true;
    } else {
        drop.removeAttribute("class")
        drop.setAttribute("class", "nodisplay"); 
        dropDownDisplay = false;
    }
}

//Index QA drop down
function qaDropDown(answ) {
    // Get the answer element by its ID
    const answerElement = document.getElementById("answer" + answ);
    
    // Check if the element has the nodisplay class
    if (answerElement.classList.contains("nodisplay")) {
        // If it has nodisplay, remove it and add textDark-j
        answerElement.classList.remove("nodisplay");
        answerElement.classList.add("textDark-j");
    } else {
        // If it doesn't have nodisplay, add it and remove textDark-j
        answerElement.classList.add("nodisplay");
        answerElement.classList.remove("textDark-j");
    }
}

//Register User
function regUserStep1() {
    alert("Step one.. registration.. continue")
}


//------------------------------------- MODALS
function modalClose(modalName) {
    const modal = document.getElementById(modalName)
    modal.removeAttribute("class");
    modal.setAttribute("class", "nodisplay")
}

const modalAlert = document.getElementById("modal-alert")
function modalAlertClose() {
    modalAlert.removeAttribute("class");
    modalAlert.setAttribute("class", "nodisplay")
}

const modalAddSchadule = document.getElementById("modal-add-schadule")
function mentorAddSchedule(x) {
    if (x === 1) {
        modalAddSchadule.removeAttribute("class");
        modalAddSchadule.setAttribute("class", "modal-add-schadule")
    } else {
        modalAddSchadule.removeAttribute("class");
        modalAddSchadule.setAttribute("class", "nodisplay")
    }
}

const bookSessionModal = document.getElementById("modal-book-a-session")
function bookSession(x, dateTime) {
    if (x === 1) {
        bookSessionModal.removeAttribute("class");
        bookSessionModal.setAttribute("class", "modal-book-a-session");
        
        // Format the dateTime for display
        const date = new Date(dateTime);
        const formattedDate = date.toLocaleDateString();
        const formattedTime = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        // Set the dateTime in the modal display and hidden input
        document.getElementById('modalDateTime').textContent = `${formattedDate} ${formattedTime}`;
        document.getElementById('dateTime').value = dateTime;
    } else {
        bookSessionModal.removeAttribute("class");
        bookSessionModal.setAttribute("class", "nodisplay")
    }
}