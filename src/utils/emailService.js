import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { formatDateTime } from "./helper.js";
import { ApiError } from "./apiError.js";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEventRegistrationEmail = async (user, event) => {

  try {
    console.log("Sending email to:", user.email);
    const mailOptions = {
      from: `"Virtual Event Platform" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: `Registration Confirmed for ${event?.description}`,
      html: `
        <h2>Hello ${user.name},</h2>
        <p>You have successfully registered for the event:</p>
        <b>${event?.description}</b><br/>
        <p>We look forward to seeing you there!</p>
        <p style="color:gray;">- Virtual Event Team</p>
      `,
    };
     console.log("mailOptions", mailOptions)
    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${user.email}`);
  } catch (error) {
    throw new ApiError(500,"Error sending email")
  }
};

export default sendEventRegistrationEmail;
