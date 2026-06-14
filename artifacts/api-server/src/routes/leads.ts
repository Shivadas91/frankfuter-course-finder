import { Router } from "express";
import nodemailer from "nodemailer";

const router = Router();

const LEAD_EMAIL = "frankfuteroverseas@gmail.com";

function extractSheetId(url: string): string | null {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

async function appendLeadToSheet(lead: {
  name: string;
  mobile: string;
  qualification: string;
  courseName: string;
  university: string;
  submittedAt: string;
}) {
  const gsheetUrl = process.env.GSHEET_URL;
  const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!gsheetUrl || !serviceAccountKey) {
    return { success: false, reason: "missing_credentials" };
  }

  const sheetId = extractSheetId(gsheetUrl);
  if (!sheetId) return { success: false, reason: "invalid_url" };

  let credentials: {
    client_email: string;
    private_key: string;
  };
  try {
    credentials = JSON.parse(serviceAccountKey);
  } catch {
    return { success: false, reason: "invalid_service_account_json" };
  }

  try {
    const { GoogleAuth } = await import("google-auth-library");
    const auth = new GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const token = await auth.getAccessToken();

    const range = encodeURIComponent("Leads!A:F");
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

    const resp = await fetch(appendUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        values: [[
          lead.name,
          lead.mobile,
          lead.qualification,
          lead.courseName,
          lead.university,
          lead.submittedAt,
        ]],
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!resp.ok) {
      const body = await resp.text();
      return { success: false, reason: `sheets_api_error: ${body}` };
    }

    return { success: true };
  } catch (err) {
    return { success: false, reason: String(err) };
  }
}

async function sendLeadEmail(lead: {
  name: string;
  mobile: string;
  qualification: string;
  courseName: string;
  university: string;
  submittedAt: string;
}): Promise<{ success: boolean; reason?: string }> {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailPass) {
    return { success: false, reason: "missing_email_credentials" };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPass },
    });

    const qualificationMap: Record<string, string> = {
      "12th": "12th / Higher Secondary",
      diploma: "Diploma",
      bachelors: "Bachelor's Degree",
      masters: "Master's Degree",
      phd: "PhD",
    };

    await transporter.sendMail({
      from: `"Frankfuter Overseas Portal" <${gmailUser}>`,
      to: LEAD_EMAIL,
      subject: `New Lead: ${lead.name} — ${lead.courseName || "General Enquiry"}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #003366; padding: 24px; border-radius: 8px 8px 0 0;">
            <h2 style="color: #FF9900; margin: 0; font-size: 18px;">New Eligibility Lead</h2>
            <p style="color: rgba(255,255,255,0.7); margin: 6px 0 0; font-size: 13px;">Submitted via Frankfuter Overseas Course Portal</p>
          </div>
          <div style="background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 10px 0; color: #6b7280; width: 40%;">Student Name</td>
                <td style="padding: 10px 0; color: #111827; font-weight: bold;">${lead.name}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 10px 0; color: #6b7280;">Mobile Number</td>
                <td style="padding: 10px 0; color: #111827; font-weight: bold;">${lead.mobile}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 10px 0; color: #6b7280;">Qualification</td>
                <td style="padding: 10px 0; color: #111827;">${qualificationMap[lead.qualification] || lead.qualification}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 10px 0; color: #6b7280;">Course Interested In</td>
                <td style="padding: 10px 0; color: #003366; font-weight: bold;">${lead.courseName || "—"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 10px 0; color: #6b7280;">University</td>
                <td style="padding: 10px 0; color: #111827;">${lead.university || "—"}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #6b7280;">Submitted At</td>
                <td style="padding: 10px 0; color: #111827;">${new Date(lead.submittedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</td>
              </tr>
            </table>
            <div style="margin-top: 20px; padding: 14px; background: #fff3cd; border-radius: 6px; border-left: 4px solid #FF9900;">
              <p style="margin: 0; font-size: 13px; color: #856404;">
                <strong>Action required:</strong> Please reach out to this student within 24 hours via WhatsApp or call.
              </p>
            </div>
          </div>
          <p style="font-size: 11px; color: #9ca3af; text-align: center; margin-top: 12px;">
            Frankfuter Overseas Course Portal · frankfuteroverseas.com
          </p>
        </div>
      `,
    });

    return { success: true };
  } catch (err) {
    return { success: false, reason: String(err) };
  }
}

router.post("/leads", async (req, res) => {
  const { name, mobile, qualification, courseName, university } = req.body as {
    name: string;
    mobile: string;
    qualification: string;
    courseName: string;
    university: string;
  };

  if (!name || !mobile || !qualification) {
    return res.status(400).json({ error: "name, mobile, and qualification are required" });
  }

  const lead = {
    name,
    mobile,
    qualification,
    courseName: courseName ?? "",
    university: university ?? "",
    submittedAt: new Date().toISOString(),
  };

  req.log.info({ lead }, "New eligibility lead received");

  const [sheetResult, emailResult] = await Promise.all([
    appendLeadToSheet(lead),
    sendLeadEmail(lead),
  ]);

  if (!sheetResult.success) {
    if (sheetResult.reason === "missing_credentials") {
      req.log.warn("Lead not saved to sheet: GSHEET_URL or GOOGLE_SERVICE_ACCOUNT_KEY not set");
    } else {
      req.log.error({ reason: sheetResult.reason }, "Failed to append lead to Google Sheet");
    }
  } else {
    req.log.info("Lead saved to Google Sheet");
  }

  if (!emailResult.success) {
    if (emailResult.reason === "missing_email_credentials") {
      req.log.warn("Lead email not sent: GMAIL_USER or GMAIL_APP_PASSWORD not set");
    } else {
      req.log.error({ reason: emailResult.reason }, "Failed to send lead email");
    }
  } else {
    req.log.info({ to: LEAD_EMAIL }, "Lead notification email sent");
  }

  return res.json({ success: true, message: "Lead captured successfully" });
});

export default router;
