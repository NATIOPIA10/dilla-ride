package org.example.dillaride.passenger

import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.os.LocaleListCompat

private object PassengerHomeColors {
    val background = Color(0xFFF5F7F6)
    val surface = Color.White
    val green = Color(0xFF174B3A)
    val greenLight = Color(0xFFE8F0EC)
    val ink = Color(0xFF1B2C25)
    val secondaryInk = Color(0xFF718078)
    val line = Color(0xFFE6ECE8)
    val mapBase = Color(0xFFEAF0EC)
    val mapLand = Color(0xFFDDE8E1)
    val mapRoadEdge = Color(0xFFC8D5CC)
    val mapRoad = Color(0xFFF9FBF9)
}

/**
 * UI shell for the future authenticated passenger home screen.
 *
 * Location text is local screen state only. It is not geocoded, sent to a backend,
 * or used to calculate a fare. The request button stays disabled until those flows exist.
 */
@Composable
fun PassengerHomeScreen() {
    var pickupText by rememberSaveable { mutableStateOf("") }
    var destinationText by rememberSaveable { mutableStateOf("") }

    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = PassengerHomeColors.green,
            onPrimary = Color.White,
            background = PassengerHomeColors.background,
            surface = PassengerHomeColors.surface,
            onSurface = PassengerHomeColors.ink
        )
    ) {
        Scaffold(
            containerColor = PassengerHomeColors.background,
            contentWindowInsets = WindowInsets(0, 0, 0, 0),
            topBar = { PassengerHomeTopBar() }
        ) { contentPadding ->
            Box(modifier = Modifier.fillMaxSize()) {
                Column(
                    modifier = Modifier
                        .widthIn(max = 560.dp)
                        .fillMaxSize()
                        .align(Alignment.TopCenter)
                        .imePadding()
                        .verticalScroll(rememberScrollState())
                        .padding(contentPadding)
                        .padding(horizontal = 20.dp, vertical = 16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 2.dp)
                ) {
                    Text(
                        text = stringResource(R.string.home_greeting),
                        color = PassengerHomeColors.ink,
                        fontSize = 27.sp,
                        lineHeight = 33.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(5.dp))
                    Text(
                        text = stringResource(R.string.home_greeting_supporting),
                        color = PassengerHomeColors.secondaryInk,
                        fontSize = 14.sp,
                        lineHeight = 20.sp
                    )
                }

                Spacer(modifier = Modifier.height(12.dp))
                PassengerHomeLanguageSelector()

                Spacer(modifier = Modifier.height(12.dp))
                MapPreviewCard()

                Spacer(modifier = Modifier.height(18.dp))
                LocationSelectionCard(
                    pickupText = pickupText,
                    onPickupTextChange = { pickupText = it },
                    destinationText = destinationText,
                    onDestinationTextChange = { destinationText = it }
                )

                Spacer(modifier = Modifier.height(16.dp))
                FareEstimateCard()

                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = {},
                    enabled = false,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(60.dp)
                        .shadow(
                            elevation = 8.dp,
                            shape = RoundedCornerShape(20.dp),
                            ambientColor = PassengerHomeColors.green.copy(alpha = 0.18f),
                            spotColor = PassengerHomeColors.green.copy(alpha = 0.18f)
                        ),
                    shape = RoundedCornerShape(20.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = PassengerHomeColors.green,
                        contentColor = Color.White,
                        disabledContainerColor = PassengerHomeColors.green.copy(alpha = 0.55f),
                        disabledContentColor = Color.White
                    )
                ) {
                    Text(
                        text = stringResource(R.string.request_ride_button),
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                }
            }
        }
    }
}

@Composable
private fun PassengerHomeTopBar() {
    Surface(color = PassengerHomeColors.surface, shadowElevation = 2.dp) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .windowInsetsPadding(WindowInsets.statusBars)
                .height(68.dp)
                .padding(horizontal = 20.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            androidx.compose.foundation.Image(
                painter = painterResource(R.drawable.dilla_ride_logo),
                contentDescription = stringResource(R.string.brand_logo_description),
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
            )

            Spacer(modifier = Modifier.width(10.dp))

            Text(
                text = stringResource(R.string.brand_title),
                color = PassengerHomeColors.ink,
                fontSize = 16.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 1.2.sp
            )

            Spacer(modifier = Modifier.weight(1f))

            HomeHeaderIcon(
                description = stringResource(R.string.notifications_description),
                isAvatar = false
            )
            Spacer(modifier = Modifier.width(10.dp))
            HomeHeaderIcon(
                description = stringResource(R.string.profile_placeholder_description),
                isAvatar = true
            )
        }
    }
}

