console.log("JS Loaded");

// ================= APPLICABLE =================

function handleApplicable() {

  const val = document.getElementById("applicableTo").value;

  document.getElementById("employeeSection").style.display =
    val === "Employee" ? "block" : "none";

  document.getElementById("specificSection").style.display =
    val === "Specific" ? "block" : "none";
}

// ================= EXPIRY =================

function toggleExpiry() {

  document.getElementById("expirySection").style.display =
    document.getElementById("hasExpiry").checked
      ? "block"
      : "none";
}

// ================= SUPERSEDED =================

function toggleSuperseded() {

  document.getElementById("supersededSection").style.display =
    document.getElementById("superseded").checked
      ? "block"
      : "none";
}

// ================= CATEGORY =================

function handleCategory() {

  const category =
    document.getElementById("category").value;

  const section =
    document.getElementById("categoryTextSection");

  const textarea =
    document.getElementById("categoryText");

  const heading =
    document.getElementById("categoryHeading");

  if (!category) {
    section.style.display = "none";
    return;
  }

  section.style.display = "block";

  heading.innerText = category + " Details";

  if (category === "Incentives") {
    textarea.placeholder =
      "Enter incentive details";
  }

  else if (category === "Enrollment") {
    textarea.placeholder =
      "Enter enrollment details";
  }

  else if (category === "Defaulting") {
    textarea.placeholder =
      "Enter defaulting details";
  }

  else if (category === "Deductions") {
    textarea.placeholder =
      "Enter deduction details";
  }

  else if (category === "Tours") {
    textarea.placeholder =
      "Enter tour details";
  }
}

// ================= SAVE FORM =================

async function submitForm() {

  console.log("Save button clicked");

  // BUTTON DISABLE
  const btn = document.querySelector("button");

  btn.disabled = true;
  btn.innerText = "Saving...";

  const data = {

    company:
      document.getElementById("company").value,

    meetingDate:
      document.getElementById("meetingDate").value,

    meetingNumber:
      document.getElementById("meetingNumber").value,

    minuteNumber:
      document.getElementById("minuteNumber").value,

    resolutionType:
      document.getElementById("resolutionType").value,

    resolutionMatter:
      document.getElementById("resolutionMatter").value,

    applicableTo:
      document.getElementById("applicableTo").value,

    employeeType:
      document.getElementById("employeeType").value,

    specificPerson:
      document.getElementById("specificPerson").value,

    category:
      document.getElementById("category").value,

    categoryText:
      document.getElementById("categoryText").value,

    hasExpiry:
      document.getElementById("hasExpiry").checked,

    expiryDate:
      document.getElementById("expiryDate").value,

    superseded:
      document.getElementById("superseded").checked,

    supMeetingNo:
      document.getElementById("supMeetingNo").value,

    supMinuteNo:
      document.getElementById("supMinuteNo").value,

    supMeetingDate:
      document.getElementById("supMeetingDate").value
  };

  console.log("Sending Data:", data);

  try {

    const response = await fetch(
      "http://localhost:4000/manual-save",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      }
    );

    const result = await response.text();

    console.log(result);

    document.getElementById("msg").innerText =
      result;

    // RESET FORM AFTER SAVE
    if (result.includes("Saved")) {

      document.querySelector("form")?.reset();

      document.getElementById("employeeSection").style.display = "none";

      document.getElementById("specificSection").style.display = "none";

      document.getElementById("expirySection").style.display = "none";

      document.getElementById("supersededSection").style.display = "none";

      document.getElementById("categoryTextSection").style.display = "none";
    }

  } catch (error) {

    console.log(error);

    document.getElementById("msg").innerText =
      "❌ Failed to connect server";
  }

  // BUTTON ENABLE AGAIN
  btn.disabled = false;
  btn.innerText = "Save";
}