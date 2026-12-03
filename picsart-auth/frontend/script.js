"use strict";

// ---------------------------------------------------------------------------
// API հասցեներ
// ---------------------------------------------------------------------------
const API = {
    register: "/api/auth/register",
    login: "/api/auth/login",
    logout: "/api/auth/logout",
    profile: "/api/auth/profile",
    password: "/api/auth/password",
    account: "/api/auth/account"
};

const NETWORK_ERROR_MESSAGE = "Cannot connect to server";

// ---------------------------------------------------------------------------
// DOM տարրեր
// ---------------------------------------------------------------------------
const byId = (id) => document.getElementById(id);

// Ձևեր
const registerForm = byId("registerForm");
const loginForm = byId("loginForm");
const updateProfileForm = byId("updateProfileForm");
const changePasswordForm = byId("changePasswordForm");
const deleteAccountForm = byId("deleteAccountForm");

// Հաղորդագրությունների դաշտեր
const registerMessage = byId("registerMessage");
const loginMessage = byId("loginMessage");
const updateProfileMessage = byId("updateProfileMessage");
const changePasswordMessage = byId("changePasswordMessage");
const deleteAccountMessage = byId("deleteAccountMessage");

// Էջի բաժիններ
const sections = {
    register: byId("registerSection"),
    login: byId("loginSection"),
    profile: byId("profileSection")
};
const loginPrompt = byId("loginPrompt");
const registerPrompt = byId("registerPrompt");

// Profile-ի տվյալներ
const profileName = byId("profileName");
const profileEmail = byId("profileEmail");

// Կոճակներ
const logoutButton = byId("logoutButton");
const showLoginButton = byId("showLoginButton");
const showRegisterButton = byId("showRegisterButton");

// ---------------------------------------------------------------------------
// Օգնական ֆունկցիաներ
// ---------------------------------------------------------------------------

// Մեկ տեղից կառավարում ենք, թե որ բաժինն է երևում՝ "register" | "login" | "profile"
function setView(view) {
    for (const [name, section] of Object.entries(sections)) {
        section.hidden = name !== view;
    }

    loginPrompt.hidden = view !== "register";
    registerPrompt.hidden = view !== "login";
}

function setMessage(element, text) {
    element.textContent = text ?? "";
}

// Ձևի դաշտերը վերածում է օբյեկտի՝ ըստ input-ների name ատրիբուտի
// (name-երը համընկնում են API-ի և DB-ի անունների հետ՝ full_name, email, password...)
function getFormData(form) {
    return Object.fromEntries(new FormData(form));
}

// Ընդհանուր fetch՝ JSON ուղարկելու/ստանալու համար
async function request(url, { method = "GET", body } = {}) {
    const options = { method };

    if (body !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    return { ok: response.ok, data };
}

// Ձևի submit-ի ընդհանուր շրջանակ՝ preventDefault + ցանցի սխալի մշակում
function handleSubmit(form, messageElement, handler) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        try {
            await handler();
        } catch (error) {
            console.error(error);
            setMessage(messageElement, NETWORK_ERROR_MESSAGE);
        }
    });
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------
function showProfile(user) {
    setView("profile");

    profileName.textContent = `Name: ${user.full_name}`;
    profileEmail.textContent = `Email: ${user.email}`;

    updateProfileForm.elements.full_name.value = user.full_name;
}

async function loadProfile() {
    const { ok, data } = await request(API.profile);

    if (ok) {
        showProfile(data.user);
    }

    return ok;
}

// ---------------------------------------------------------------------------
// Ձևերի մշակիչներ
// ---------------------------------------------------------------------------

// REGISTRATION
handleSubmit(registerForm, registerMessage, async () => {
    const { ok, data } = await request(API.register, {
        method: "POST",
        body: getFormData(registerForm)
    });

    setMessage(registerMessage, data.message);

    if (ok) {
        registerForm.reset();
        setView("login");
        setMessage(loginMessage, "Registration successful. Please sign in.");
    }
});

// LOGIN
handleSubmit(loginForm, loginMessage, async () => {
    const { ok, data } = await request(API.login, {
        method: "POST",
        body: getFormData(loginForm)
    });

    setMessage(loginMessage, data.message);

    if (ok) {
        loginForm.reset();
        await loadProfile();
    }
});

// UPDATE NAME
handleSubmit(updateProfileForm, updateProfileMessage, async () => {
    const { ok, data } = await request(API.profile, {
        method: "PATCH",
        body: getFormData(updateProfileForm)
    });

    setMessage(updateProfileMessage, data.message);

    if (ok) {
        showProfile(data.user);
    }
});

// CHANGE PASSWORD
handleSubmit(changePasswordForm, changePasswordMessage, async () => {
    const { ok, data } = await request(API.password, {
        method: "PATCH",
        body: getFormData(changePasswordForm)
    });

    setMessage(changePasswordMessage, data.message);

    if (ok) {
        changePasswordForm.reset();
    }
});

// DELETE ACCOUNT
handleSubmit(deleteAccountForm, deleteAccountMessage, async () => {
    const confirmed = confirm(
        "Are you sure you want to permanently delete your account?"
    );

    if (!confirmed) {
        return;
    }

    const { ok, data } = await request(API.account, {
        method: "DELETE",
        body: getFormData(deleteAccountForm)
    });

    setMessage(deleteAccountMessage, data.message);

    if (ok) {
        deleteAccountForm.reset();
        setView("register");
        setMessage(registerMessage, "Your account has been deleted.");
    }
});

// LOGOUT
logoutButton.addEventListener("click", async () => {
    try {
        const { ok, data } = await request(API.logout, { method: "POST" });

        if (ok) {
            setView("login");
            setMessage(loginMessage, data.message);
        }
    } catch (error) {
        console.error(error);
    }
});

// Registration և Login էջերի անցում
showLoginButton.addEventListener("click", () => setView("login"));
showRegisterButton.addEventListener("click", () => setView("register"));

// ---------------------------------------------------------------------------
// Էջը բացելիս ստուգում ենք՝ օգտատերն արդեն մուտք գործե՞լ է
// ---------------------------------------------------------------------------
async function init() {
    try {
        const isLoggedIn = await loadProfile();

        if (!isLoggedIn) {
            setView("register");
        }
    } catch (error) {
        console.error(error);
        setView("register");
    }
}

init();
