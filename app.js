let students = JSON.parse(localStorage.getItem("studentDashboardData")) || [
  { id: 1, name: "divyanshu", attended: 42, total: 50, marks: 84, maxMarks: 100 },
  { id: 2, name: "champa", attended: 31, total: 50, marks: 68, maxMarks: 100 },
  { id: 3, name: "lucky", attended: 46, total: 50, marks: 42, maxMarks: 100 }
];

function calculateMetrics(student) {
  const attendancePct = student.total > 0 ? (student.attended / student.total) * 100 : 0;
  const marksPct = student.maxMarks > 0 ? (student.marks / student.maxMarks) * 100 : 0;
  const isGood = attendancePct >= 75 && marksPct >= 50;
  return {
    attendancePct: Number(attendancePct.toFixed(1)),
    marksPct: Number(marksPct.toFixed(1)),
    status: isGood ? "GOOD" : "failed"
  };
}

function saveAndRender() {
  localStorage.setItem("studentDashboardData", JSON.stringify(students));
  renderDashboard();
}

function renderDashboard() {
  const filter = document.getElementById("statusFilter").value;
  const tbody = document.getElementById("studentTableBody");
  tbody.innerHTML = "";

  const enriched = students.map((s) => ({ ...s, ...calculateMetrics(s) }));
  const filtered = filter === "ALL" ? enriched : enriched.filter((s) => s.status === filter);

  let attSum = 0;
  let marksSum = 0;

  enriched.forEach((s) => {
    attSum += s.attendancePct;
    marksSum += s.marksPct;
  });

  document.getElementById("totalStudents").textContent = enriched.length;
  document.getElementById("avgAttendance").textContent = enriched.length
    ? `${(attSum / enriched.length).toFixed(1)}%`
    : "0%";
  document.getElementById("avgMarks").textContent = enriched.length
    ? `${(marksSum / enriched.length).toFixed(1)}%`
    : "0%";

  filtered.forEach((student) => {
    const row = document.createElement("tr");
    const badgeClass = student.status === "GOOD" ? "badge-good" : "badge-failed";
    const badgeLabel = student.status === "GOOD" ? "Good Standing" : "failed";

    row.innerHTML = `
      <td>${student.name}</td>
      <td>${student.attendancePct}% (${student.attended}/${student.total})</td>
      <td>${student.marksPct}% (${student.marks}/${student.maxMarks})</td>
      <td><span class="${badgeClass}">${badgeLabel}</span></td>
      <td><button class="delete-btn" onclick="deleteStudent(${student.id})">Delete</button></td>
    `;
    tbody.appendChild(row);
  });
}

document.getElementById("studentForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("studentName").value.trim();
  const attended = Number(document.getElementById("classesAttended").value);
  const total = Number(document.getElementById("totalClasses").value);
  const marks = Number(document.getElementById("marksObtained").value);
  const maxMarks = Number(document.getElementById("maxMarks").value);

  if (attended > total || marks > maxMarks) {
    alert("Attended classes cannot exceed total classes, and marks cannot exceed max marks.");
    return;
  }

  students.push({
    id: Date.now(),
    name,
    attended,
    total,
    marks,
    maxMarks
  });

  this.reset();
  saveAndRender();
});

function deleteStudent(id) {
  students = students.filter((s) => s.id !== id);
  saveAndRender();
}

renderDashboard();
