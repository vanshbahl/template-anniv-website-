/* ═══════════════════════════════════════════════════════════════════════════
 *  YOUR ANNIVERSARY WEBSITE: EDIT THIS ONE FILE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Everything personal on the site lives here: names, the password date,
 *  photo captions, the wheel prizes, the letters and the stats.
 *  You should not need to touch any other file.
 *
 *  Tips
 *  - Keep the quotes and commas exactly as they are. Only change the words.
 *  - "\n" inside a text means "new line".
 *  - Put your photos and videos in MEDIA/memories/ and list them below.
 *  - After saving, refresh the page in your browser to see the change.
 * ═══════════════════════════════════════════════════════════════════════════ */

window.SITE_CONFIG = {

  // ── 1. THE BASICS ───────────────────────────────────────────────────────────
  yourName:    "Alex",          // you (used for the signature)
  partnerName: "Sam",           // the person this site is for
  anniversaryDate: "2026-08-07", // YYYY-MM-DD, used for "X days before our anniversary"
  anniversaryLabel: "1st",       // shown as "our 1st anniversary"
  browserTabTitle: "Happy Anniversary ❤️",

  // Background music. Drop an mp3 into MEDIA/music/ and put its path here.
  // Leave it as "" for no music.
  music: "",

  // ── 2. FIRST SCREEN ─────────────────────────────────────────────────────────
  intro: {
    title:     "Happy Anniversary ❤️",
    subtitle:  "One year later... I will always choose you.",
    cardTitle: "SUPER Private Invitation",
    cardText:  "This experience has been created for one most special person only.\nPlease verify your identity before entering.",
    button:    "ENTER →"
  },

  // ── 3. PASSWORD SCREEN ──────────────────────────────────────────────────────
  // The password is a 6-digit date. Pick a date that only the two of you know,
  // like the day you met, written as DDMMYY (7 Aug 2025 = "070825").
  password: {
    code:        "070825",
    title:       "Identity Verification 1 💕",
    subtitle:    "Only one person knows the password.",
    label:       "Enter the Special Date",
    hint:        "DDMMYY",
    // One of these shows at random after a wrong guess
    wrongMessages: [
      "❌ Hmm... I don't think that's you.",
      "❌ Wrong date... try remembering our special day.",
      "❌ Unauthorized cuddle request detected.",
      "❌ Nice try 😌"
    ],
    successText: "Verification 1 Complete 💖",
    welcomeLine: "Welcome, my love"
  },

  // ── 4. "CHOOSE YOUR NAME" SCREEN ────────────────────────────────────────────
  // A playful fake-out: a few made-up names plus the real one.
  // Picking a decoy shows a funny "access denied" message.
  // The real name (partnerName above) is added automatically.
  identity: {
    title:    "Identity Verification 2",
    subtitle: "Please choose your name",
    decoys: [
      {
        name: "Riley",
        title: "Authorization Failed",
        lines: ["Hmm...", "Everything matched...", "except one tiny detail.", "", "This surprise wasn't made for you."]
      },
      {
        name: "Jordan",
        title: "Access Denied",
        lines: ["Identity verified.", "Invitation verified.", "Relationship...", "", "Not found."]
      },
      {
        name: "Casey",
        title: "System Notice",
        lines: ["We found you.", "We recognized you.", "", "But this heart is already taken."]
      },
      {
        name: "Morgan",
        title: "Access Restricted",
        lines: ["Everything was looking perfect...", "until we checked one last record.", "", "Access denied. 😌"]
      }
    ],
    // Shown while it "checks" (any name)
    finalChecks: ["One final verification…", "Checking relationship records…", "Cross-checking heart ownership…"],
    // Shown when the right name is picked
    correct: {
      title:  "Perfect Match Found",
      lines:  ["HI LOVE", "", "There was never another correct answer.", "This surprise has been waiting", "only for you."],
      button: "See Surprise →"
    }
  },

  // ── 5. "CONGRATULATIONS" SCREEN ─────────────────────────────────────────────
  unlocked: {
    title:    "Congratulations ❤️",
    subtitle: "You have officially unlocked a secret experience.",
    typewriter: [
      "This website exists because...",
      "out of billions of people...",
      "you somehow became",
      "my favourite person."
    ],
    button: "Experience →",
    buttonHint: "Press to start\nOur never ending tale"
  },

  // ── 6. VAULT INTRO SCREEN ───────────────────────────────────────────────────
  vault: {
    heading: "One thing before we start...",
    paragraphs: [
      "Instead of writing you\nanother simple note,",
      "I wanted you to experience one.",
      "Everything you've seen so far was only\nthe lock.",
      "Everything after this\nis what I've hidden behind it."
    ],
    quiet:      "Take your time,\nthere's no rush.\nToday is all about you ❤️",
    button:     "Open The Vault →",
    buttonHint: "Click to open the\nvault of memories"
  },

  // ── 7. MEMORY VAULT (YOUR PHOTOS AND VIDEOS) ────────────────────────────────
  // 1. Copy your photos/videos into MEDIA/memories/
  // 2. Add one line per file below: the file name and a caption.
  // 3. Optional "date" (YYYY-MM-DD) sorts the memories and shows the date.
  //    If you leave it out, a file name that starts with DDMMYY
  //    (like "140725-beach.jpg") is used as the date instead.
  // Works with .jpg .jpeg .png .webp .gif .svg .mp4 .mov
  memories: [
    { file: "example-1.svg", date: "2025-07-09", caption: "The day it all started." },
    { file: "example-2.svg", date: "2025-12-25", caption: "Our first holiday together." },
    { file: "example-3.svg", date: "2026-08-07", caption: "Exactly one year later. ❤️" }
  ],
  defaultCaption: "A little memory worth keeping forever.",
  // Labels shown above the photos as the story moves along (start → end)
  chapters: ["🌱 The Beginning", "💬 Getting Closer", "💕 Falling for You", "✨ Our Favorite Moments", "🌍 Little Adventures", "❤️ One Amazing Year"],

  // Screen after the last photo
  memoriesEnd: {
    heading:  "One Year.",
    text:     "Infinite reasons to love you,\nbut even if there were none, I still would.",
    replay:   "Replay Memories",
    continue: "Continue →"
  },

  // ── 8. THE FUTURE BOOK ──────────────────────────────────────────────────────
  future: {
    intro: ["The best part?", "None of these memories are my favourite yet.", "Because we haven't made them."],
    // Tap a card to reveal its hidden message
    cards: [
      { emoji: "✈️",  title: "Our First Trip Abroad",      status: "Status: Loading...",       message: "Passport ready. Just waiting for us. ❤️" },
      { emoji: "🌅", title: "One More Sunset Together",   status: "Status: Pending ❤️",       message: "Every sunset is prettier with you." },
      { emoji: "🏡", title: "Our Dream Home",             status: "Status: In Progress",      message: "One day, we'll call it ours." },
      { emoji: "📸", title: "10,000 More Photos",          status: "Status: Guaranteed",       message: "My gallery is never getting enough of you." },
      { emoji: "☕", title: "Countless Coffee Dates",     status: "Status: Unlimited",        message: "The coffee is optional. Your company isn't." },
      { emoji: "🎂", title: "More Birthdays Together",    status: "Status: Reserved",         message: "Every year with you is worth celebrating." },
      { emoji: "💍", title: "Every New Milestone",        status: "Status: Coming Soon",      message: "One chapter at a time." },
      { emoji: "👵👵", title: "Growing Old Together",     status: "Status: Lifetime Project", message: "Still annoying each other decades later. ❤️😂" }
    ],
    outro:  "Every chapter above is waiting for us.\nBut before that...",
    button: "Continue Our Story →"
  },

  // ── 9. SPIN THE WHEEL ───────────────────────────────────────────────────────
  // Exactly 8 prizes. The first two spins land on random prizes,
  // the third spin turns into a gift box with a short note.
  wheel: {
    title:    "One Last Game... 🎡",
    subtitle: "Let's see what fate has planned for us today.",
    prizes: [
      { icon: "🫂", title: "Unlimited Hugs for 30 min",  desc: "Be prepared to be squeezed." },
      { icon: "💸", title: "I Pay Voucher",              desc: "One date, any café, anytime." },
      { icon: "🍿", title: "Movie Night, Your Pick",     desc: "Snacks are on me." },
      { icon: "💆", title: "20 Minute Massage",          desc: "Redeem whenever you like." },
      { icon: "🍕", title: "Dinner of Your Choice",      desc: "Any place, no complaints." },
      { icon: "📝", title: "One \"Yes\" Coupon",         desc: "I have to say yes. Use wisely." },
      { icon: "🌸", title: "Surprise Flowers",           desc: "When you least expect it." },
      { icon: "🎶", title: "A Song Just for You",        desc: "Playlist made with love." }
    ],
    noteTitle: "For You ❤️",
    note: [
      "You don't need to plan today's date,\nyou never need to,",
      "because you have me.",
      "Whether it's flowers,\na lovely café,\nor simply spending the whole day together...",
      "my favourite part isn't what we do.",
      "It's that I get to do it with you.",
      "And if I could choose again...",
      "I'd still choose you."
    ]
  },

  // ── 10. OUR STORY IN NUMBERS (OPTIONAL) ─────────────────────────────────────
  // Fun chat stats. Set enabled to false to skip this whole section.
  // Numbers can come from a WhatsApp chat export, or just make them up for fun.
  numbers: {
    enabled: true,
    introLead:   "before the photos, before the memories...",
    introTitle:  "there were the messages.",
    introSub:    "120,000 of them.",
    introButton: "Show Me Our Story →",

    bigTitle: "The Big Picture",
    big: [
      { icon: "💌", value: 120000, label: "messages sent", sub: "One year. One chat. Infinite us." },
      { icon: "📅", value: 365,    label: "days together", sub: "Every single one of them." },
      { icon: "📚", value: 450000, label: "words typed",   sub: "Basically a few novels." },
      { icon: "🎨", value: 40000,  label: "emojis sent",   sub: "Every emotion. Twice." }
    ],

    // Head to head. "winner" is "you" or "partner".
    versusTitle: "Us vs Us 🤺",
    versusSub:   "No losers here. Just data.",
    versus: [
      { label: "Messages Sent",      you: "58,000", partner: "62,000", youNote: "48%", partnerNote: "52%", winner: "partner", verdict: "Out-texted by a few thousand. 🏆" },
      { label: "Who Texts First",    you: "40", partner: "60", youNote: "mornings", partnerNote: "mornings", winner: "partner", verdict: "Always the first good morning. 🥹" },
      { label: "Who Replies Faster", you: "~1 min", partner: "~2 min", youNote: "avg reply", partnerNote: "avg reply", winner: "you", verdict: "Never kept waiting. ⚡" },
      { label: "Who Laughs More",    you: "9,000", partner: "6,000", youNote: "laugh emojis", partnerNote: "laugh emojis", winner: "you", verdict: "Someone thinks they're funny. 😂" }
    ],

    // Words or nicknames you use a lot. size: "large", "medium" or "small"
    wordsTitle: "Our Little Things 🌸",
    wordsSub:   "Words that became ours.",
    words: [
      { word: "love",  count: "6,000", sub: "Not a word. A habit.",          size: "large" },
      { word: "hehe",  count: "4,200", sub: "The signature laugh.",          size: "medium" },
      { word: "sorry", count: "800",   sub: "Make up as fast as we fight.",  size: "small" },
      { word: "cutie", count: "1,500", sub: "Apparently this became a name.", size: "medium" }
    ],

    milestonesTitle: "Our Milestones 🏆",
    milestones: [
      { icon: "💬", date: "Jul 9, 2025",  title: "First Message",    sub: "Chapter one. The beginning." },
      { icon: "🏅", date: "Sep 1, 2025",  title: "First Date",       sub: "Nervous, and worth it." },
      { icon: "🏆", date: "Dec 25, 2025", title: "First Holiday",    sub: "The best gift was you." },
      { icon: "👑", date: "Aug 7, 2026",  title: "One Year",         sub: "And counting." }
    ],

    funTitle: "Okay But Actually... 😭",
    fun: [
      { icon: "🌙", value: "12 AM",  label: "Favourite hour",       sub: "Most active at midnight. Sleep is overrated." },
      { icon: "🔥", value: "1,800",  label: "Messages in one day",  sub: "Everything okay?" },
      { icon: "😭", value: "9,000",  label: "times 😭 was sent",    sub: "Most-used emoji. Make it make sense." },
      { icon: "💀", value: "120",    label: "emojis in one text",   sub: "In. One. Message." }
    ],

    loveTitle: "Love, Counted 🩷",
    love: [
      { value: "900",   label: "\"I love you\"", sub: "Typed, said, and meant every time." },
      { value: "10,000", label: "hearts sent ❤️", sub: "One for every reason." },
      { value: "250",   label: "\"miss you\"",   sub: "Every time we counted down to seeing each other." }
    ],

    finale: ["120,000 messages.", "", "One year.", "", "And my favourite conversation", "is still the one", "we're having."],
    finaleButton: "One Last Thing ❤️"
  },

  // ── 11. THE FINAL LETTER ────────────────────────────────────────────────────
  // Write your letter between the two backticks ( ` ). Line breaks are kept.
  letter: {
    teaser: "I wrote something for you...",
    text: `To my favourite person,

Happy anniversary!

I can't believe it's already been a year. Write your own letter here:
the moment you knew, your favourite memories, the little things you love
about them, and what you're looking forward to next.

Yours, always`,
    closeButton: "Fold it back 💌"
  },

  // ── 12. THANK-YOU SCREEN ────────────────────────────────────────────────────
  thankYou: {
    heading: "Thank You, Love.",
    text:    "Made with way too much love\nand a heart\nthat's completely yours.",
    // Signature line; yourName is added automatically after the dash
    replay:  "Replay Memories 🎞️",
    home:    "Go Home"
  }
};
