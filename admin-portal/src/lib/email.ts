// Email notification service
// For production, configure with actual SMTP settings

export async function sendEmail(to: string, subject: string, body: string) {
  // In production, use nodemailer or SendGrid
  // For now, we'll just log it
  console.log("Email would be sent:", { to, subject, body });

  // TODO: Implement actual email sending
  // Example with nodemailer:
  /*
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to,
    subject,
    html: body,
  });
  */

  return { success: true };
}

export async function notifyDocumentUpload(studentEmail: string, documentType: string) {
  const subject = "Document Uploaded - Research Connect";
  const body = `
    <p>Dear Student,</p>
    <p>Your ${documentType} has been successfully uploaded to the Research Connect portal.</p>
    <p>It is now pending admin verification.</p>
    <p>Best regards,<br>Research Connect Admin</p>
  `;
  return sendEmail(studentEmail, subject, body);
}

export async function notifyDocumentVerified(
  studentEmail: string,
  documentType: string,
  verified: boolean
) {
  const subject = verified
    ? "Document Verified - Research Connect"
    : "Document Verification Update - Research Connect";
  const body = `
    <p>Dear Student,</p>
    <p>Your ${documentType} has been ${verified ? "verified" : "rejected"} by the admin.</p>
    ${!verified ? "<p>Please review and resubmit if necessary.</p>" : ""}
    <p>Best regards,<br>Research Connect Admin</p>
  `;
  return sendEmail(studentEmail, subject, body);
}

export async function notifySupervisorAssigned(
  supervisorEmail: string,
  studentName: string,
  isPrimary: boolean
) {
  const subject = "New Student Assignment - Research Connect";
  const body = `
    <p>Dear Supervisor,</p>
    <p>You have been ${isPrimary ? "assigned as primary supervisor" : "assigned"} to student: <strong>${studentName}</strong></p>
    <p>Please log in to the portal to view student details.</p>
    <p>Best regards,<br>Research Connect Admin</p>
  `;
  return sendEmail(supervisorEmail, subject, body);
}

export async function notifyDeadlinePassed(
  to: string,
  roleLabel: string,
  studentName: string,
  thesisTitle: string,
  milestoneName: string,
  dueDate: Date
) {
  const subject = `Deadline Passed: ${milestoneName} - Research Connect`;
  const body = `
    <p>Dear ${roleLabel},</p>
    <p>The deadline for <strong>${milestoneName}</strong> in thesis <strong>"${thesisTitle}"</strong> for student <strong>${studentName}</strong> has passed.</p>
    <p>Due date was: <strong>${dueDate.toLocaleDateString()}</strong>.</p>
    <p>Please review the progress and take appropriate action in the Research Connect portal.</p>
    <p>Best regards,<br>Research Connect System</p>
  `;

  return sendEmail(to, subject, body);
}


