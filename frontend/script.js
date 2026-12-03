
// Գտնում ենք Registration և Login ձևերը
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

// Գտնում ենք հաղորդագրությունների դաշտերը
const registerMessage = document.getElementById("registerMessage");
const loginMessage = document.getElementById("loginMessage");

// Գտնում ենք էջի բաժինները
const registerSection = document.getElementById("registerSection");
const loginSection = document.getElementById("loginSection");
const profileSection = document.getElementById("profileSection");

// Profile-ի տվյալների դաշտերը
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

// Profile-ի փոփոխման ձևերը
const updateProfileForm = document.getElementById("updateProfileForm");
const changePasswordForm = document.getElementById("changePasswordForm");
const deleteAccountForm = document.getElementById("deleteAccountForm");

// Հաղորդագրությունների դաշտերը
const updateProfileMessage = document.getElementById("updateProfileMessage");
const changePasswordMessage = document.getElementById("changePasswordMessage");
const deleteAccountMessage = document.getElementById("deleteAccountMessage");

// Logout և էջերի անցման կոճակները
const logoutButton = document.getElementById("logoutButton");
const showLoginButton = document.getElementById("showLoginButton");
const showRegisterButton = document.getElementById("showRegisterButton");


const loginPrompt = document.getElementById("loginPrompt");
const registerPrompt = document.getElementById("registerPrompt");

// Մեկ տեղից կառավարում ենք, թե որ բաժինն է երևում՝ "register" | "login" | "profile"
function setView(view) {
    registerSection.hidden = view !== "register";
    loginSection.hidden = view !== "login";
    profileSection.hidden = view !== "profile";
    loginPrompt.hidden = view !== "register";
    registerPrompt.hidden = view !== "login";
}

// Ցուցադրում ենք Profile-ը
function showProfile(user) {
    setView("profile");

    profileName.textContent = `Name: ${user.full_name}`;
    profileEmail.textContent = `Email: ${user.email}`;

    document.getElementById("editfull_name").value = user.full_name;
}


// Ցուցադրում ենք Registration էջը
function showAuthForms() {
    setView("register");
}


// REGISTRATION
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const full_name = document.getElementById("full_name").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ full_name, email, password })
        });

        const data = await response.json();

        registerMessage.textContent = data.message;

        if (response.ok) {
            registerForm.reset();
            setView("login");
            loginMessage.textContent = "Registration successful. Please sign in.";
        }

    } catch (error) {
        console.error(error);
        registerMessage.textContent = "Cannot connect to server";
    }
});


// LOGIN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        loginMessage.textContent = data.message;

        if (response.ok) {
            loginForm.reset();

            const profileResponse = await fetch("/api/auth/profile");
            const profileData = await profileResponse.json();

            if (profileResponse.ok) {
                showProfile(profileData.user);
            }
        }

    } catch (error) {
        console.error(error);
        loginMessage.textContent = "Cannot connect to server";
    }
});


// UPDATE NAME
updateProfileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const full_name = document.getElementById("editFfull_name").value;

    try {
        const response = await fetch("/api/auth/profile", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ full_name })
        });

        const data = await response.json();

        updateProfileMessage.textContent = data.message;

        if (response.ok) {
            showProfile(data.user);
        }

    } catch (error) {
        console.error(error);
        updateProfileMessage.textContent = "Cannot connect to server";
    }
});


// CHANGE PASSWORD
changePasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;

    try {
        const response = await fetch("/api/auth/password", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        const data = await response.json();

        changePasswordMessage.textContent = data.message;

        if (response.ok) {
            changePasswordForm.reset();
        }

    } catch (error) {
        console.error(error);
        changePasswordMessage.textContent = "Cannot connect to server";
    }
});


// DELETE ACCOUNT
deleteAccountForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const confirmed = confirm(
        "Are you sure you want to permanently delete your account?"
    );

    if (!confirmed) {
        return;
    }

    const password = document.getElementById("deletePassword").value;

    try {
        const response = await fetch("/api/auth/account", {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ password })
        });

        const data = await response.json();

        deleteAccountMessage.textContent = data.message;

        if (response.ok) {
            deleteAccountForm.reset();
            showAuthForms();
            registerMessage.textContent = "Your account has been deleted.";
        }

    } catch (error) {
        console.error(error);
        deleteAccountMessage.textContent = "Cannot connect to server";
    }
});


// LOGOUT
logoutButton.addEventListener("click", async () => {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST"
        });

        const data = await response.json();

        if (response.ok) {
            setView("login");
            loginMessage.textContent = data.message;
        }

    } catch (error) {
        console.error(error);
    }
});


// Ստուգում ենք՝ օգտատերն արդեն մուտք գործե՞լ է
async function checkLoginStatus() {
    try {
        const response = await fetch("/api/auth/profile");
        const data = await response.json();

        if (response.ok) {
            showProfile(data.user);
        } else {
            showAuthForms();
        }

    } catch (error) {
        console.error(error);
        showAuthForms();
    }
}


// Registration և Login էջերի անցում
showLoginButton.addEventListener("click", () => setView("login"));
showRegisterButton.addEventListener("click", () => setView("register"));


// Էջը բացելիս ստուգում ենք մուտքի կարգավիճակը
checkLoginStatus();
