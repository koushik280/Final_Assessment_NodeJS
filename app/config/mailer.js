const nodemailer = require("nodemailer");

// ✅ Gmail SMTP example (App Password recommended)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,       // আপনার Gmail
    pass: process.env.PASSWORD      // Gmail App Password
  }
});

// Optional: verify connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.log("Email config error:", error);
  } else {
    console.log("Email server is ready");
  }
});

module.exports = transporter;
