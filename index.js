const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Load service catalogue from file
const serviceCatalogue = JSON.parse(fs.readFileSync("./serviceCatalogue.json", "utf8"));

// Example guide questions
const guides = {
  "Laptop Purchase Guide": [
    { id: 1, question: "What is your primary use for the laptop?" },
    { id: 2, question: "What is your budget range?" },
    { id: 3, question: "Do you prefer a specific brand?" },
    {
      id: 4,
      question: "Do you need additional accessories?",
      condition: (answers) => answers["Do you prefer a specific brand?"] === "Dell"
    },
    { id: 5, question: "Do you need extended warranty?" }
  ]
};

// Example mapping logic
// function mapAnswersToService(guideName, answers) {
//   if (guideName === "Laptop Purchase Guide" && answers["Do you need extended warranty?"] === "Yes") {
//     return "Computer Support"; // Must match one of your serviceCatalogue "value"
//   }
//   // Default fallback
//   return "Other Hardware or Software Request";
// }


function mapAnswersToService(guideName, answers) {
  if (guideName === "Laptop Purchase Guide") {
    if (
      answers["What is your primary use for the laptop?"] === "Office work" &&
      answers["What is your budget range?"] === "50000 INR" &&
      answers["Do you prefer a specific brand?"] === "Dell" &&
      answers["Do you need extended warranty?"] === "Yes"
    ) {
    return "Computer Support";    return "Computer Support";
    }
  }

  // Default fallback
  return "Other Hardware or Software Request";
}


// Utility to get next question
function getNextQuestion(guideName, qaPairs) {
  const guide = guides[guideName];
  if (!guide) return null;

  const answeredQuestions = qaPairs.map(q => q.question);
  for (let q of guide) {
    if (!answeredQuestions.includes(q.question)) {
      if (q.condition && !q.condition(Object.fromEntries(qaPairs.map(a => [a.question, a.answer])))) {
        continue; // skip conditional question
      }
      return q.question;
    }
  }
  return false;
}

// Endpoint 1: Get next question
app.post("/getNextQuestion", (req, res) => {
  const { guideName, qaPairs } = req.body;
  const nextQuestion = getNextQuestion(guideName, qaPairs);

  res.json({
    nextQuestion,
    isLastQuestion: !nextQuestion
  });
});

// Endpoint 2: Map to service catalogue
app.post("/mapToService", (req, res) => {
  const { guideName, qaPairs } = req.body;
  const answers = Object.fromEntries(qaPairs.map(a => [a.question, a.answer]));
  const mappedValue = mapAnswersToService(guideName, answers);

  const matchedService = serviceCatalogue.find(s => s.value === mappedValue);

  res.json({
    serviceCatalogue: matchedService || { title: "Unknown", value: "Unknown" }
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
