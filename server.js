const express = require("express");
const mysql = require("mysql2");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const mammoth = require("mammoth");
const pdfParse = require("pdf-parse");

const app = express();
const path = require("path");

app.use(
  express.static(
    path.join(__dirname, "../frontend")
  )
);
app.use(cors());
app.use(express.json());

// =====================================================
// ================= MYSQL CONNECTION ==================
// =====================================================

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "1234",
  database: "minutes_db"
});

db.connect((err) => {

  if (err) {

    console.log("❌ DB ERROR:", err);

  } else {

    console.log("✅ MySQL Connected");

  }

});

// =====================================================
// ================= HOME ==============================
// =====================================================

app.get("/", (req, res) => {

  res.send("🚀 Server Running");

});

// =====================================================
// ================= DASHBOARD COUNTS ==================
// =====================================================

app.get("/dashboard-counts", (req, res) => {

  const query = `
    SELECT
      COUNT(*) AS totalMinutes,
      COUNT(DISTINCT meetingNumber) AS totalMeetings,
      COUNT(DISTINCT company) AS totalCompanies
    FROM board_minutes
  `;

  db.query(query, (err, result) => {

    if (err) {

      console.log("❌ DASHBOARD ERROR:", err);

      return res.status(500).json({
        totalMinutes: 0,
        totalMeetings: 0,
        totalCompanies: 0
      });

    }

    console.log("✅ Dashboard Counts Loaded");

    res.json(result[0]);

  });

});

// =====================================================
// ================= RECENT MINUTES ====================
// =====================================================

app.get("/recent-minutes", (req, res) => {

  const query = `
    SELECT *
    FROM board_minutes
    ORDER BY id DESC
    LIMIT 10
  `;

  db.query(query, (err, result) => {

    if (err) {

      console.log("❌ RECENT ERROR:", err);

      return res.json([]);

    }

    res.json(result);

  });

});

// =====================================================
// ================= SAVE DATA =========================
// =====================================================

