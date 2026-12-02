import { translations } from "./i18n";

/**
 * Supabase Auth errors carry a stable `code`; map the ones worth telling
 * apart to a sentence the user can act on.
 */
export function authMessage(error) {
  const t = translations.authErrors;
  const code = (error && error.code) || "";
  const message = ((error && error.message) || "").toLowerCase();
  if (!error || (!error.status && /fetch|network|load failed/.test(message))) { return t.offline; }
  // "For security purposes, you can only request this after 27 seconds."
  const wait = message.match(/after (\d+) seconds?/);
  if (wait) { return t.waitSeconds(Number(wait[1])); }
  // The email provider refused or failed: the account may exist, the email did not leave.
  if (/error sending|sending .*email|smtp/.test(message)) { return t.emailFailed; }
  switch (code) {
    case "invalid_credentials": return t.invalidCredentials;
    case "email_not_confirmed": return t.notConfirmed;
    case "user_already_exists":
    case "email_exists": return t.emailTaken;
    case "weak_password": return t.weakPassword;
    case "email_address_invalid": return t.invalidEmail;
    case "otp_expired":
    case "otp_disabled": return t.badCode;
    case "over_email_send_rate_limit":
    case "over_request_rate_limit": return t.rateLimited;
    case "same_password": return t.samePassword;
    default: break;
  }
  if (error.status === 429) { return t.rateLimited; }
  if (error.status >= 500) { return t.serverError; }
  if (/token has expired|invalid/.test(message) && /token|otp|code/.test(message)) { return t.badCode; }
  return t.generic;
}

export const MIN_PASSWORD = 8;

// Supabase lets the project choose the code length (6 to 10 digits): accept
// any of them rather than break when the setting changes.
export const CODE_MIN = 6;
export const CODE_MAX = 10;
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
