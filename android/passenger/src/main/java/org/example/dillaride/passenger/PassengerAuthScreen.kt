package org.example.dillaride.passenger

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.core.os.LocaleListCompat
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val E164_PHONE_REGEX = Regex("""^\+[1-9]\d{1,14}$""")

private fun isValidE164PhoneNumber(phoneNumber: String): Boolean =
    E164_PHONE_REGEX.matches(phoneNumber)

private object DillaColors {
    val background = Color(0xFFECEBE7)
    val surface = Color(0xFFF2F1ED)
    val lightShadow = Color(0xFFFFFFFF)
    val darkShadow = Color(0xFFD2D0C9)
    val ink = Color(0xFF20312C)
    val secondaryInk = Color(0xFF75807B)
    val green = Color(0xFF28634F)
    val greenDark = Color(0xFF214F41)
}

@Composable
fun PassengerAuthApp(authErrorCode: String? = null) {
    var phoneNumber by rememberSaveable { mutableStateOf("") }
    var verificationCode by rememberSaveable { mutableStateOf("") }
    var showVerificationScreen by rememberSaveable { mutableStateOf(false) }

    // Trim only the outside spaces; internal characters still need to match E.164.
    val normalizedPhoneNumber = phoneNumber.trim()
    val phoneNumberValidationMessage = when {
        normalizedPhoneNumber.isEmpty() -> stringResource(R.string.phone_validation_empty)
        !isValidE164PhoneNumber(normalizedPhoneNumber) ->
            stringResource(R.string.phone_validation_invalid)
        else -> null
    }
    val authenticationErrorMessage = authErrorCode?.let { authErrorMessageForCode(it) }

    val colors = lightColorScheme(
        primary = DillaColors.green,
        onPrimary = Color.White,
        background = DillaColors.background,
        surface = DillaColors.surface,
        onSurface = DillaColors.ink
    )

    MaterialTheme(colorScheme = colors) {
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxSize()
                .background(DillaColors.background)
        ) {
            val horizontalPadding = if (maxWidth < 360.dp) 20.dp else 28.dp

            Column(
                modifier = Modifier
                    .widthIn(max = 440.dp)
                    .fillMaxWidth()
                    .align(Alignment.Center)
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = horizontalPadding, vertical = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                BrandHeader()

                PassengerLanguageSelector()

                Spacer(modifier = Modifier.height(36.dp))

                if (showVerificationScreen) {
                    VerificationContent(
                        phoneNumber = phoneNumber,
                        authErrorMessage = authenticationErrorMessage,
                        verificationCode = verificationCode,
                        onCodeChange = { newValue ->
                            verificationCode = newValue
                                .filter { character -> character in '0'..'9' }
                                .take(6)
                        },
                        onBack = {
                            verificationCode = ""
                            showVerificationScreen = false
                        }
                    )
                } else {
                    PhoneNumberContent(
                        phoneNumber = phoneNumber,
                        authErrorMessage = authenticationErrorMessage,
                        validationMessage = phoneNumberValidationMessage,
                        isPhoneNumberValid = phoneNumberValidationMessage == null,
                        onPhoneNumberChange = { phoneNumber = it },
                        onContinue = {
                            if (phoneNumberValidationMessage == null) {
                                phoneNumber = normalizedPhoneNumber
                                showVerificationScreen = true
                            }
                        }
                    )
                }

                Spacer(modifier = Modifier.height(28.dp))

                Text(
                    text = stringResource(R.string.passenger_label),
                    color = DillaColors.secondaryInk,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 2.sp
                )
            }
        }
    }
}

@Composable
private fun PassengerLanguageSelector() {
    val selectedLanguage = AppCompatDelegate.getApplicationLocales()
        .get(0)?.language ?: "en"

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        Text(
            text = stringResource(R.string.language_label),
            color = DillaColors.secondaryInk,
            fontSize = 13.sp
        )
        TextButton(
            onClick = {
                AppCompatDelegate.setApplicationLocales(
                    LocaleListCompat.forLanguageTags("en")
                )
            }
        ) {
            Text(
                text = stringResource(R.string.language_english),
                color = if (selectedLanguage == "en") DillaColors.green else DillaColors.secondaryInk,
                fontWeight = if (selectedLanguage == "en") FontWeight.Bold else FontWeight.Normal
            )
        }
        TextButton(
            onClick = {
                AppCompatDelegate.setApplicationLocales(
                    LocaleListCompat.forLanguageTags("am")
                )
            }
        ) {
            Text(
                text = stringResource(R.string.language_amharic),
                color = if (selectedLanguage == "am") DillaColors.green else DillaColors.secondaryInk,
                fontWeight = if (selectedLanguage == "am") FontWeight.Bold else FontWeight.Normal
            )
        }
    }
}

