// Campus Marks Dashboard

const demoStudents = [
  { id: 31, name: "Nila Raman", subject: "Web Technology", mark: 88 },
  { id: 32, name: "Karthik S", subject: "Mathematics", mark: 79 },
  { id: 33, name: "Farah Ali", subject: "Data Structures", mark: 96 },
  { id: 34, name: "Dev Anand", subject: "Web Technology", mark: 67 },
  { id: 35, name: "Ishita Rao", subject: "Database Systems", mark: 91 }
];

let students = demoStudents.map(person => ({ ...person }));

function performance(mark) {
  if (mark >= 90) return "Excellent";
  if (mark >= 80) return "Very Good";
  if (mark >= 70) return "Good";
  if (mark >= 50) return "Pass";
  return "Needs Support";
}

function averageMark() {
  if (students.length === 0) return null;
  return students.reduce((sum, person) => sum + person.mark, 0) / students.length;
}

function highestMark() {
  if (students.length === 0) return null;
  return Math.max(...students.map(person => person.mark));
}

function cleanText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function refreshView() {
  const searchTerm = document.getElementById("filterBox").value.trim().toLowerCase();
  const matchingStudents = students.filter(person =>
    person.name.toLowerCase().includes(searchTerm) ||
    person.subject.toLowerCase().includes(searchTerm)
  );

  document.getElementById("totalCount").textContent = students.length;
  document.getElementById("classAverage").textContent =
    students.length ? averageMark().toFixed(1) : "—";
  document.getElementById("topScore").textContent =
    students.length ? highestMark() : "—";

  const table = document.getElementById("recordsBody");
  table.innerHTML = "";

  matchingStudents.forEach(person => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${cleanText(person.name)}</strong><br><small>Ref. ${person.id}</small></td>
      <td>${cleanText(person.subject)}</td>
      <td><span class="score-pill">${person.mark}/100</span></td>
      <td><span class="result-pill">${performance(person.mark)}</span></td>
      <td><button class="remove" data-id="${person.id}" type="button">Remove</button></td>
    `;
    table.appendChild(row);
  });

  document.getElementById("noRecords").hidden = matchingStudents.length > 0;
}

document.getElementById("recordForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("fullName").value.trim();
  const subject = document.getElementById("courseName").value.trim();
  const mark = Number(document.getElementById("score").value);
  const message = document.getElementById("entryStatus");

  if (!name || !subject || !Number.isFinite(mark) || mark < 0 || mark > 100) {
    message.textContent = "Please enter complete details and a score from 0 to 100.";
    return;
  }

  const newId = students.length ? Math.max(...students.map(person => person.id)) + 1 : 31;
  students.push({ id: newId, name, subject, mark });
  event.target.reset();
  message.textContent = `${name} has been added.`;
  refreshView();
});

document.getElementById("filterBox").addEventListener("input", refreshView);

document.getElementById("recordsBody").addEventListener("click", event => {
  const removeButton = event.target.closest(".remove");
  if (!removeButton) return;

  const id = Number(removeButton.dataset.id);
  const selected = students.find(person => person.id === id);
  students = students.filter(person => person.id !== id);
  document.getElementById("entryStatus").textContent =
    selected ? `${selected.name} has been removed.` : "Entry removed.";
  refreshView();
});

document.getElementById("saveJson").addEventListener("click", () => {
  const dataText = JSON.stringify(students, null, 2);
  const dataBlob = new Blob([dataText], { type: "application/json" });
  const downloadURL = URL.createObjectURL(dataBlob);
  const anchor = document.createElement("a");
  anchor.href = downloadURL;
  anchor.download = "campus-marks.json";
  anchor.click();
  URL.revokeObjectURL(downloadURL);
  document.getElementById("fileStatus").textContent = "Your data file has been downloaded.";
});

document.getElementById("loadJson").addEventListener("change", async event => {
  const selectedFile = event.target.files[0];
  const message = document.getElementById("fileStatus");
  if (!selectedFile) return;

  try {
    const fileText = await selectedFile.text();
    const importedData = JSON.parse(fileText);

    const acceptable = Array.isArray(importedData) && importedData.every(person =>
      person &&
      Number.isInteger(person.id) &&
      typeof person.name === "string" && person.name.trim() !== "" &&
      typeof person.subject === "string" && person.subject.trim() !== "" &&
      typeof person.mark === "number" && Number.isFinite(person.mark) &&
      person.mark >= 0 && person.mark <= 100
    );

    if (!acceptable) {
      throw new Error("File data does not match the expected student information format.");
    }

    students = importedData.map(person => ({
      id: person.id,
      name: person.name.trim(),
      subject: person.subject.trim(),
      mark: person.mark
    }));
    message.textContent = `Loaded ${students.length} student entries.`;
    refreshView();
  } catch (error) {
    message.textContent = `Unable to load file: ${error.message}`;
  } finally {
    event.target.value = "";
  }
});

document.getElementById("restoreBtn").addEventListener("click", () => {
  students = demoStudents.map(person => ({ ...person }));
  document.getElementById("filterBox").value = "";
  document.getElementById("recordForm").reset();
  document.getElementById("entryStatus").textContent = "Demo information restored.";
  document.getElementById("fileStatus").textContent = "";
  refreshView();
});

refreshView();
