import { NextResponse } from "next/server";
import { generateAccessToken } from "@/lib/twilio";

export const dynamic = "force-dynamic";

export async function GET() {
  console.log("\n========== /api/token GET ==========");
  console.log("[Token] Request received at:", new Date().toISOString());

  try {
    // Verify required env vars are present
    const requiredVars = [
      "TWILIO_ACCOUNT_SID",
      "TWILIO_API_KEY",
      "TWILIO_API_SECRET",
      "TWILIO_TWIML_APP_SID",
    ];

    for (const varName of requiredVars) {
      if (!process.env[varName]) {
        console.error(`[Token] ❌ Missing env var: ${varName}`);
        return NextResponse.json(
          { error: `Missing environment variable: ${varName}` },
          { status: 500 },
        );
      }
      console.log(`[Token] ✅ ${varName} is set (${process.env[varName]!.slice(0, 4)}...)`);
    }

    // Use a random identity for browser-based clients
    const identity = `browser-user-${Date.now()}`;
    console.log("[Token] Identity:", identity);

    const token = generateAccessToken(identity);
    console.log("[Token] ✅ Token generated successfully");
    console.log("========== /api/token END ==========\n");

    return NextResponse.json({ token, identity });
  } catch (error) {
    console.error("[Token] ❌ Token generation FAILED:", error);
    console.error("[Token] Error details:", {
      name: error instanceof Error ? error.name : "Unknown",
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack?.split("\n").slice(0, 3).join("\n") : undefined,
    });
    console.log("========== /api/token END (ERROR) ==========\n");

    return NextResponse.json(
      {
        error: "Failed to generate token",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