@Composable
private fun HomeHeaderIcon(
    description: String,
    isAvatar: Boolean
) {
    Surface(
        modifier = Modifier
            .size(42.dp)
            .semantics { contentDescription = description },
        color = PassengerHomeColors.greenLight,
        shape = CircleShape
    ) {
        Canvas(modifier = Modifier.padding(11.dp)) {
            if (isAvatar) {
                drawCircle(
                    color = PassengerHomeColors.green,
                    radius = size.minDimension * 0.19f,
                    center = androidx.compose.ui.geometry.Offset(
                        x = size.width / 2,
                        y = size.height * 0.32f
                    )
                )
                drawOval(
                    color = PassengerHomeColors.green,
                    topLeft = androidx.compose.ui.geometry.Offset(
                        x = size.width * 0.18f,
                        y = size.height * 0.58f
                    ),
                    size = androidx.compose.ui.geometry.Size(
                        width = size.width * 0.64f,
                        height = size.height * 0.38f
                    )
                )
            } else {
                val bell = Path().apply {
                    moveTo(size.width * 0.22f, size.height * 0.72f)
                    lineTo(size.width * 0.30f, size.height * 0.60f)
                    lineTo(size.width * 0.30f, size.height * 0.40f)
                    quadraticTo(
                        size.width * 0.50f, size.height * 0.08f,
                        size.width * 0.70f, size.height * 0.40f
                    )
                    lineTo(size.width * 0.70f, size.height * 0.60f)
                    lineTo(size.width * 0.78f, size.height * 0.72f)
                    close()
                }
                drawPath(
                    path = bell,
                    color = PassengerHomeColors.green,
                    style = Stroke(width = 1.8.dp.toPx())
                )
                drawLine(
                    color = PassengerHomeColors.green,
                    start = androidx.compose.ui.geometry.Offset(
                        x = size.width * 0.42f,
                        y = size.height * 0.84f
                    ),
                    end = androidx.compose.ui.geometry.Offset(
                        x = size.width * 0.58f,
                        y = size.height * 0.84f
                    ),
                    strokeWidth = 1.8.dp.toPx()
                )
            }
        }
    }
}

@Composable
private fun PassengerHomeLanguageSelector() {
    val selectedLanguage = AppCompatDelegate.getApplicationLocales()
        .get(0)?.language ?: "en"

    Surface(
        color = Color(0xFFEDF1EE),
        shape = CircleShape
    ) {
        Row(
            modifier = Modifier.padding(4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = stringResource(R.string.language_label),
                modifier = Modifier.padding(start = 10.dp, end = 4.dp),
                color = PassengerHomeColors.secondaryInk,
                fontSize = 12.sp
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
                    color = if (selectedLanguage == "en") PassengerHomeColors.green
                    else PassengerHomeColors.secondaryInk,
                    fontWeight = if (selectedLanguage == "en") FontWeight.Bold else FontWeight.Medium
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
                    color = if (selectedLanguage == "am") PassengerHomeColors.green
                    else PassengerHomeColors.secondaryInk,
                    fontWeight = if (selectedLanguage == "am") FontWeight.Bold else FontWeight.Medium
                )
            }
        }
    }
}

