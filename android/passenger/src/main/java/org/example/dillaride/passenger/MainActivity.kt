package org.example.dillaride.passenger

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            var showStartupScreen by remember { mutableStateOf(true) }

            if (showStartupScreen) {
                PassengerStartupScreen(
                    onAnimationComplete = { showStartupScreen = false }
                )
            } else {
                PassengerAuthApp()
            }
        }
    }
}
