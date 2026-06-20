async function search() {

  // ================= GET VALUES =================


  const company =
    document.getElementById("company")
    .value
    .trim();

  const meetingNumber =
    document.getElementById("meetingNumber")
    .value
    .trim();

  const keyword =
    document.getElementById("keyword")
    .value
    .trim();

  const employeeType =
    document.getElementById("employeeType")
    .value
    .trim();

  const category =
    document.getElementById("category")
    .value
    .trim();

  // ================= URL PARAMS =================

  const params = new URLSearchParams();

  if (company) {
    params.append("company", company);
  }

  if (meetingNumber) {
    params.append("meetingNumber", meetingNumber);
  }

  if (keyword) {
    params.append("keyword", keyword);
  }

  if (employeeType) {
    params.append("employeeType", employeeType);
  }

  if (category) {
    params.append("category", category);
  }

  // ================= API URL =================

  const url =
    `http://localhost:4000/search?${params.toString()}`;

  console.log("SEARCH URL:", url);

  try {

    // ================= FETCH =================

    const res = await fetch(url);

    if (!res.ok) {
      throw new Error("Search API Failed");
    }

    const data = await res.json();

    console.log("SEARCH DATA:", data);

    const resultsDiv =
      document.getElementById("results");

    resultsDiv.innerHTML = "";

    // ================= NO RESULTS =================

    if (data.length === 0) {

      resultsDiv.innerHTML = `
        <p style="
          margin-top:15px;
          color:red;
          font-weight:bold;
        ">
          No results found
        </p>
      `;

      return;
    }

    // ================= SHOW RESULTS =================

    data.forEach(item => {

      resultsDiv.innerHTML += `

        <div style="
          border-bottom:1px solid #ccc;
          margin-top:20px;
          padding-bottom:15px;
          line-height:1.5;
        ">

          <p>
            <b>Company:</b>
            ${item.company || ""}
          </p>

          <p>
            <b>Meeting Date:</b>
            ${
              item.meetingDate
              ? new Date(item.meetingDate)
                  .toLocaleDateString()
              : ""
            }
          </p>

          <p>
            <b>Meeting No:</b>
            ${item.meetingNumber || ""}
          </p>

          <p>
            <b>Minute No:</b>
            ${item.minuteNumber || ""}
          </p>

          <p>
            <b>Resolution Type:</b>
            ${item.resolutionType || ""}
          </p>

          <p>
            <b>Resolution Matter:</b>
            ${item.resolutionMatter || ""}
          </p>

          <p>
            <b>Applicable To:</b>
            ${item.applicableTo || ""}
          </p>

          <p>
            <b>Employee Type:</b>
            ${item.employeeType || ""}
          </p>

          <p>
            <b>Specific Person:</b>
            ${item.specificPerson || ""}
          </p>

          <p>
            <b>Category:</b>
            ${item.category || ""}
          </p>

          <p>
            <b>Category Details:</b>
            ${item.categoryText || ""}
          </p>

          <p>
            <b>Has Expiry:</b>
            ${item.hasExpiry ? "Yes" : "No"}
          </p>

          <p>
            <b>Expiry Date:</b>
            ${
              item.expiryDate
              ? new Date(item.expiryDate)
                  .toLocaleDateString()
              : ""
            }
          </p>

          <p>
            <b>Superseded:</b>
            ${item.superseded ? "Yes" : "No"}
          </p>

          <p>
            <b>Superseded Meeting No:</b>
            ${item.supersededMeetingNo || ""}
          </p>

          <p>
            <b>Superseded Minute No:</b>
            ${item.supersededMinuteNo || ""}
          </p>

          <p>
            <b>Superseded Meeting Date:</b>
            ${
              item.supersededMeetingDate
              ? new Date(item.supersededMeetingDate)
                  .toLocaleDateString()
              : ""
            }
          </p>

        </div>

      `;
    });

  }

  catch (err) {

    console.log("SEARCH ERROR:", err);

    alert("Error connecting to server");

  }

}