console.log("✅ ADMIN JS RUNNING");

const API = "http://localhost:4000";

// ================= LOAD DASHBOARD =================

async function loadDashboard() {

  try {

    // ================= COUNTS =================

    const countResponse = await fetch(
      `${API}/dashboard-counts`
    );

    if (!countResponse.ok) {
      throw new Error("Counts API Failed");
    }

    const counts = await countResponse.json();

    console.log("COUNTS:", counts);

    document.getElementById("usersCount").innerText =
      counts.totalCompanies || 0;

    document.getElementById("meetingsCount").innerText =
      counts.totalMeetings || 0;

    document.getElementById("minutesCount").innerText =
      counts.totalMinutes || 0;

    // ================= RECENT MINUTES =================

    const recentResponse = await fetch(
      `${API}/recent-minutes`
    );

    if (!recentResponse.ok) {
      throw new Error("Recent Minutes API Failed");
    }

    const data = await recentResponse.json();

    console.log("RECENT:", data);

    const tableBody =
      document.getElementById("tableBody");

    tableBody.innerHTML = "";

    data.forEach((item) => {

      const row = `
        <tr>
          <td>${item.company || ""}</td>
          <td>${item.meetingDate || ""}</td>
          <td>${item.resolutionType || ""}</td>
          <td>${item.resolutionMatter || ""}</td>
          <td>${item.minuteNumber || ""}</td>
        </tr>
      `;

      tableBody.innerHTML += row;

    });

  }

  catch (err) {

    console.log("FULL ERROR:", err);

    alert("Dashboard Error: " + err.message);

  }

}

// ================= BUTTONS =================

function goSearch() {
  window.location.href = "search.html";
}

function goUpload() {
  window.location.href = "upload.html";
}

function refreshDashboard() {
  loadDashboard();
}

// ================= START =================

window.onload = loadDashboard;