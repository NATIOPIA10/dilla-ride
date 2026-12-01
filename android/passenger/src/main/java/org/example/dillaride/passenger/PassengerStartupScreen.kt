package org.example.dillaride.passenger

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun PassengerStartupScreen(onAnimationComplete: () -> Unit) {
    val logoAlpha = remember { Animatable(0f) }
    val logoScale = remember { Animatable(0.28f) }
    val verticalOffset = remember { Animatable(34f) }

    LaunchedEffect(Unit) {
        coroutineScope {
            launch {
                logoAlpha.animateTo(
                    targetValue = 1f,
                    animationSpec = tween(
                        durationMillis = 1_200,
                        easing = FastOutSlowInEasing
                    )
                )
            }

            launch {
                verticalOffset.animateTo(
                    targetValue = -4f,
                    animationSpec = tween(
                        durationMillis = 1_400,
                        easing = FastOutSlowInEasing
                    )
                )
            }

            launch {
                // Enter, overshoot, settle, then make one small pulse.
                logoScale.animateTo(
                    targetValue = 1.08f,
                    animationSpec = tween(
                        durationMillis = 1_200,
                        easing = FastOutSlowInEasing
                    )
                )
                logoScale.animateTo(
                    targetValue = 1f,
                    animationSpec = tween(
                        durationMillis = 400,
                        easing = FastOutSlowInEasing
                    )
                )
                delay(180)
                logoScale.animateTo(
                    targetValue = 1.035f,
                    animationSpec = tween(
                        durationMillis = 260,
                        easing = FastOutSlowInEasing
                    )
                )
                logoScale.animateTo(
                    targetValue = 1f,
                    animationSpec = tween(
                        durationMillis = 320,
                        easing = FastOutSlowInEasing
                    )
                )
            }
        }

        delay(1_000)
        onAnimationComplete()
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFECEBE7)),
        contentAlignment = Alignment.Center
    ) {
        val logoSize = if (maxWidth < 300.dp) maxWidth - 32.dp else 260.dp

        // The drawable has generous white margins. A clipped square viewport enlarges
        // the artwork while preserving its proportions.
        Box(
            modifier = Modifier
                .size(logoSize)
                .clip(RectangleShape),
            contentAlignment = Alignment.Center
        ) {
            Image(
                painter = painterResource(id = R.drawable.dilla_ride_logo),
                contentDescription = stringResource(R.string.brand_logo_description),
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer {
                        alpha = logoAlpha.value
                        scaleX = 1.35f * logoScale.value
                        scaleY = 1.35f * logoScale.value
                        translationY = verticalOffset.value * density
                    },
                contentScale = ContentScale.Fit
            )
        }
    }
}
