import twilio from "twilio";

const AccessToken = twilio.jwt.AccessToken;
const VoiceGrant = AccessToken.VoiceGrant;

export function generateAccessToken(identity: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID!;
  const apiKey = process.env.TWILIO_API_KEY!;
  const apiSecret = process.env.TWILIO_API_SECRET!;
  const twimlAppSid = process.env.TWILIO_TWIML_APP_SID!;

  console.log("[Twilio] Generating token for identity:", identity);
  console.log("[Twilio] Account SID:", accountSid?.slice(0, 6) + "...");
  console.log("[Twilio] API Key:", apiKey?.slice(0, 6) + "...");
  console.log("[Twilio] API Secret length:", apiSecret?.length);
  console.log("[Twilio] TwiML App SID:", twimlAppSid?.slice(0, 6) + "...");

  const voiceGrant = new VoiceGrant({
    outgoingApplicationSid: twimlAppSid,
    incomingAllow: false,
  });

  const token = new AccessToken(accountSid, apiKey, apiSecret, {
    identity,
    ttl: 7200, // 2 hour
  });

  token.addGrant(voiceGrant);

  const jwt = token.toJwt();
  console.log("[Twilio] Token generated successfully, length:", jwt.length);
  return jwt;
}
