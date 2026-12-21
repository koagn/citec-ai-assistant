const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const KnowledgeDocument = require("./models/KnowledgeDocument");

const docs = [
  {
    title: "Academic programmes",
    category: "Programmes",
    content:
      "CITEC-HITM offers programmes in management, business, engineering, and education. The school's website describes four qualification options: a one-year diploma, a two-year Higher National Diploma (HND), a one-year Bachelor of Technology programme for students who already hold an HND, and a two-year professional master's programme. Source: CITEC-HITM official website.",
  },
  {
    title: "How to apply",
    category: "Admissions",
    content:
      "Start by choosing the programme and qualification level you want to pursue. Enter your personal details as they appear on your birth certificate, national ID card, or passport. Provide an email address and phone number so CITEC-HITM can contact you during the admissions process. Contact the school to confirm the entry requirements, fees, and deadlines for your chosen programme. Source: CITEC-HITM official website.",
  },
  {
    title: "Campus and contact information",
    category: "Contacts",
    content:
      "CITEC-HITM lists its campus in Yaounde, between College Vogt and Shell Nsimeyong. The school lists info@citechitm.com as its email address and +237 654 571 824 and +237 655 141 271 as its contact numbers. Confirm these details with the school before approving this document. Source: CITEC-HITM official website.",
  },
  {
    title: "Morning and evening classes",
    category: "Student Information",
    content:
      "CITEC-HITM's website lists morning classes from 8:00 a.m. to 3:00 p.m. on weekdays. It lists evening classes from 4:30 p.m. to 8:30 p.m. on weekdays and Saturdays. Ask the school which schedule applies to your chosen programme. Source: CITEC-HITM official website.",
  },
  {
    title: "Studying after an HND",
    category: "Programmes",
    content:
      "CITEC-HITM describes its Bachelor of Technology pathway as one year of study following an HND. Its website lists the University of Bamenda and the University of Douala as awarding institutions for this pathway. Ask admissions which university awards the qualification for your chosen specialty. Source: CITEC-HITM official website.",
  },
  {
    title: "Professional master's study",
    category: "Programmes",
    content:
      "CITEC-HITM describes its professional master's programme as a two-year course of study overseen and awarded by the University of Douala. Contact the school for the available specialisations and entry requirements for your intake. Source: CITEC-HITM official website.",
  },
  {
    title: "HND engineering and technology specialties",
    category: "Programmes",
    content:
      "A Cameroon Ministry of Higher Education letter on CITEC-HITM's provisional HND expansion lists computer engineering specialties in software engineering, telecommunications, and ICT. Check with CITEC-HITM for the specialties accepting applications in the current intake. Source: Ministry of Higher Education letter.",
  },
  {
    title: "HND business, finance, and management specialties",
    category: "Programmes",
    content:
      "The same ministry letter lists transport and logistics, local council management, project management, event management, and audit and control under business, finance, and management. Ask CITEC-HITM which of these specialties are open for the current intake. Source: Ministry of Higher Education letter.",
  },
  {
    title: "Industry partnerships and internships",
    category: "Student Information",
    content:
      "CITEC-HITM invites companies to collaborate with the school on research, innovation, and practical projects. The school also identifies student internships as one way companies can participate. Students can ask the school how to find internship opportunities for their programme. Source: CITEC-HITM official website.",
  },
];

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const doc of docs) {
      await KnowledgeDocument.findOneAndUpdate(
        { title: doc.title },
        { $set: { ...doc, status: "draft" } },
        { upsert: true, runValidators: true },
      );
      console.log("Saved:", doc.title);
    }

    const { deletedCount } = await KnowledgeDocument.deleteMany({
      content: "PASTE YOUR DRAFTED TEXT HERE",
    });
    console.log(`Done. Removed ${deletedCount} placeholder record(s).`);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
});
