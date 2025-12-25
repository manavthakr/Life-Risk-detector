const form = document.getElementById("healthForm");
const results = document.getElementById("results");
let chart;

form.addEventListener("submit", function (e) {
  e.preventDefault();
  results.innerHTML = "";

  const age = Number(document.getElementById("age").value);
  const height = Number(document.getElementById("height").value) / 100;
  const weight = Number(document.getElementById("weight").value);
  const activity = document.getElementById("activity").value;
  const sugar = document.getElementById("sugar").value;
  const smoking = document.getElementById("smoking").value;
  const family = document.getElementById("family").value;

  if (age <= 0 || height <= 0 || weight <= 0) {
    results.innerHTML = "<p style='color:red'>Invalid inputs</p>";
    return;
  }

  const bmi = (weight / (height * height)).toFixed(1);
  const bmiCategory = getBMICategory(bmi);

  let diabetes = 0, heart = 0, obesity = 0;

  if (age > 45) diabetes += 10, heart += 10;
  if (bmi >= 25) diabetes += 15, obesity += 25;
  if (bmi >= 30) obesity += 30;
  if (activity === "low") diabetes += 10, heart += 10;
  if (sugar === "high") diabetes += 15;
  if (smoking === "yes") heart += 25;
  if (family === "yes") diabetes += 15, heart += 15;

  displayBMI(bmi, bmiCategory);
  displayResult("Diabetes Risk", diabetes);
  displayResult("Heart Disease Risk", heart);
  displayResult("Obesity Risk", obesity);

  const overall = Math.round((diabetes + heart + obesity) / 3);
  displayOverallRisk(overall);
  displaySuggestions(overall, bmiCategory, smoking, activity);

  showChart(diabetes, heart, obesity);

  if (overall > 75) {
    alert("⚠ CRITICAL HEALTH RISK! Please consult a doctor immediately.");
  }

  saveHistory(age, bmi, overall);
});

function getBMICategory(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

function displayBMI(bmi, category) {
  results.innerHTML += `
    <div class="result-box">
      <h3>BMI: ${bmi} (${category})</h3>
    </div>`;
}

function displayResult(title, score) {
  let level = "Low", cls = "low";
  if (score >= 40 && score < 70) level = "Medium", cls = "medium";
  else if (score >= 70) level = "High", cls = "high";

  results.innerHTML += `
    <div class="result-box">
      <h3>${title} - ${level}</h3>
      <div class="progress">
        <span class="${cls}" style="width:${score}%"></span>
      </div>
    </div>`;
}

function displayOverallRisk(score) {
  let color = score > 70 ? "#e74c3c" : score > 40 ? "#f1c40f" : "#2ecc71";
  results.innerHTML += `
    <div class="result-box">
      <h2 style="color:${color}">Overall Life Risk: ${score}%</h2>
    </div>`;
}

function displaySuggestions(score, bmi, smoking, activity) {
  let tips = [];
  if (score > 70) tips.push("Immediate medical consultation advised");
  if (bmi === "Overweight" || bmi === "Obese") tips.push("Regular exercise & diet control needed");
  if (smoking === "yes") tips.push("Quit smoking to reduce heart risk");
  if (activity === "low") tips.push("Minimum 30 minutes daily activity required");

  results.innerHTML += `
    <div class="result-box">
      <h3>Health Suggestions</h3>
      <ul>${tips.map(t => `<li>${t}</li>`).join("")}</ul>
    </div>`;
}

function showChart(diabetes, heart, obesity) {
  const ctx = document.getElementById("riskChart");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Diabetes", "Heart", "Obesity"],
      datasets: [{
        label: "Risk %",
        data: [diabetes, heart, obesity],
        borderWidth: 1
      }]
    },
    options: {
      scales: {
        y: { beginAtZero: true, max: 100 }
      }
    }
  });
}

function saveHistory(age, bmi, overall) {
  const history = JSON.parse(localStorage.getItem("LifeRiskHistory")) || [];
  history.push({ age, bmi, overall, date: new Date().toLocaleDateString() });
  localStorage.setItem("LifeRiskHistory", JSON.stringify(history));
}
