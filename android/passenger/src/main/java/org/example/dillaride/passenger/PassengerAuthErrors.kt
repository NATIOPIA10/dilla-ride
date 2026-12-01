package org.example.dillaride.passenger

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource

/**
 * Turns contract authentication error codes into messages people can understand.
 * Keep these codes aligned with docs/CONTRACT.md.
 */
@Composable
internal fun authErrorMessageForCode(errorCode: String): String = when (errorCode) {
    "INVALID_PHONE" -> stringResource(R.string.auth_error_invalid_phone)
    "OTP_INVALID" -> stringResource(R.string.auth_error_otp_invalid)
    "OTP_EXPIRED" -> stringResource(R.string.auth_error_otp_expired)
    "OTP_ATTEMPTS_EXCEEDED" -> stringResource(R.string.auth_error_otp_attempts_exceeded)
    "PHONE_IS_DRIVER" -> stringResource(R.string.auth_error_phone_is_driver)
    "RATE_LIMITED" -> stringResource(R.string.auth_error_rate_limited)
    "SMS_SEND_FAILED" -> stringResource(R.string.auth_error_sms_send_failed)
    "PERMISSION_DENIED" -> stringResource(R.string.auth_error_permission_denied)
    "UNAUTHENTICATED" -> stringResource(R.string.auth_error_unauthenticated)
    "USER_BLOCKED" -> stringResource(R.string.auth_error_user_blocked)
    "NAME_REQUIRED" -> stringResource(R.string.auth_error_name_required)
    else -> stringResource(R.string.auth_error_unknown)
}