@Composable
private fun BrandHeader() {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        SoftSurface(
            modifier = Modifier.size(78.dp),
            shape = CircleShape
        ) {
            Box(
                modifier = Modifier.size(62.dp),
                contentAlignment = Alignment.Center
            ) {
                Image(
                    painter = painterResource(id = R.drawable.dilla_ride_logo),
                    contentDescription = stringResource(R.string.brand_logo_description),
                    modifier = Modifier
                        .size(54.dp)
                        .clip(CircleShape),
                    contentScale = ContentScale.Fit
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        Text(
            text = stringResource(R.string.brand_title),
            color = DillaColors.ink,
            fontSize = 15.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 3.sp
        )
    }
}

@Composable
private fun PhoneNumberContent(
    phoneNumber: String,
    authErrorMessage: String?,
    validationMessage: String?,
    isPhoneNumberValid: Boolean,
    onPhoneNumberChange: (String) -> Unit,
    onContinue: () -> Unit
) {
    SoftSurface(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            horizontalAlignment = Alignment.Start
        ) {
            Text(
                text = stringResource(R.string.phone_welcome),
                color = DillaColors.ink,
                fontSize = 25.sp,
                lineHeight = 31.sp,
                fontWeight = FontWeight.Bold
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = stringResource(R.string.phone_subtitle),
                color = DillaColors.secondaryInk,
                fontSize = 15.sp,
                lineHeight = 22.sp
            )

            AuthenticationErrorMessage(authErrorMessage)

            Spacer(modifier = Modifier.height(28.dp))

            OutlinedTextField(
                value = phoneNumber,
                onValueChange = onPhoneNumberChange,
                modifier = Modifier.fillMaxWidth(),
                label = { Text(stringResource(R.string.phone_label)) },
                placeholder = { Text(stringResource(R.string.phone_placeholder)) },
                isError = validationMessage != null,
                singleLine = true,
                shape = RoundedCornerShape(18.dp),
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Phone,
                    imeAction = ImeAction.Done
                ),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = DillaColors.green,
                    unfocusedBorderColor = DillaColors.darkShadow,
                    focusedContainerColor = DillaColors.background,
                    unfocusedContainerColor = DillaColors.background,
                    cursorColor = DillaColors.green
                )
            )

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = validationMessage ?: stringResource(R.string.phone_country_code_hint),
                color = if (validationMessage == null) {
                    DillaColors.secondaryInk
                } else {
                    MaterialTheme.colorScheme.error
                },
                fontSize = 12.sp
            )

            Spacer(modifier = Modifier.height(26.dp))

            PrimaryButton(
                text = stringResource(R.string.continue_button),
                enabled = isPhoneNumberValid,
                onClick = onContinue
            )
        }
    }
}

@Composable
private fun VerificationContent(
    phoneNumber: String,
    authErrorMessage: String?,
    verificationCode: String,
    onCodeChange: (String) -> Unit,
    onBack: () -> Unit
) {
    SoftSurface(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            TextButton(
                onClick = onBack,
                modifier = Modifier.align(Alignment.Start)
            ) {
                Text(
                    text = stringResource(R.string.edit_phone_number),
                    color = DillaColors.green
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = stringResource(R.string.otp_title),
                color = DillaColors.ink,
                fontSize = 25.sp,
                lineHeight = 31.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = stringResource(R.string.otp_instruction, phoneNumber),
                color = DillaColors.secondaryInk,
                fontSize = 14.sp,
                lineHeight = 21.sp,
                textAlign = TextAlign.Center
            )

            AuthenticationErrorMessage(authErrorMessage)

            Spacer(modifier = Modifier.height(26.dp))

            OutlinedTextField(
                value = verificationCode,
                onValueChange = onCodeChange,
                modifier = Modifier.fillMaxWidth(),
                label = { Text(stringResource(R.string.otp_label)) },
                placeholder = { Text(stringResource(R.string.otp_placeholder)) },
                isError = verificationCode.length != 6,
                singleLine = true,
                shape = RoundedCornerShape(18.dp),
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.NumberPassword,
                    imeAction = ImeAction.Done
                ),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = DillaColors.green,
                    unfocusedBorderColor = DillaColors.darkShadow,
                    focusedContainerColor = DillaColors.background,
                    unfocusedContainerColor = DillaColors.background,
                    cursorColor = DillaColors.green
                )
            )

            Spacer(modifier = Modifier.height(10.dp))

            if (verificationCode.length != 6) {
                Text(
                    text = stringResource(R.string.otp_validation_incomplete),
                    color = MaterialTheme.colorScheme.error,
                    fontSize = 12.sp
                )
            }

            Spacer(modifier = Modifier.height(26.dp))

            // UI only: verification is intentionally not connected to an authentication service.
            PrimaryButton(
                text = stringResource(R.string.verify_button),
                enabled = verificationCode.length == 6,
                onClick = {}
            )
        }
    }
}

@Composable
private fun AuthenticationErrorMessage(message: String?) {
    if (message != null) {
        Spacer(modifier = Modifier.height(12.dp))
        Text(
            text = message,
            color = MaterialTheme.colorScheme.error,
            fontSize = 13.sp,
            textAlign = TextAlign.Center
        )
    }
}

@Composable
private fun PrimaryButton(
    text: String,
    enabled: Boolean = true,
    onClick: () -> Unit
) {
    val shape = RoundedCornerShape(18.dp)

    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = Modifier
            .fillMaxWidth()
            .height(58.dp)
            .shadow(
                elevation = 8.dp,
                shape = shape,
                ambientColor = DillaColors.darkShadow,
                spotColor = DillaColors.darkShadow
            ),
        shape = shape,
        colors = ButtonDefaults.buttonColors(
            containerColor = DillaColors.green,
            contentColor = Color.White,
            disabledContainerColor = DillaColors.green.copy(alpha = 0.45f),
            disabledContentColor = Color.White
        )
    ) {
        Text(
            text = text,
            fontSize = 16.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun SoftSurface(
    modifier: Modifier = Modifier,
    shape: androidx.compose.ui.graphics.Shape = RoundedCornerShape(28.dp),
    content: @Composable () -> Unit
) {
    Box(modifier = modifier.padding(8.dp)) {
        Box(
            modifier = Modifier
                .matchParentSize()
                .offset(x = 5.dp, y = 6.dp)
                .clip(shape)
                .background(DillaColors.darkShadow)
        )

        Box(
            modifier = Modifier
                .matchParentSize()
                .offset(x = (-5).dp, y = (-5).dp)
                .clip(shape)
                .background(DillaColors.lightShadow)
        )

        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = shape,
            color = DillaColors.surface,
            content = content
        )
    }
}
