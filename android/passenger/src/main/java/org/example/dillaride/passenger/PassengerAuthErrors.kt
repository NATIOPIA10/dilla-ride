package org.example.dillaride.passenger

/**
 * Turns contract authentication error codes into messages people can understand.
 * Keep these codes aligned with docs/CONTRACT.md.
 */
internal fun authErrorMessageForCode(errorCode: String): String = when (errorCode) {
    "INVALID_PHONE" -> "Enter a valid phone number with country code."
    "OTP_INVALID" -> "That code is incorrect. Check it and try again."
    "OTP_EXPIRED" -> "That code has expired. Request a new code."
    "OTP_ATTEMPTS_EXCEEDED" -> "Too many code attempts. Request a new code."
    "PHONE_IS_DRIVER" -> "This phone number is registered to a driver. Use the driver app to sign in."
    "RATE_LIMITED" -> "Too many requests. Please wait before trying again."
    "SMS_SEND_FAILED" -> "We couldn't send the SMS. Please try again later."
    "PERMISSION_DENIED" -> "This account does not have permission to use the passenger app."
    "UNAUTHENTICATED" -> "Please sign in again."
    "USER_BLOCKED" -> "This account is blocked. Contact support for help."
    "NAME_REQUIRED" -> "Enter your name to continue."
    else -> "Something went wrong. Please try again."
}