@Composable
private fun MapPreviewCard() {
    val accessibilityDescription = stringResource(R.string.map_preview_accessibility)

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(236.dp)
            .shadow(
                elevation = 8.dp,
                shape = RoundedCornerShape(28.dp),
                ambientColor = PassengerHomeColors.green.copy(alpha = 0.08f),
                spotColor = PassengerHomeColors.green.copy(alpha = 0.08f)
            )
            .clip(RoundedCornerShape(28.dp))
            .background(PassengerHomeColors.mapBase)
            .semantics {
                contentDescription = accessibilityDescription
            }
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            // Abstract street lines are decorative and do not represent a real location.
            drawRoundRect(
                color = PassengerHomeColors.mapLand,
                topLeft = androidx.compose.ui.geometry.Offset(
                    x = size.width * 0.04f,
                    y = size.height * 0.64f
                ),
                size = androidx.compose.ui.geometry.Size(
                    width = size.width * 0.26f,
                    height = size.height * 0.22f
                ),
                cornerRadius = androidx.compose.ui.geometry.CornerRadius(24.dp.toPx())
            )
            drawRoundRect(
                color = PassengerHomeColors.mapLand,
                topLeft = androidx.compose.ui.geometry.Offset(
                    x = size.width * 0.70f,
                    y = size.height * 0.10f
                ),
                size = androidx.compose.ui.geometry.Size(
                    width = size.width * 0.25f,
                    height = size.height * 0.26f
                ),
                cornerRadius = androidx.compose.ui.geometry.CornerRadius(24.dp.toPx())
            )

            val road = Path().apply {
                moveTo(size.width * 0.05f, size.height * 0.90f)
                cubicTo(
                    size.width * 0.32f, size.height * 0.58f,
                    size.width * 0.57f, size.height * 0.80f,
                    size.width * 0.97f, size.height * 0.28f
                )
            }
            val crossing = Path().apply {
                moveTo(size.width * 0.10f, size.height * 0.08f)
                cubicTo(
                    size.width * 0.38f, size.height * 0.40f,
                    size.width * 0.68f, size.height * 0.46f,
                    size.width * 0.91f, size.height * 0.94f
                )
            }

            drawPath(road, PassengerHomeColors.mapRoadEdge, style = Stroke(width = 34.dp.toPx()))
            drawPath(road, PassengerHomeColors.mapRoad, style = Stroke(width = 27.dp.toPx()))
            drawPath(crossing, PassengerHomeColors.mapRoadEdge, style = Stroke(width = 24.dp.toPx()))
            drawPath(crossing, PassengerHomeColors.mapRoad, style = Stroke(width = 18.dp.toPx()))
        }

        Surface(
            modifier = Modifier
                .align(Alignment.TopStart)
                .padding(14.dp),
            color = PassengerHomeColors.surface.copy(alpha = 0.96f),
            shape = CircleShape,
            shadowElevation = 2.dp
        ) {
            Text(
                text = stringResource(R.string.map_preview_placeholder),
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                color = PassengerHomeColors.green,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
        }

        MapMarkerIllustration(
            modifier = Modifier
                .align(Alignment.Center)
                .size(58.dp)
        )
    }
}

@Composable
private fun MapMarkerIllustration(modifier: Modifier = Modifier) {
    val accessibilityDescription = stringResource(R.string.map_marker_description)

    Box(
        modifier = modifier
            .shadow(10.dp, CircleShape, ambientColor = PassengerHomeColors.green.copy(alpha = 0.2f))
            .clip(CircleShape)
            .background(PassengerHomeColors.surface)
            .semantics {
                contentDescription = accessibilityDescription
            },
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(30.dp)) {
            drawCircle(
                color = PassengerHomeColors.greenLight,
                radius = size.minDimension * 0.48f
            )
            drawCircle(
                color = PassengerHomeColors.green,
                radius = size.minDimension * 0.25f
            )
            drawCircle(
                color = Color.White,
                radius = size.minDimension * 0.09f
            )
        }
    }
}

@Composable
private fun LocationSelectionCard(
    pickupText: String,
    onPickupTextChange: (String) -> Unit,
    destinationText: String,
    onDestinationTextChange: (String) -> Unit
) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        color = PassengerHomeColors.surface,
        shape = RoundedCornerShape(24.dp),
        shadowElevation = 5.dp
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.width(28.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                PickupMarker()
                Box(
                    modifier = Modifier
                        .width(2.dp)
                        .height(38.dp)
                        .background(PassengerHomeColors.line)
                )
                DestinationMarker()
            }

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                LocationEntry(
                    label = stringResource(R.string.pickup_location_label),
                    placeholder = stringResource(R.string.pickup_location_hint),
                    value = pickupText,
                    onValueChange = onPickupTextChange
                )
                HorizontalDivider(color = PassengerHomeColors.line)
                LocationEntry(
                    label = stringResource(R.string.destination_location_label),
                    placeholder = stringResource(R.string.destination_location_hint),
                    value = destinationText,
                    onValueChange = onDestinationTextChange
                )
            }
        }
    }
}

