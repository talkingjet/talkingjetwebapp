//Links EN
const linksEN = {
    home: "/", //vēlāk nomainīt uz valodai specializētu home page
    login: "/en/login/0",
    forgotPassword: "/en/forgot-password",
    regUser: "/en/register-user",
    regMentor: "/en/mentor/register-mentor",
    services: "/en/services",
    selfHelpHub: "/en/self-help-hub",
    becomeMentor: "/en/become-mentor",
    contacts: "",
    about: "/en/about-us",
    terms: {
        terms: "/en/terms",
        termsM: "/en/terms-mentor",
        privacy: "/en/privacy-policy",
        cookie: "/en/cookie-policy"
    },
    blog: {
        post: "",
        catalog: "",
        add: "/en/blog/add",
    },
    profile: {
        myProfile: "/en/profile", // + /:myProfileID
        settings: "/en/profile/settings",
        settingsNav: {
            cookiesData: "/en/profile/settings-cookies-data",
            deleteAccount: "/en/profile/settings-delete-account"
        },
        settingsPassword: "/en/profile/settings-change-password", 
        bookSession: "/en/profile/book-session",
    },
    mentor: {
        mymentor: "/en/mentor", // + /:myMentorID
        mentorOther: "/en/mentor-other", // + /:myMentorID
        regMentor: "/en/mentor/register-mentor",
        settings: "/en/mentor/settings",
        settingsNav: {
            cookiesData: "/en/mentor/settings-cookies-data",
            deleteAccount: "/en/mentor/settings-delete-account"
        },
        settingsPassword: "/en/mentor/settings-change-password", 
    }
}
//Links LV
const linksLV = {
    home: "/lv/",
    login: "/lv/login/0",
    forgotPassword: "/lv/forgot-password",
    regUser: "/lv/register-user",
    regMentor: "/lv/mentor/register-mentor",
    services: "/lv/services",
    selfHelpHub: "/lv/self-help-hub",
    becomeMentor: "/lv/become-mentor",
    contacts: "",
    about: "/lv/about-us",
    terms: {
        terms: "/lv/terms",
        termsM: "/lv/terms-mentor",
        privacy: "/lv/privacy-policy",
        cookie: "/lv/cookie-policy"
    },
    blog: {
        post: "",
        catalog: "",
        add: "/lv/blog/add",
    },
    profile: {
        myProfile: "/lv/profile", // + /:myProfileID
        settings: "/lv/profile/settings",
        settingsNav: {
            cookiesData: "/lv/profile/settings-cookies-data",
            deleteAccount: "/lv/profile/settings-delete-account"
        },
        settingsPassword: "/lv/profile/settings-change-password", 
        bookSession: "/lv/profile/book-session",
    },
    mentor: {
        mymentor: "/lv/mentor", // + /:myMentorID
        mentorOther: "/lv/mentor-other", // + /:myMentorID
        regMentor: "/lv/mentor/register-mentor",
        settings: "/lv/mentor/settings",
        settingsNav: {
            cookiesData: "/lv/mentor/settings-cookies-data",
            deleteAccount: "/lv/mentor/settings-delete-account"
        },
        settingsPassword: "/lv/mentor/settings-change-password", 
    }
}
const socMedia = {
    instagram: "#",
    facebook: "#",
}

//Footer EN
const navEN = [
    ["HOME", linksEN.home],
    ["SERVICES", linksEN.services],
    ["SELF-HELP HUB", linksEN.selfHelpHub],
    ["BECOME A MENTOR", linksEN.becomeMentor]
]
const footerEN = [
    ["About us", linksEN.about],
    /* ["Terms of use", linksEN.terms.terms], */
    ["Privacy policy", linksEN.terms.privacy],
    ["Cookie policy", linksEN.terms.cookie],
    /* ["Instagram", socMedia.instagram],
    ["Facebook", socMedia.facebook] */
]
//Footer LV
const navLV = [ 
    ["SĀKUMS", linksLV.home],
    ["PAKALPOJUMI", linksLV.services],
    ["SELF-HELP HUB", linksLV.selfHelpHub],
    ["KĻUSTI PAR MENTORU", linksLV.becomeMentor]
]
const footerLV = [
    ["Par mums", linksLV.about],
    ["Lietošanas noteikumi", linksLV.terms.terms],
    ["Privātuma politika", linksLV.terms.privacy],
    ["Sīkfailu politika", linksLV.terms.cookie],
    /* ["Instagram", socMedia.instagram],
    ["Facebook", socMedia.facebook] */
]

const month = ["January","February","March","April","May","June","July","August","September","October","November","December"];
/* The EU 24 official languages */
const eu_lang = ["Bulgarian", "Croatian", "Czech", "Danish", "Dutch", "English", "Estonian", "Finnish", "French", "German", "Greek", "Hungarian", "Irish", "Italian", "Latvian", "Lithuanian", "Maltese", "Polish", "Portuguese", "Romanian", "Slovak", "Slovenian", "Spanish", "Swedish"]


module.exports = {linksEN, linksLV, socMedia, navEN, navLV, footerEN, footerLV, month, eu_lang}