app.post("/manual-save", (req, res) => {

  console.log("📥 DATA RECEIVED:", req.body);

  const d = req.body;

  // ================= DUPLICATE CHECK =================

  const duplicateQuery = `
    SELECT *
    FROM board_minutes
    WHERE
      meetingNumber = ?
      AND minuteNumber = ?
      AND resolutionMatter = ?
  `;

  db.query(
    duplicateQuery,
    [
      d.meetingNumber,
      d.minuteNumber,
      d.resolutionMatter
    ],

    (dupErr, dupResult) => {

      if (dupErr) {

        console.log("❌ DUPLICATE ERROR:", dupErr);

        return res.status(500).send(
          "❌ Duplicate Check Error"
        );

      }

      // DUPLICATE FOUND
      if (dupResult.length > 0) {

        return res.send(
          "⚠ Record Already Exists"
        );

      }

      // ================= INSERT =================

      const sql = `
        INSERT INTO board_minutes (

          company,
          meetingDate,
          meetingNumber,
          minuteNumber,
          resolutionType,
          resolutionMatter,
          applicableTo,
          employeeType,
          specificPerson,
          category,
          categoryText,
          hasExpiry,
          expiryDate,
          superseded,
          supersededMeetingNo,
          supersededMinuteNo,
          supersededMeetingDate

        )

        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [

        d.company || null,
        d.meetingDate || null,
        d.meetingNumber || null,
        d.minuteNumber || null,
        d.resolutionType || null,
        d.resolutionMatter || null,
        d.applicableTo || null,
        d.employeeType || null,
        d.specificPerson || null,
        d.category || null,
        d.categoryText || null,
        d.hasExpiry ? 1 : 0,
        d.expiryDate || null,
        d.superseded ? 1 : 0,
        d.supMeetingNo || null,
        d.supMinuteNo || null,
        d.supMeetingDate || null

      ];

      db.query(sql, values, (err) => {

        if (err) {

          console.log("❌ SAVE ERROR:", err);

          return res.status(500).send(
            "❌ Save Error"
          );

        }

        console.log("✅ Data Saved");

        res.send("✅ Saved Successfully");

      });

    }

  );

});

// =====================================================
// ================= SEARCH ============================
// =====================================================

app.get("/search", (req, res) => {

  const {
    company,
    meetingNumber,
    keyword,
    employeeType,
    category
  } = req.query;

  let query = `
    SELECT *
    FROM board_minutes
    WHERE 1=1
  `;

  let params = [];

  // ================= COMPANY =================

  if (company) {

    query += `
      AND company LIKE ?
    `;

    params.push(`%${company}%`);

  }

  // ================= MEETING NUMBER =================

  if (meetingNumber) {

    query += `
      AND meetingNumber = ?
    `;

    params.push(meetingNumber);

  }

  // ================= KEYWORD =================

  if (keyword) {

    query += `
      AND (
        resolutionMatter LIKE ?
        OR categoryText LIKE ?
      )
    `;

    params.push(`%${keyword}%`);
    params.push(`%${keyword}%`);

  }

  // ================= EMPLOYEE TYPE =================

  if (employeeType) {

    query += `
      AND employeeType = ?
    `;

    params.push(employeeType);

  }

  // ================= CATEGORY =================

  if (category) {

    query += `
      AND TRIM(LOWER(category))
      = TRIM(LOWER(?))
    `;

    params.push(category);

  }

  // ================= ORDER =================

  query += `
    ORDER BY id DESC
  `;

  console.log("QUERY:", query);
  console.log("PARAMS:", params);

  db.query(query, params, (err, result) => {

    if (err) {

      console.log("❌ SEARCH ERROR:", err);

      return res.json([]);

    }

    res.json(result);

  });

});

// =====================================================
// ================= UPDATE ============================
// =====================================================

app.put("/update/:id", (req, res) => {

  const id = req.params.id;

  const d = req.body;

  const query = `
    UPDATE board_minutes
    SET
      company = ?,
      meetingDate = ?,
      meetingNumber = ?,
      minuteNumber = ?,
      resolutionType = ?,
      resolutionMatter = ?,
      applicableTo = ?,
      employeeType = ?,
      specificPerson = ?,
      category = ?,
      categoryText = ?,
      hasExpiry = ?,
      expiryDate = ?,
      superseded = ?,
      supersededMeetingNo = ?,
      supersededMinuteNo = ?,
      supersededMeetingDate = ?
    WHERE id = ?
  `;

  const values = [

    d.company,
    d.meetingDate,
    d.meetingNumber,
    d.minuteNumber,
    d.resolutionType,
    d.resolutionMatter,
    d.applicableTo,
    d.employeeType,
    d.specificPerson,
    d.category,
    d.categoryText,
    d.hasExpiry ? 1 : 0,
    d.expiryDate,
    d.superseded ? 1 : 0,
    d.supMeetingNo,
    d.supMinuteNo,
    d.supMeetingDate,
    id

  ];

  db.query(query, values, (err) => {

    if (err) {

      console.log("❌ UPDATE ERROR:", err);

      return res.send(
        "❌ Update Failed"
      );

    }

    res.send("✅ Updated Successfully");

  });

});

// =====================================================
// ================= DELETE ============================
// =====================================================

app.delete("/delete/:id", (req, res) => {

  const id = req.params.id;

  db.query(
    "DELETE FROM board_minutes WHERE id = ?",
    [id],

    (err) => {

      if (err) {

        console.log("❌ DELETE ERROR:", err);

        return res.send(
          "❌ Delete Failed"
        );

      }

      res.send("✅ Deleted Successfully");

    }

  );

});

// =====================================================
// ================= FILE UPLOAD =======================
// =====================================================

const upload = multer({
  dest: "uploads/"
});

app.post(
  "/upload",
  upload.single("file"),

  async (req, res) => {

    if (!req.file) {

      return res.send(
        "❌ No File Uploaded"
      );

    }

    let text = "";

    try {

      // ================= WORD FILE =================

      if (
        req.file.mimetype.includes("word") ||
        req.file.originalname.endsWith(".docx")
      ) {

        const data =
          await mammoth.extractRawText({

            path: req.file.path

          });

        text = data.value;

      }

      // ================= PDF FILE =================

      else if (
        req.file.mimetype === "application/pdf"
      ) {

        const data = await pdfParse(

          fs.readFileSync(req.file.path)

        );

        text = data.text;

      }

      else {

        return res.send(
          "❌ Unsupported File"
        );

      }

      // ================= SAVE FILE =================

      const query = `
        INSERT INTO documents (
          file_name,
          content
        )
        VALUES (?, ?)
      `;

      db.query(
        query,
        [
          req.file.originalname,
          text
        ],

        (err) => {

          // DELETE TEMP FILE
          fs.unlinkSync(req.file.path);

          if (err) {

            console.log(
              "❌ UPLOAD SAVE ERROR:",
              err
            );

            return res.send(
              "❌ Upload Save Error"
            );

          }

          res.send(
            "✅ File Uploaded Successfully"
          );

        }

      );

    }

    catch (err) {

      console.log("❌ UPLOAD ERROR:", err);

      res.send("❌ Upload Error");

    }

  }

);

// =====================================================
// ================= START SERVER ======================
// =====================================================
// =====================================================
// ================= GET USERS =========================
// =====================================================

app.get("/users", (req, res) => {

  const query = `
    SELECT *
    FROM users
    ORDER BY id DESC
  `;

  db.query(query, (err, result) => {

    if (err) {

      console.log(err);

      return res.json([]);

    }

    res.json(result);

  });

});

// =====================================================
// ================= REPORTS ===========================
// =====================================================

app.get("/reports", (req, res) => {

  const query = `

    SELECT

      COUNT(*) AS totalMinutes,

      COUNT(DISTINCT meetingNumber)
      AS totalMeetings,

      COUNT(DISTINCT company)
      AS totalCompanies

    FROM board_minutes

  `;

  db.query(query, (err, result) => {

    if (err) {

      return res.json({});

    }

    res.json(result[0]);

  });

});
app.listen(4000, () => {

  console.log(
    "🚀 Server running on http://localhost:4000"
  );

});