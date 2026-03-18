import { NextRequest, NextResponse } from "next/server";
import { isValidUSNumber } from "@/lib/validators";

export const dynamic = "force-dynamic";

// Twilio sends form-encoded POST to this endpoint when a call is initiated
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const to = formData.get("To") as string;

    console.log("Call request received. To:", to);

    if (!to) {
      // Must still return 200 with TwiML — Twilio treats non-200 as errors
      return new NextResponse(
        `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>No phone number was provided.</Say>
</Response>`,
        {
          status: 200,
          headers: { "Content-Type": "text/xml" },
        },
      );
    }

    if (!isValidUSNumber(to)) {
      return new NextResponse(
        `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>Invalid US phone number format.</Say>
</Response>`,
        {
          status: 200,
          headers: { "Content-Type": "text/xml" },
        },
      );
    }

    const callerNumber = process.env.TWILIO_PHONE_NUMBER || "+15551234567";

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Dial callerId="${callerNumber}">
    <Number>${to}</Number>
  </Dial>
</Response>`;

    console.log("Returning TwiML:", twiml);

    return new NextResponse(twiml, {
      status: 200,
      headers: { "Content-Type": "text/xml" },
    });
  } catch (error) {
    console.error("Call handling error:", error);
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>An error occurred while processing your call.</Say>
</Response>`,
      {
        status: 200,
        headers: { "Content-Type": "text/xml" },
      },
    );
  }
}

// Twilio may also send GET requests for the Voice URL
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const to = url.searchParams.get("To");

  if (!to || !isValidUSNumber(to)) {
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>Invalid or missing phone number.</Say>
</Response>`,
      {
        status: 200,
        headers: { "Content-Type": "text/xml" },
      },
    );
  }

  const callerNumber = process.env.TWILIO_PHONE_NUMBER || "+17753477545";

  return new NextResponse(
    `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Dial callerId="${callerNumber}">
    <Number>${to}</Number>
  </Dial>
</Response>`,
    {
      status: 200,
      headers: { "Content-Type": "text/xml" },
    },
  );
}
