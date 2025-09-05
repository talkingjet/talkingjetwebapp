const questions2025 = [
    { text: 'How have you been feeling lately?', 
        options: [
            'Mostly good, just the usual ups and downs.', 
            'A bit stressed or down, but getting by.', 
            'Often struggling or feeling low.', 
            'Really down and finding it hard to cope.'] 
    },
    { text: 'How are you sleeping?', 
        options: [
            'Sleeping well, feeling rested.', 
            'Some nights are good, others not so much.', 
            'Hard to fall asleep or stay asleep most nights.', 
            'Barely sleeping or sleeping too much but still tired.'] 
    },
    { text: 'How are you handling everyday things like work or home tasks?', 
        options: [
            'Doing fine, getting things done.', 
            "Managing, but it's a bit tough sometimes.", 
            'Struggling to keep up with things.', 
            'Not able to manage much at all right now.'] 
    },
    { text: "Do you feel connected to the people around you?", 
        options: [
            "Yes, I feel supported and connected.",
            "I'm connected, but feel distant sometimes.",
            "I often feel lonely or left out.",
            "I feel really isolated and alone.",
        ] 
    },
    { text: "Have you had any thoughts of hurting yourself or feeling like life isn't worth it?", 
        options: [
            "No, I haven't had those thoughts.",
            "Maybe once or twice, but they pass quickly.",
            "I've had these thoughts more often lately, but wouldn't act on them.",
            "Yes, I've been seriously thinking about it.",
        ] 
    },    
    { text: "How stressed or anxious are you feeling?", 
        options: [
            "Not too stressed, feeling calm.",
            "A bit stressed, but handling it.",
            "Pretty stressed or anxious, and it's getting tough.",
            "Very stressed or anxious, and it's overwhelming.",
        ] 
    },
    { text: "How do you feel about the future?", 
        options: [
            "Hopeful and positive.",
            "Unsure, but think it will get better.",
            "Worried or uncertain about what's ahead.",
            "Feeling hopeless and can't imagine things improving.",
        ] 
    },
];

const jautajumi2025 = [
    { text: 'Kā tu pēdējā laikā jūties?', 
        options: [
            'Pārsvarā labi, tikai ierastās kāpumi un kritumi.', 
            'Mazliet satraukts vai nomākts, bet tieku galā.', 
            'Bieži jūtos slikti vai nomākts.', 
            'Ļoti nomākts, grūti tikt galā.' ] 
    },
    { text: 'Kā tu guli?', 
        options: [
            'Guļu labi, jūtos atpūties.', 
            'Dažas naktis ir labas, citas ne tik ļoti.', 
            'Grūti aizmigt vai noturēt miegu lielāko daļu nakšu.', 
            'Gandrīz neguļu vai guļu pārāk daudz, bet joprojām jūtos noguris.' ] 
    },
    { text: 'Kā tu tiec galā ar ikdienas lietām, piemēram, darbu vai mājas darbiem?', 
        options: [
            'Viss kārtībā, visu paveicu.', 
            'Tieku galā, bet dažreiz ir grūti.', 
            'Grūti tikt līdzi lietām.', 
            'Šobrīd gandrīz neko nevaru paveikt.' ] 
    },
    { text: 'Vai jūties saistīts ar apkārtējiem cilvēkiem?', 
        options: [
            'Jā, jūtos atbalstīts un saistīts.',
            'Esmu saistīts, bet dažreiz jūtos attālināts.',
            'Bieži jūtos vientuļš vai atstumts.',
            'Jūtos ļoti izolēts un viens.' ] 
    },
    { text: 'Vai tev ir bijušas domas par sevis sāpināšanu vai sajūta, ka dzīvei nav jēgas?', 
        options: [
            'Nē, man tādu domu nav bijis.',
            'Varbūt vienu vai divas reizes, bet tās ātri pāriet.',
            'Pēdējā laikā šādas domas ir biežāk, bet nerīkošos pēc tām.',
            'Jā, es nopietni par to domāju.' ] 
    },    
    { text: 'Cik satraukts vai noraizējies tu jūties?', 
        options: [
            'Ne pārāk satraukts, jūtos mierīgs.',
            'Mazliet satraukts, bet tieku galā.',
            'Ļoti satraukts vai noraizējies, un kļūst grūti.',
            'Ļoti satraukts vai noraizējies, un tas ir pārņēmis.' ] 
    },
    { text: 'Kā tu raugies uz nākotni?', 
        options: [
            'Cerīgi un pozitīvi.',
            'Nezinu, bet domāju, ka kļūs labāk.',
            'Uztraucos vai neesmu drošs par nākotni.',
            'Jūtos bezcerīgi un nespēju iedomāties, ka kaut kas uzlabosies.' ] 
    },
];

module.exports = {questions2025, jautajumi2025}