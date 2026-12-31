/**
 * Personalize your private New Year 2027 web page here.
 * Edit any text, names, passcode, or stats — then refresh the page.
 */
window.SITE_CONFIG = {
  // Names
  recipientName: "My Love",
  senderName: "Ayush",

  // Unlock settings
  // Target midnight in local time: Jan 1, 2027 00:00:00
  unlockAt: "2027-01-01T00:00:00",
  // Optional passcode for extra privacy (set to "" to disable passcode prompt)
  passcode: "2027",
  passcodeHint: "Our new year together",

  // Intro note shown on the first scalloped card / envelope
  introTitle: "Happy New Year, My Love!",
  introBody:
    "Before you open this, I just want to remind you how much you mean to me and how grateful I am for every chai, every laugh, and every quiet moment we shared in 2026. I put this little corner of the internet together just for us.",

  // 2026 Wrapped stats
  wrapped: {
    subtitle: "A little recap of our year together",
    stats: [
      { label: "OUR RITUAL", value: "Hum Tum & Chai" },
      { label: "BEST CORE MEMORY", value: "Every late evening with you" },
      { label: "PHRASE OF THE YEAR", value: "\"Ek cup chai aur?\"" },
      { label: "OUR COMFORT VIBE", value: "Quiet drives & warm lights" }
    ],
    soundtrackTitle: "OUR TOP THREE SOUNDTRACK OF 2026",
    soundtrack: [
      { title: "Hum Tum", artist: "Chai & Rain" },
      { title: "Nothing's New", artist: "Rio Romeo" },
      { title: "Until I Found You", artist: "Stephen Sanchez" }
    ]
  },

  // Music player (optional: put an .mp3 path in audioSrc, or leave "" to use the built-in warm music-box / ambient synth)
  music: {
    title: "Our Midnight Song",
    artist: "Press play for our soundtrack",
    audioSrc: ""
  },

  // 2027 Bucket List
  bucketList: [
    "Have a sunset chai date somewhere new",
    "Take a spontaneous weekend trip together",
    "Cook a whole dinner together from scratch",
    "Recreate our favorite photo from 2026",
    "Go on a late-night drive with our playlist",
    "Watch the sunrise together without checking phones",
    "Try a new cafe every month for a year",
    "Make a 2027 memory reel twice as long as this one"
  ],

  // Heartfelt Midnight Letter
  letter: {
    heading: "Happy New Year, My Love!",
    subheading: "play the song and read the letter",
    paragraphs: [
      "Looking back on 2026, my favorite parts weren't the big days on the calendar — they were the ordinary ones that turned golden just because you were there. The kulhad chai stops, the blurry selfies, the inside jokes, and the way even silence feels easy with you.",
      "As we step into 2027, my biggest wish is simple: more mornings, more chai, more chaotic little videos in our memories folder, and more quiet moments where it's just hum tum.",
      "Thank you for being my favorite person, my safe place, and the sweetest part of every single day. Here's to another year of us."
    ],
    closing: "Forever yours,"
  }
};
