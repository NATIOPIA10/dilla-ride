package org.example.dillaride.passenger

import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.os.LocaleListCompat

private object PassengerHomeColors {
    val background = Color(0xFFECEBE7)
    val surface = Color(0xFFF2F1ED)
    val road = Color(0xFFF8F7F3)
    val roadEdge = Color(0xFFD7DDD8)
    val darkShadow = Color(0xFFD2D0C9)
    val ink = Color(0xFF20312C)
    val secondaryInk = Color(0xFF75807B)
    val green = Color(0xFF28634F)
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

    val colors = lightColorScheme(
        primary = PassengerHomeColors.green,
        onPrimary = Color.White,
        background = PassengerHomeColors.background,
        surface = PassengerHomeColors.surface,
        onSurface = PassengerHomeColors.ink
    )

    MaterialTheme(colorScheme = colors) {
        Scaffold(
            containerColor = PassengerHomeColors.background,
            topBar = { PassengerHomeTopBar() }
        ) { contentPadding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(contentPadding)
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                PassengerHomeLanguageSelector()

                Spacer(modifier = Modifier.height(12.dp))

                MapPlaceholder()

                Spacer(modifier = Modifier.height(18.dp))

                LocationInput(
                    label = stringResource(R.string.pickup_location_label),
                    placeholder = stringResource(R.string.pickup_location_hint),
                    value = pickupText,
                    onValueChange = { pickupText = it }
                )

                Spacer(modifier = Modifier.height(12.dp))

                LocationInput(
                    label = stringResource(R.string.destination_location_label),
                    placeholder = stringResource(R.string.destination_location_hint),
                    value = destinationText,
                    onValueChange = { destinationText = it }
                )

                Spacer(modifier = Modifier.height(18.dp))

                FareEstimateEmptyState()

                Spacer(modifier = Modifier.height(16.dp))

                Button(
                    onClick = {},
                    enabled = false,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(56.dp),
                    shape = RoundedCornerShape(18.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = PassengerHomeColors.green,
                        contentColor = Color.White,
                        disabledContainerColor = PassengerHomeColors.green.copy(alpha = 0.42f),
                        disabledContentColor = Color.White
                    )
                ) {
                    Text(
                        text = stringResource(R.string.request_ride_button),
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }

                Spacer(modifier = Modifier.height(12.dp))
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
                .height(64.dp)
                .padding(horizontal = 20.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            androidx.compose.foundation.Image(
                painter = painterResource(R.drawable.dilla_ride_logo),
                contentDescription = stringResource(R.string.brand_logo_description),
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape),
                contentScale = ContentScale.Fit
            )

            Spacer(modifier = Modifier.size(10.dp))

            Text(
                text = stringResource(R.string.brand_title),
                color = PassengerHomeColors.ink,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.5.sp
            )
        }
    }
}

@Composable
private fun PassengerHomeLanguageSelector() {
    val selectedLanguage = AppCompatDelegate.getApplicationLocales()
        .get(0)?.language ?: "en"

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = stringResource(R.string.language_label),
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
                color = if (selectedLanguage == "am") PassengerHomeColors.green
                else PassengerHomeColors.secondaryInk,
                fontWeight = if (selectedLanguage == "am") FontWeight.Bold else FontWeight.Normal
            )
        }
    }
}

@Composable
private fun MapPlaceholder() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(210.dp)
            .clip(RoundedCornerShape(24.dp))
            .background(Color(0xFFE3E8E3))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val roadWidth = 30.dp.toPx()
            val edgeWidth = roadWidth + 5.dp.toPx()

            val firstRoad = Path().apply {
                moveTo(size.width * 0.08f, size.height * 0.88f)
                cubicTo(
                    size.width * 0.35f, size.height * 0.62f,
                    size.width * 0.52f, size.height * 0.70f,
                    size.width * 0.94f, size.height * 0.18f
                )
            }
            val secondRoad = Path().apply {
                moveTo(size.width * 0.12f, size.height * 0.10f)
                cubicTo(
                    size.width * 0.34f, size.height * 0.42f,
                    size.width * 0.62f, size.height * 0.38f,
                    size.width * 0.88f, size.height * 0.92f
                )
            }

            drawPath(firstRoad, PassengerHomeColors.roadEdge, style = Stroke(width = edgeWidth))
            drawPath(firstRoad, PassengerHomeColors.road, style = Stroke(width = roadWidth))
            drawPath(secondRoad, PassengerHomeColors.roadEdge, style = Stroke(width = edgeWidth))
            drawPath(secondRoad, PassengerHomeColors.road, style = Stroke(width = roadWidth))
        }

        Surface(
            modifier = Modifier
                .align(Alignment.TopStart)
                .padding(12.dp),
            color = PassengerHomeColors.surface.copy(alpha = 0.94f),
            shape = RoundedCornerShape(12.dp),
            shadowElevation = 2.dp
        ) {
            Text(
                text = stringResource(R.string.map_preview_placeholder),
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                color = PassengerHomeColors.secondaryInk,
                fontSize = 12.sp
            )
        }
    }
}

@Composable
private fun LocationInput(
    label: String,
    placeholder: String,
    value: String,
    onValueChange: (String) -> Unit
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = Modifier.fillMaxWidth(),
        label = { Text(label) },
        placeholder = { Text(placeholder) },
        singleLine = true,
        shape = RoundedCornerShape(18.dp),
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = PassengerHomeColors.green,
            unfocusedBorderColor = PassengerHomeColors.darkShadow,
            focusedContainerColor = PassengerHomeColors.surface,
            unfocusedContainerColor = PassengerHomeColors.surface,
            cursorColor = PassengerHomeColors.green
        )
    )
}

@Composable
private fun FareEstimateEmptyState() {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        color = PassengerHomeColors.surface,
        shape = RoundedCornerShape(20.dp),
        shadowElevation = 3.dp
    ) {
        Column(modifier = Modifier.padding(18.dp)) {
            Text(
                text = stringResource(R.string.fare_estimate_title),
                color = PassengerHomeColors.ink,
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = stringResource(R.string.fare_estimate_empty),
                color = PassengerHomeColors.secondaryInk,
                fontSize = 14.sp
            )
        }
    }
}
