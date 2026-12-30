/**
 * Shree Swaminarayan Gurukul International School, Bharuch — Config
 * Real contacts, social links & Campus Google Drive folders are configured!
 *
 * View-only Google Drive reminder:
 * Share -> "Anyone with the link" -> "Viewer" -> Settings Gear -> UNCHECK
 * "Viewers and commenters can see the option to download, print, and copy".
 */
const GOOGLE_SHEET_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbw6wClsaYO4OE2_Sq-JdcCbNuZmGC9WkEWGDVPuomL7QFzVul5HhlGqHuc-olfsfoZDSw/exec";

const APP_CONFIG = {
  schoolName: "Shree Swaminarayan Gurukul International School, Bharuch",
  tagline: "Admissions Open 2027-28 | NH-48, Mulad Chowk, Mandava-393001, Bharuch",
  eventBadge: "Surat Shakotsav Exhibition • Admissions 2027-28",
  address: "NH-48, Mulad Chowk, Mandava, Bharuch-393001, Gujarat",

  // Real contact details from official brochure PDF
  phoneNumber: "+919000300580",
  phoneDisplay: "+91 9000 300 580",
  whatsappNumber: "919000300580", // Confirm if WhatsApp uses this same number
  email: "bharuch@sgrs.school",
  officialWebsite: "https://sgis.school/bharuch",
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Shree+Swaminarayan+Gurukul+International+School+NH-48+Mulad+Chowk+Mandava+Bharuch+393001",

  // Google Apps Script Web App URL (ends in /exec)
  googleSheetWebhookUrl: GOOGLE_SHEET_WEBHOOK_URL,

  // Real View-Only Google Drive PDFs (verified public, NO download button!)
  // builtIn content stays as instant offline backup if Drive is slow in crowds.
  pdfs: {
    brochure: {
      title: "School Brochure (2027-28)",
      subtitle: "12-page official brochure • View only",
      builtIn: "intro",
      driveUrl: "https://drive.google.com/file/d/1aXprkkemusAwZ_hTYJtOVKeVcBiLE6bE/view?usp=sharing"
    },
    introduction: {
      title: "Gurukul Introduction",
      subtitle: "Since 1947 • 67 branches • 42,000+ students",
      builtIn: "intro",
      driveUrl: "https://drive.google.com/file/d/1W5PoY6MZ2qwOY07ZxAhS-B6u5I6TV3pE/view?usp=sharing"
    },
    timing: {
      title: "Time Table 2027-28",
      subtitle: "Day Scholar & Residential (Hostel) schedule",
      builtIn: "timetable",
      driveUrl: "https://drive.google.com/file/d/1dUds5mZJoqsN-1-qMy6JE4LnsRpxA2gU/view?usp=sharing"
    },
    foodMenu: {
      title: "Prasad Menu (Satvik Meals)",
      subtitle: "Weekly Breakfast, Lunch, Snack, Dinner & Night Milk",
      builtIn: "menu",
      driveUrl: "https://drive.google.com/file/d/1RB7l7v1aTGaIAcJsz2s0c8bUSTpSpqJx/view?usp=sharing"
    },
    pamphlet: {
      title: "Facilities & Sports Guide",
      subtitle: "AC classrooms, STEM/AI labs, sports & transport",
      builtIn: "facilities",
      driveUrl: ""
    }
  },

  // Real Google Drive Photo Folders (Campus 1 & Campus 2 — View Only)
  campusDrives: {
    campus1: {
      title: "Campus 1 Photos",
      subtitle: "Ask owner to set 'Anyone with link → Viewer'",
      driveFolderUrl: "https://drive.google.com/drive/folders/1xCqXwvgptSjac01EfQ6ENqe4Oe_opyPU?usp=drive_link"
    },
    campus2: {
      title: "Facilities & Activity Photos",
      subtitle: "33 campus, hostel, lab & sports photos • View only",
      builtIn: "photos",
      driveFolderUrl: "https://drive.google.com/drive/folders/1EhtX0Qaq1_q2jP6JnzUVXtqmc_QTLfS4?usp=sharing"
    }
  },

  // Real Official Social Media Links
  socialLinks: [
    { name: "Instagram", handle: "@bharuchgurukul", url: "https://www.instagram.com/bharuchgurukul/" },
    { name: "Facebook", handle: "bharuch.gurukul", url: "https://www.facebook.com/bharuch.gurukul" },
    { name: "X", handle: "@BharuchGurukul", url: "https://x.com/BharuchGurukul" },
    { name: "YouTube", handle: "@BharuchGurukul", url: "https://www.youtube.com/@BharuchGurukul" }
  ],

  // Optional video URL for LED Standee mode (or pick MP4 locally from pendrive)
  standeeVideoUrl: "",

  // Real quick summary timings (from Time Table@2027-28 PDF)
  schoolTimings: [
    { group: "Day Scholar (Std. 1–8)", time: "8:05 AM – 3:40 PM", note: "Breakfast, Prayer, 8 Lectures & Lunch" },
    { group: "Residential / Hostel (Std. 5–8)", time: "5:45 AM – 10:00 PM", note: "Pooja, Yoga, School, Sports, Study & Meals" },
    { group: "Admission Office Time", time: "9:00 AM – 5:00 PM", note: "Call: +91 9000 300 580" }
  ],

  facilitiesSummary: [
    { title: "Hi-Tech AC Classrooms & Hostel", desc: "Modern AC classrooms, comfortable residential rooms & Dining/Nutrition Hall." },
    { title: "STEM, AI & Robotics Labs", desc: "ICT & STEM Lab, Composite Lab, AI & Robotics Lab, Library, Art, Music & Dance Studios." },
    { title: "Advanced Sports Complex", desc: "Football, Cricket (Open & Box), Basketball, Volleyball, Pickleball, Swimming Pool & Skating." },
    { title: "21st Century Skills & Bus", desc: "Martial Arts, Design, Public Speaking, Fintech, Entrepreneurship & Day School bus transport." }
  ],

  appVersion: "1.3.2"
};

window.APP_CONFIG = APP_CONFIG;