@Composable
private fun PickupMarker() {
    val accessibilityDescription = stringResource(R.string.pickup_location_label)

    Canvas(
        modifier = Modifier
            .size(18.dp)
            .semantics {
                contentDescription = accessibilityDescription
            }
    ) {
        drawCircle(PassengerHomeColors.green, radius = size.minDimension * 0.45f)
        drawCircle(Color.White, radius = size.minDimension * 0.18f)
    }
}

@Composable
private fun DestinationMarker() {
    val accessibilityDescription = stringResource(R.string.destination_location_label)

    Canvas(
        modifier = Modifier
            .size(20.dp)
            .semantics {
                contentDescription = accessibilityDescription
            }
    ) {
        val pin = Path().apply {
            moveTo(size.width * 0.5f, size.height * 0.96f)
            cubicTo(
                size.width * 0.40f, size.height * 0.78f,
                size.width * 0.12f, size.height * 0.52f,
                size.width * 0.12f, size.height * 0.36f
            )
            cubicTo(
                size.width * 0.12f, size.height * 0.05f,
                size.width * 0.88f, size.height * 0.05f,
                size.width * 0.88f, size.height * 0.36f
            )
            cubicTo(
                size.width * 0.88f, size.height * 0.52f,
                size.width * 0.60f, size.height * 0.78f,
                size.width * 0.5f, size.height * 0.96f
            )
            close()
        }
        drawPath(pin, PassengerHomeColors.green)
        drawCircle(
            color = Color.White,
            radius = size.minDimension * 0.13f,
            center = androidx.compose.ui.geometry.Offset(size.width / 2, size.height * 0.35f)
        )
    }
}

@Composable
private fun LocationEntry(
    label: String,
    placeholder: String,
    value: String,
    onValueChange: (String) -> Unit
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 5.dp),
        label = { Text(label) },
        placeholder = { Text(placeholder) },
        singleLine = true,
        shape = RoundedCornerShape(16.dp),
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
        colors = androidx.compose.material3.OutlinedTextFieldDefaults.colors(
            focusedTextColor = PassengerHomeColors.ink,
            unfocusedTextColor = PassengerHomeColors.ink,
            cursorColor = PassengerHomeColors.green,
            focusedContainerColor = PassengerHomeColors.background,
            unfocusedContainerColor = PassengerHomeColors.background,
            focusedBorderColor = Color.Transparent,
            unfocusedBorderColor = Color.Transparent
        )
    )
}

@Composable
private fun FareEstimateCard() {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        color = PassengerHomeColors.surface,
        shape = RoundedCornerShape(24.dp),
        shadowElevation = 4.dp
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 17.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = stringResource(R.string.fare_estimate_title),
                    color = PassengerHomeColors.ink,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.height(7.dp))
                Text(
                    text = stringResource(R.string.fare_estimate_empty),
                    color = PassengerHomeColors.secondaryInk,
                    fontSize = 14.sp,
                    lineHeight = 20.sp
                )
            }
            FareEstimateIcon()
        }
    }
}

@Composable
private fun FareEstimateIcon() {
    Box(
        modifier = Modifier
            .size(48.dp)
            .clip(CircleShape)
            .background(PassengerHomeColors.greenLight),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(24.dp)) {
            drawCircle(
                color = PassengerHomeColors.green,
                radius = size.minDimension * 0.43f,
                style = Stroke(width = 1.7.dp.toPx())
            )
            drawLine(
                color = PassengerHomeColors.green,
                start = androidx.compose.ui.geometry.Offset(size.width * 0.5f, size.height * 0.22f),
                end = androidx.compose.ui.geometry.Offset(size.width * 0.5f, size.height * 0.78f),
                strokeWidth = 1.7.dp.toPx()
            )
            drawLine(
                color = PassengerHomeColors.green,
                start = androidx.compose.ui.geometry.Offset(size.width * 0.34f, size.height * 0.36f),
                end = androidx.compose.ui.geometry.Offset(size.width * 0.62f, size.height * 0.36f),
                strokeWidth = 1.7.dp.toPx()
            )
            drawLine(
                color = PassengerHomeColors.green,
                start = androidx.compose.ui.geometry.Offset(size.width * 0.38f, size.height * 0.64f),
                end = androidx.compose.ui.geometry.Offset(size.width * 0.66f, size.height * 0.64f),
                strokeWidth = 1.7.dp.toPx()
            )
        }
    }
}
